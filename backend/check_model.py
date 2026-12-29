import pandas as pd
from predict_api import Scenario, predict

df = pd.read_csv("data/raw/train.csv", parse_dates=["datetime"])
june = df[(df.datetime.dt.year == 2012) & (df.datetime.dt.month == 6)]
actual = june.groupby(june.datetime.dt.hour)["count"].mean()

for hour in [3, 8, 12, 17]:
    s = Scenario(when=f"2012-06-15T{hour:02d}:00:00", weather=1,
                 temp=28, humidity=50, windspeed=10)
    print("Hour", hour,
          "| model:", predict(s)["predicted_rentals"],
          "| actual average:", round(actual[hour]))