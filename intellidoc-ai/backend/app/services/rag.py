from app.schemas.rag import AskRequest, AskResponse
import logging
import os
from app.rag.retriever import retrieve_context
from langchain_groq import ChatGroq
from langchain_core.prompts import PromptTemplate

logger = logging.getLogger(__name__)

rag_prompt = PromptTemplate.from_template(
    """You are a helpful assistant answering questions based on the provided document context.
    
    Context:
    {context}
    
    Question: {question}
    
    Answer the question strictly using the provided context. If the answer is not in the context, say "I cannot answer this based on the provided document." 
    """
)

async def answer_question(request: AskRequest) -> AskResponse:
    logger.info(f"Received question: '{request.question}' for docs: {request.document_ids}")
    
    # 1. Retrieve context
    contexts = retrieve_context(request.question, k=4)
    context_text = "\n\n---\n\n".join(contexts)
    
    from app.core.config import settings
    if not settings.GROQ_API_KEY:
        logger.warning("No GROQ_API_KEY set, returning mock RAG response.")
        return AskResponse(
            answer="[Mock] I'm sorry, I cannot connect to the AI because no GROQ_API_KEY is configured in the environment variables. Please add one to use the RAG Assistant.",
            sources=["mock_internal_knowledge_base"]
        )

    try:
        # 2. Setup LLM and chain
        llm = ChatGroq(
            model="llama-3.3-70b-versatile", 
            temperature=0.0,
            api_key=settings.GROQ_API_KEY
        )
        chain = rag_prompt | llm
        
        # 3. Generate answer
        response_llm = chain.invoke({"context": context_text, "question": request.question})
        answer = response_llm.content
    except Exception as e:
        logger.error(f"Error generating RAG response: {e}")
        answer = f"[Mock] I'm sorry, an error occurred while generating the answer (likely an invalid Groq API Key): {str(e)}"
    
    # 4. Set sources
    sources = []
    if request.document_ids:
        sources = [f"document_{doc_id}" for doc_id in request.document_ids]
    else:
        sources = ["internal_knowledge_base"]
        
    return AskResponse(
        answer=answer,
        sources=sources
    )
