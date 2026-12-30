from fastapi import APIRouter
from pydantic import BaseModel
from analytics_api import summary
from rag import ask

router = APIRouter()
NUMBER_PHRASES = ["total rentals", "total number of rentals", "average rentals", "peak hour"]

class Question(BaseModel):
    question: str

@router.post("/chat")
def chat(data: Question):
    if any(p in data.question.lower() for p in NUMBER_PHRASES):
        s = summary(year=None, season=None, weather=None, workingday=None)
        answer = (f"For the whole training dataset: total rentals are {s['total_rentals']:,}, "
                  f"the average is {s['average_per_hour']} per hour, "
                  f"and the peak hour is {s['peak_hour']}:00.")
        return {"answer": answer, "sources": ["CampusCycle training data (summary.csv)"]}
    answer, sources = ask(data.question)
    return {"answer": answer, "sources": sources}