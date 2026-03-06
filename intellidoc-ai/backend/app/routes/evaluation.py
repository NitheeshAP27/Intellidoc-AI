from fastapi import APIRouter, HTTPException
from app.services.evaluation import evaluate_analysis
from app.schemas.evaluation import EvaluationReport
from app.schemas.analysis import FinalAnalysisOutput

router = APIRouter()

@router.post("/{document_id}/evaluate", response_model=EvaluationReport)
async def evaluate_uploaded_document(document_id: int, analysis: FinalAnalysisOutput):
    try:
        evaluation = evaluate_analysis(analysis)
        return evaluation
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
