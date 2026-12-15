import pytest
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "ml_training")))
from predict import HostelFixPredictor

@pytest.fixture(scope="module")
def predictor():
    return HostelFixPredictor(
        category_model_path="ml_training/models/category_model.joblib",
        priority_model_path="ml_training/models/priority_model.joblib"
    )

def test_water_supply_prediction(predictor):
    res = predictor.predict("There is no water supply in our bathroom since morning.")
    assert res["predicted_category"] == "Water Supply"
    assert res["recommended_department"] == "Water Maintenance"
    assert res["category_confidence"] > 0

def test_wifi_internet_prediction(predictor):
    res = predictor.predict("Wi-Fi keeps dropping connection and DNS server not responding.")
    assert res["predicted_category"] == "Wi-Fi / Internet"
    assert res["recommended_department"] == "IT Support"

def test_electrical_hazard_prediction(predictor):
    res = predictor.predict("Exposed wire sparking behind the main corridor switchboard.")
    assert res["predicted_category"] == "Electricity"
    assert res["predicted_priority"] == "High"
    assert res["safety_alert"] is True
