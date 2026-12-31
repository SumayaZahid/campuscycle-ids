# CampusCycle: Bicycle Demand Intelligence

Explores how time, weather and season affect bike rentals, predicts hourly demand,
and answers mobility questions with cited sources.

Dataset: [Kaggle Bike Sharing Demand](https://www.kaggle.com/c/bike-sharing-demand)

## Features
- Dashboard with KPIs, filters, hourly chart, searchable and sortable table
- Linear Regression demand prediction (scenario simulator)
- RAG assistant (LangChain + FAISS + Gemini) with source references

## Architecture
React (Vercel) → FastAPI (/summary, /predict, /chat) → model, summary data, FAISS index

## Run locally
1. Create `.env` with `GOOGLE_API_KEY=your_key`
2. `pip install -r backend/requirements.txt`
3. `uvicorn main:app --app-dir backend`
4. `cd frontend`, then `npm install` and `npm run dev`
   (set `VITE_API_BASE_URL=http://127.0.0.1:8000` in `frontend/.env.local`)

## Docker
`docker build -t campuscycle .`
`docker run -p 8000:8000 -e GOOGLE_API_KEY=your key campuscycle`

## Model results (chronological 80/20 split)
| Model | MAE | RMSE | R² |
|---|---|---|---|
| Baseline (hourly average) | TODO | TODO | TODO |
| Linear Regression | TODO | TODO | TODO |

## Limitations
- The training file covers only days 1–19 of each month (2011–2012).
- The linear model overestimates night-time demand.
- Predictions are estimates, not a live forecast.

## Links
- Dashboard: https://campuscycle-ids.vercel.app
- Backend: https://campuscycle-ids-back.vercel.app

## Screenshots
TODO
