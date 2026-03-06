from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.analyze import analyze_document
from app.schemas.analysis import FinalAnalysisOutput

router = APIRouter()

@router.post("/{document_id}", response_model=FinalAnalysisOutput)
async def analyze_uploaded_document(document_id: int, db: Session = Depends(get_db)):
    try:
        analysis = await analyze_document(document_id, db)
        return analysis
    except ValueError as e:
        if "not found" in str(e).lower():
            raise HTTPException(status_code=404, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
