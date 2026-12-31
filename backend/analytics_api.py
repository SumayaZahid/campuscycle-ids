from pathlib import Path
import pandas as pd
from fastapi import APIRouter

router = APIRouter()
PATH = Path(__file__).parent / "summary.csv"
NAMES = {1: "Clear", 2: "Mist/Cloudy", 3: "Light rain/snow", 4: "Heavy rain/snow"}

@router.get("/summary")
def summary(year: int | None = None, season: int | None = None,
            weather: int | None = None, workingday: int | None = None,
            start_date: str | None = None, end_date: str | None = None):
    df = pd.read_csv(PATH)
    filters = {"year": year, "season": season, "weather": weather, "workingday": workingday}
    for column, value in filters.items():
        if value is not None:
            df = df[df[column] == value]
    if start_date:
        df = df[df.date >= start_date]
    if end_date:
        df = df[df.date <= end_date]
    if df.empty:
        return {"total_rentals": 0, "average_per_hour": 0, "peak_hour": None,
                "date_range": None, "hourly": [], "records": [],
                "monthly": [], "day_type": [], "weather_impact": [], "heatmap": []}
    hourly = df.groupby("hour")[["total", "records"]].sum()
    averages = hourly.total / hourly.records
    groups = df.groupby(["hour", "weather"])[["total", "records"]].sum()
    table = [{"period": f"{h}:00", "weather": NAMES[int(w)],
              "rentals": round(float(r["total"] / r["records"]), 1)}
             for (h, w), r in groups.iterrows()]
    day = pd.to_datetime(df.date).dt.dayofweek
    df = df.assign(day=day, kind=day.map(lambda d: "weekend" if d >= 5 else "weekday"))

    def average(columns):
        g = df.groupby(columns)[["total", "records"]].sum()
        return (g.total / g.records).round(1)

    month_names = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
    monthly = [{"month": month_names[int(m) - 1], "average": float(v)}
               for m, v in average("month").items()]
    by_kind = average(["hour", "kind"]).unstack()
    day_type = [{"hour": f"{h}:00", **{k: float(v) for k, v in row.dropna().items()}}
                for h, row in by_kind.iterrows()]
    weather_impact = [{"weather": NAMES[int(w)], "average": float(v)}
                      for w, v in average("weather").items()]
    heatmap = [{"day": int(d), "hour": int(h), "average": float(v)}
               for (d, h), v in average(["day", "hour"]).items()]
    return {
        "monthly": monthly,
        "day_type": day_type,
        "weather_impact": weather_impact,
        "heatmap": heatmap,
        "total_rentals": int(df.total.sum()),
        "average_per_hour": round(float(df.total.sum() / df.records.sum()), 1),
        "peak_hour": int(averages.idxmax()),
        "date_range": f"{df.date.min()} to {df.date.max()}",
        "hourly": [{"hour": int(h), "average": round(float(v), 1)} for h, v in averages.items()],
        "records": table,
    }