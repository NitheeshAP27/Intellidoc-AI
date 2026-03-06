from sqlalchemy.orm import Session
from app.models.document import Document, DocumentAnalysis
from app.schemas.analysis import (
    DocumentClassification, StructuredExtraction, RiskItem, 
    ActionItem, ValidationReport, FinalAnalysisOutput
)
from app.prompts.analysis import (
    classification_prompt, structured_data_prompt, summary_prompt,
    risk_prompt, action_items_prompt, validation_prompt
)
from pydantic import BaseModel, Field
from typing import List
from langchain_groq import ChatGroq
import logging
import json
import os
import time

logger = logging.getLogger(__name__)

# Temporary wrapper classes for Langchain structured output since it expects single models
class RiskListWrapper(BaseModel):
    risks: List[RiskItem] = Field(default_factory=list)

class ActionListWrapper(BaseModel):
    actions: List[ActionItem] = Field(default_factory=list)


from app.core.config import settings

async def run_analysis_chain(document_text: str) -> FinalAnalysisOutput:
    llm = ChatGroq(
        model="llama-3.3-70b-versatile", 
        temperature=0.0,
        api_key=settings.GROQ_API_KEY
    )

    classifier = classification_prompt | llm.with_structured_output(DocumentClassification)
    extractor = structured_data_prompt | llm.with_structured_output(StructuredExtraction)
    risk_analyzer = risk_prompt | llm.with_structured_output(RiskListWrapper)
    action_tracker = action_items_prompt | llm.with_structured_output(ActionListWrapper)
    validator = validation_prompt | llm.with_structured_output(ValidationReport)

    logger.info("Step 1: Classification")
    classification = classifier.invoke({"document_text": document_text})

    logger.info("Step 2 & 3: Structured Data Extraction & Summary")
    extraction = extractor.invoke({"document_text": document_text})

    logger.info("Step 4: Risk Detection")
    risks_wrapper = risk_analyzer.invoke({"document_text": document_text})

    logger.info("Step 5: Action Items")
    actions_wrapper = action_tracker.invoke({"document_text": document_text})

    logger.info("Step 6: Hallucination Validation")
    generated_data = f"Summary: {extraction.summary}\nExtracted Data: {extraction.model_dump_json()}"
    validation = validator.invoke({
        "document_text": document_text, 
        "generated_data": generated_data
    })

    return FinalAnalysisOutput(
        classification=classification,
        extraction=extraction,
        risks=risks_wrapper.risks,
        action_items=actions_wrapper.actions,
        validation=validation,
        document_id=0,
        processing_time_ms=0
    )


async def analyze_document(document_id: int, db: Session) -> dict:
    start_time = time.time()
    
    document = db.query(Document).filter(Document.id == document_id).first()
    if not document:
        raise ValueError(f"Document with ID {document_id} not found")
        
    logger.info(f"Starting modular analysis for document {document_id}")
    
    try:
        file_path_lower = document.file_path.lower()
        if file_path_lower.endswith(".pdf"):
            # Extract text from PDF using pypdf
            from pypdf import PdfReader
            reader = PdfReader(document.file_path)
            pages_text = []
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    pages_text.append(page_text)
            document_text = "\n\n".join(pages_text)
            logger.info(f"Extracted {len(reader.pages)} pages of PDF text ({len(document_text)} chars)")
        else:
            with open(document.file_path, "r", encoding="utf-8", errors="replace") as f:
                document_text = f.read()
        
        if len(document_text) > 50000:
            document_text = document_text[:50000]
            logger.info("Document text truncated to 50,000 chars for LLM processing.")
    except Exception as e:
        logger.warning(f"Failed to read file for doc {document_id}, Error: {e}")
        document_text = "Placeholder text."

    # ── INDEX INTO FAISS ──────────────────────────────────────────────────────
    # Chunk the extracted text and add it to the vector store so the RAG
    # chat assistant can retrieve relevant context when users ask questions.
    try:
        from app.rag.chunking import split_text_into_chunks
        from app.rag.vector_store import vector_store_manager
        from langchain_core.documents import Document as LCDocument

        chunks = split_text_into_chunks(document_text, chunk_size=1000, chunk_overlap=200)
        # Tag every chunk with the document_id so we can filter by doc later if needed
        for chunk in chunks:
            chunk.metadata["document_id"] = document_id
            chunk.metadata["filename"] = document.filename
        vector_store_manager.add_documents(chunks)
        logger.info(f"Indexed {len(chunks)} chunks into FAISS for document {document_id}")
    except Exception as e:
        logger.warning(f"Failed to index document {document_id} into vector store: {e}")
    # ──────────────────────────────────────────────────────────────────────────

    try:
        from app.core.config import settings
        if not settings.GROQ_API_KEY:
            logger.warning("No GROQ_API_KEY set, returning mock result.")
            mock_res = FinalAnalysisOutput(
                classification=DocumentClassification(category="Mock", confidence=1.0, reasoning="No Key"),
                extraction=StructuredExtraction(key_value_pairs={}, extracted_entities=[], summary="Mock summary"),
                risks=[],
                action_items=[],
                validation=ValidationReport(is_hallucinated=False, confidence=1.0, reasoning="Mock", corrected_facts=[]),
                document_id=document.id,
                processing_time_ms=int((time.time() - start_time) * 1000)
            )
            final_result = mock_res
        else:
            final_result = await run_analysis_chain(document_text)
            final_result.document_id = document.id
            final_result.processing_time_ms = int((time.time() - start_time) * 1000)
    except Exception as e:
        logger.error(f"Error during LLM analysis chain: {e}")
        logger.warning("Falling back to mock result due to API error.")
        mock_res = FinalAnalysisOutput(
            classification=DocumentClassification(category="Mock (API Error)", confidence=1.0, reasoning=f"API Error occurred: {str(e)}"),
            extraction=StructuredExtraction(key_value_pairs={"error": "true"}, extracted_entities=[], summary=f"This is a mock summary because the Groq API key is invalid or an error occurred. Original Error: {str(e)}"),
            risks=[],
            action_items=[],
            validation=ValidationReport(is_hallucinated=False, confidence=1.0, reasoning="Mock", corrected_facts=[]),
            document_id=document.id,
            processing_time_ms=int((time.time() - start_time) * 1000)
        )
        final_result = mock_res
        
    analysis = DocumentAnalysis(
        document_id=document.id,
        summary=final_result.extraction.summary,
        key_entities=json.dumps(final_result.extraction.extracted_entities)
    )
    db.add(analysis)
    
    document.status = "analyzed"
    
    db.commit()
    db.refresh(analysis)
    db.refresh(document)
    
    logger.info(f"Completed analysis for document {document_id}")
    return final_result.model_dump()
