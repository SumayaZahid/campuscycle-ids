from fastapi import APIRouter
from pydantic import BaseModel
from rag import ask

router = APIRouter()

class Question(BaseModel):
    question: str

@router.post("/chat")
def chat(data: Question):
    answer, sources = ask(data.question)
    return {"answer": answer, "sources": sources}