from pydantic import BaseModel, Field, StrictStr, StrictFloat, StrictBool
from typing import List

class CompletenessCheck(BaseModel):
    is_complete: StrictBool = Field(description="True if all required fields are present")
    missing_fields: List[StrictStr] = Field(description="List of required fields that are missing or empty")
    completeness_score: float = Field(description="Percentage of required fields present (0.0 to 1.0)", ge=0.0, le=1.0)

class EvaluationReport(BaseModel):
    document_id: int
    completeness: CompletenessCheck
    overall_confidence: float = Field(description="Aggregated confidence score of the extraction (0.0 to 1.0)", ge=0.0, le=1.0)
    has_hallucinations: StrictBool = Field(description="Flags if any hallucinations were detected in the analysis")
    critical_risks_found: StrictBool = Field(description="Flags if any high or critical risks were found")
    warnings: List[StrictStr] = Field(description="Any additional warnings or anomalies found during evaluation", default_factory=list)
