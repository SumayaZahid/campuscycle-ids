import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "backend"))

from analytics_api import summary
from predict_api import Scenario, predict


def get_summary(**filters):
    args = dict(year=None, season=None, weather=None, workingday=None,
                start_date=None, end_date=None)
    args.update(filters)
    return summary(**args)


def test_total_rentals():
    assert get_summary()["total_rentals"] == 2085476


def test_date_filter():
    result = get_summary(start_date="2012-06-01", end_date="2012-06-19")
    assert result["total_rentals"] == 130957


def test_empty_filter():
    assert get_summary(start_date="2030-01-01")["total_rentals"] == 0


def test_prediction_is_not_negative():
    scenario = Scenario(when="2012-01-02T04:00:00", weather=3, temp=0,
                        humidity=90, windspeed=30)
    assert predict(scenario)["predicted_rentals"] >= 0
