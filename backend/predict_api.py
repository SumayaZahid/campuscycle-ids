import json
from datetime import datetime
from pathlib import Path
import joblib
import pandas as pd
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()
MODEL_PATH = Path(__file__).parent / "model.joblib"

class Scenario(BaseModel):
    when: datetime
    weather: int
    temp: float
    humidity: float
    windspeed: float
    holiday: int = 0

@router.post("/predict")
def predict(s: Scenario):
    if not MODEL_PATH.exists():
                raise HTTPException(503, "Model file (model.joblib) is not available")
    day = s.when.weekday()
    row = pd.DataFrame([{
        "year": 2012, "month": s.when.month, "day": s.when.day,
        "hour": s.when.hour, "dayofweek": day,
        "season": (s.when.month - 1) // 3 + 1,
        "holiday": s.holiday,
        "workingday": int(day < 5 and not s.holiday),
        "weather": s.weather, "temp": s.temp, "atemp": s.temp,
        "humidity": s.humidity, "windspeed": s.windspeed,
    }])
    value = joblib.load(MODEL_PATH).predict(row)[0]
    return {"predicted_rentals": max(0, round(float(value))),
                       "note": "This is a model estimate, not a live forecast"}

@router.get("/metrics")
def metrics():
    return json.loads((Path(__file__).parent / "metrics.json").read_text(encoding="utf-8"))
