from fastapi import APIRouter
from app.schemas.rag import AskRequest, AskResponse
from app.services.rag import answer_question

router = APIRouter()

@router.post("/", response_model=AskResponse)
async def ask_question(request: AskRequest):
    response = await answer_question(request)
    return response
