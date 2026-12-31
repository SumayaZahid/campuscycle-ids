import pandas as pd

df = pd.read_csv("data/raw/train.csv", parse_dates=["datetime"])
df["date"] = df.datetime.dt.date
df["year"] = df.datetime.dt.year
df["month"] = df.datetime.dt.month
df["hour"] = df.datetime.dt.hour
keys = ["date", "year", "month", "season", "weather", "workingday", "hour"]
summary = df.groupby(keys)["count"].agg(total="sum", records="size").reset_index()
summary.to_csv("backend/summary.csv", index=False)
print("Saved", len(summary), "rows. Total rentals:", summary.total.sum())