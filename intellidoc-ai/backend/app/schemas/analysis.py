from pydantic import BaseModel, Field, StrictStr, StrictFloat, StrictBool, StrictInt
from typing import List, Dict, Optional

class DocumentClassification(BaseModel):
    category: StrictStr = Field(description="The primary category of the document")
    confidence: float = Field(description="Confidence score between 0.0 and 1.0", ge=0.0, le=1.0)
    reasoning: StrictStr = Field(description="Brief explanation of why this category was chosen")

class StructuredExtraction(BaseModel):
    key_value_pairs: Dict[StrictStr, StrictStr] = Field(description="Important key-value attributes extracted from the text")
    extracted_entities: List[StrictStr] = Field(description="List of salient entity names mentioned in the document", default_factory=list)
    summary: StrictStr = Field(description="A concise executive summary of the document")

class RiskItem(BaseModel):
    severity: StrictStr = Field(description="Risk severity level (e.g. Low, Medium, High, Critical)")
    description: StrictStr = Field(description="Clear description of the identified risk")
    mitigation: Optional[StrictStr] = Field(None, description="Suggested mitigation strategy")

class ActionItem(BaseModel):
    task: StrictStr = Field(description="A clear description of the required action")
    assignee: Optional[StrictStr] = Field(None, description="Responsible person")
    deadline: Optional[StrictStr] = Field(None, description="Deadline for the action")

class ValidationReport(BaseModel):
    is_hallucinated: StrictBool = Field(description="True if unsupported facts are found")
    confidence: float = Field(description="Confidence score", ge=0.0, le=1.0)
    reasoning: StrictStr = Field(description="Explanation of the validation decision")
    corrected_facts: List[StrictStr] = Field(default_factory=list, description="List of corrected facts")

class FinalAnalysisOutput(BaseModel):
    classification: DocumentClassification
    extraction: StructuredExtraction
    risks: List[RiskItem]
    action_items: List[ActionItem]
    validation: ValidationReport
    
    document_id: StrictInt
    processing_time_ms: StrictInt
