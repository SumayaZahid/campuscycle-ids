import pandas as pd

df = pd.read_csv("data/raw/train.csv", parse_dates=["datetime"])
df["year"] = df.datetime.dt.year
df["month"] = df.datetime.dt.month
df["hour"] = df.datetime.dt.hour
keys = ["year", "month", "season", "weather", "workingday", "hour"]
summary = df.groupby(keys)["count"].agg(total="sum", records="size").reset_index()
summary.to_csv("backend/summary.csv", index=False)
print("Saved", len(summary), "rows. Total rentals:", summary.total.sum())
import pandas as pd

df = pd.read_csv("data/raw/train.csv", parse_dates=["datetime"])
df["year"] = df.datetime.dt.year
df["month"] = df.datetime.dt.month
df["hour"] = df.datetime.dt.hour
keys = ["year", "month", "season", "weather", "workingday", "hour"]
summary = df.groupby(keys)["count"].agg(total="sum", records="size").reset_index()
summary.to_csv("backend/summary.csv", index=False)
print("Saved", len(summary), "rows. Total rentals:", summary.total.sum())