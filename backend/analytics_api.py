from pathlib import Path
import pandas as pd
from fastapi import APIRouter

router = APIRouter()
PATH = Path(__file__).parent / "summary.csv"

@router.get("/summary")
def summary(year: int | None = None, season: int | None = None,
            weather: int | None = None, workingday: int | None = None):
    df = pd.read_csv(PATH)
    filters = {"year": year, "season": season, "weather": weather, "workingday": workingday}
    for column, value in filters.items():
        if value is not None:
            df = df[df[column] == value]
    if df.empty:
        return {"total_rentals": 0, "average_per_hour": 0, "peak_hour": None, "hourly": []}
    hourly = df.groupby("hour")[["total", "records"]].sum()
    averages = hourly.total / hourly.records
    return {
        "total_rentals": int(df.total.sum()),
        "average_per_hour": round(float(df.total.sum() / df.records.sum()), 1),
        "peak_hour": int(averages.idxmax()),
        "hourly": [{"hour": int(h), "average": round(float(v), 1)} for h, v in averages.items()],
    }