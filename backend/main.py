from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from chat_api import router as chat_router
from predict_api import router as predict_router
from analytics_api import router as analytics_router

app = FastAPI(title="CampusCycle API")
app.add_middleware(
    CORSMiddleware,
        allow_origins=["http://localhost:5173", "https://campuscycle-ids.vercel.app"],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(chat_router)
app.include_router(predict_router)
app.include_router(analytics_router)
@app.get("/")
def home():
    return {"status": "CampusCycle API is running"}