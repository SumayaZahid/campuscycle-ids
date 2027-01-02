# CampusCycle: Bicycle Demand Intelligence

**Team**
- Dua Iman (BSDSF25A-035)
- Sumaya Zahid (BSDSF25A-042)
  
A web application that shows how time, season and weather affect bike rentals, estimates
hourly demand, and answers mobility questions with cited sources.

- **Dashboard:** https://campuscycle-ids.vercel.app
- **Backend API:** https://campuscycle-ids-back.vercel.app (interactive docs at `/docs`)
- **Dataset:** [Kaggle Bike Sharing Demand](https://www.kaggle.com/c/bike-sharing-demand).
  Raw files are not stored in this repository; download them from Kaggle.

## Problem
Bike share operators need to know when and why demand rises so they can plan bike supply.

## Features
- KPIs and filters (season, day type, weather, date range)
- Hourly, monthly, weekday/weekend and weather charts, plus a day-by-hour heatmap
- Searchable, sortable table of average rentals by hour and weather
- Demand estimate for a chosen date and weather, with scenario comparison
- RAG assistant with source references; dataset totals are calculated from data

## Architecture
React + Recharts → FastAPI → model (`model.joblib`), summary data (`summary.csv`), FAISS index

| Part | Technology |
|---|---|
| Analysis | Pandas, NumPy, Matplotlib, Seaborn |
| Model | Scikit-learn Linear Regression |
| Assistant | LangChain, FAISS, Gemini |
| Backend | FastAPI |
| Frontend | React, Vite, Recharts |
| Delivery | Docker, GitHub, Vercel |

## API
| Method | Path | Purpose |
|---|---|---|
| GET | `/summary` | KPIs, chart and table data. Optional: `year`, `season`, `weather`, `workingday`, `start_date`, `end_date` |
| POST | `/predict` | Body: `when`, `weather`, `temp`, `humidity`, `windspeed`, `holiday` |
| GET | `/metrics` | Model and baseline results |
| POST | `/chat` | Body: `question`. Returns `answer` and `sources` |

## Folders
- `notebooks/` EDA and model training
- `backend/` API, RAG pipeline and model file
- `rag_docs/` knowledge documents
- `frontend/` React application
- `tests/` backend tests

## Run locally
1. Create `.env` with `GOOGLE_API_KEY=your_key`
2. `pip install -r backend/requirements.txt`
3. `uvicorn main:app --app-dir backend`
4. Set the API address in `frontend/src/api.js` to `http://127.0.0.1:8000`
5. `cd frontend`, then `npm install` and `npm run dev`

## Docker
```
docker build -t campuscycle .
docker run -p 8000:8000 -e GOOGLE_API_KEY=your_key campuscycle
```

## Tests
`pip install pytest`, then `pytest tests`

## Deployment
The frontend and backend are two Vercel projects built from this repository. The backend
uses `app.py` as its entry point and needs the `GOOGLE_API_KEY` variable.

## Model results
Chronological 80/20 split.

| Model | MAE | RMSE | R² |
|---|---|---|---|
| Linear Regression | 98.42 | 131.17 | 0.637 |
| Baseline (hourly average) | 110.29 | 163.29 | 0.437 |

The model beats the baseline on all three measures.

## Data cleaning
No missing values or duplicate timestamps were found. 1313 zero wind speed and 22 zero humidity
records were kept as recorded. 300 high rental counts were kept as real peak demand.

## Limitations
- The training file covers only days 1 to 19 of each month (2011 and 2012).
- The linear model overestimates night-time demand.
- Predictions are estimates, not a live forecast.

## Report
See [REPORT.md](REPORT.md).

## Screenshots
![Overview](screenshots/overview.png)
![Insights, part 1](screenshots/insights1.png)
![Insights, part 2](screenshots/insights2.png)
![Prediction](screenshots/prediction1.png)
![Scenario comparison](screenshots/prediction2.png)
![AI assistant](screenshots/assistant.png)
![About the model](screenshots/aboutmodel.png)
