# CampusCycle: Project Report

Introduction to Data Science, semester project. Team: Dua Iman and Sumaya Zahid.

## 1. Problem
Bike share operators need to know when and why demand rises. CampusCycle explores rental
patterns, estimates hourly demand and answers mobility questions with sources.

## 2. Data
Kaggle Bike Sharing Demand: hourly records from 2011 and 2012 with calendar, weather and
rental counts. The training file covers days 1 to 19 of each month.

## 3. Cleaning and EDA
- No missing values and no duplicate timestamps.
- 1313 zero wind speed and 22 zero humidity records were kept as recorded.
- 300 high rental counts were kept because they reflect real peak demand.
- `casual` and `registered` add up to `count`, so they are not used as model inputs.

Findings: weekdays peak around 8 AM and 5 PM; weekends are busiest around midday and the
afternoon; demand is higher in warmer months and in clear weather.

## 4. Machine learning
Linear Regression on time, calendar and weather features, with one-hot encoding for season,
weather, hour, month and day of week. The split is chronological (80/20).

| Model | MAE | RMSE | R² |
|---|---|---|---|
| Linear Regression | 98.42 | 131.17 | 0.637 |
| Baseline (hourly average) | 110.29 | 163.29 | 0.437 |

The model is better than the baseline but still underfits rush-hour peaks and interactions,
such as working day against hour, and overestimates night-time demand.

## 5. RAG assistant
Documents in `rag_docs/` are split into chunks, embedded with Gemini and stored in FAISS.
Four relevant chunks are retrieved for each question and the answer cites them. Questions
about dataset totals are answered from the data instead of the language model.

## 6. Application and delivery
FastAPI serves summary, prediction, metrics and chat endpoints. The React dashboard has
filters, Recharts charts, a heatmap, a searchable table, a scenario simulator and the
assistant. The backend has a Dockerfile and tests in `tests/`. Both parts are deployed on
Vercel because Render asked for card verification.

## 7. Limitations and future work
Historical data only; no live weather or events; a linear model. A non-linear model such as
Random Forest and newer data would be the next steps.

AI coding assistants were used, as permitted by the course guidelines.
