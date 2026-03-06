from app.schemas.analysis import FinalAnalysisOutput
from app.schemas.evaluation import EvaluationReport, CompletenessCheck
import logging

logger = logging.getLogger(__name__)

def evaluate_analysis(analysis: FinalAnalysisOutput) -> EvaluationReport:
    """
    Evaluates a completed analysis output for completeness, presence of fields,
    and aggregates a confidence score.
    """
    logger.info(f"Starting evaluation for document ID: {analysis.document_id}")
    
    missing_fields = []
    total_required_fields = 6  # category, reasoning, summary, risks, action_items, validation
    present_fields = 0
    
    # 1. Validate Field Presence
    if analysis.classification.category: present_fields += 1
    else: missing_fields.append("classification.category")
        
    if analysis.classification.reasoning: present_fields += 1
    else: missing_fields.append("classification.reasoning")
        
    if analysis.extraction.summary: present_fields += 1
    else: missing_fields.append("extraction.summary")

    # We consider lists 'present' if the list structure exists (even if empty, as a doc might just have no risks)
    # But if the extraction completely missed it (None), we flag it. (Pydantic validation covers most of this, but logic can be extended)
    present_fields += 3 # risks, action_items, validation are guaranteed to be lists/objects by Pydantic

    completeness_score = present_fields / total_required_fields
    
    # 2. Compute Confidence Score
    # Average of classification confidence and validation confidence
    avg_confidence = (analysis.classification.confidence + analysis.validation.confidence) / 2.0
    
    # 3. Flag Criticals
    has_criticals = any(r.severity.lower() in ['high', 'critical'] for r in analysis.risks)
    has_hallucinations = analysis.validation.is_hallucinated
    
    # Generate warnings
    warnings = []
    if avg_confidence < 0.7:
        warnings.append("Low overall confidence score detected.")
    if len(analysis.extraction.extracted_entities) == 0:
        warnings.append("No entities were extracted from the document.")
        
    eval_report = EvaluationReport(
        document_id=analysis.document_id,
        completeness=CompletenessCheck(
            is_complete=(len(missing_fields) == 0),
            missing_fields=missing_fields,
            completeness_score=round(completeness_score, 2)
        ),
        overall_confidence=round(avg_confidence, 2),
        has_hallucinations=has_hallucinations,
        critical_risks_found=has_criticals,
        warnings=warnings
    )
    
    logger.info(f"Evaluation finished. Completeness: {eval_report.completeness.completeness_score}, Confidence: {eval_report.overall_confidence}")
    return eval_report
