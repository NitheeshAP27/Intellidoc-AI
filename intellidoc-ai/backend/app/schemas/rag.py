from pydantic import BaseModel
from typing import List, Optional

class AskRequest(BaseModel):
    question: str
    document_ids: Optional[List[int]] = None

class AskResponse(BaseModel):
    answer: str
    sources: Optional[List[str]] = None
