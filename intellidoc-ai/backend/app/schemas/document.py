from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime

class DocumentBase(BaseModel):
    filename: str
    content_type: Optional[str] = None
    status: str

class DocumentCreate(DocumentBase):
    file_path: str

class DocumentAnalysisBase(BaseModel):
    summary: Optional[str] = None
    key_entities: Optional[str] = None

class DocumentAnalysisCreate(DocumentAnalysisBase):
    pass

class DocumentAnalysisResponse(DocumentAnalysisBase):
    id: int
    analyzed_at: datetime
    model_config = ConfigDict(from_attributes=True)

class DocumentResponse(DocumentBase):
    id: int
    uploaded_at: datetime
    analyses: List[DocumentAnalysisResponse] = []
    model_config = ConfigDict(from_attributes=True)
