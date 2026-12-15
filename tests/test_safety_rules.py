import pytest
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "ml_training")))
from predict import check_safety_hazards

def test_electrical_hazard_trigger():
    text = "Corridor switchboard is sparking with burning smell and smoke!"
    is_hazard, hazard_type, matched_word = check_safety_hazards(text)
    assert is_hazard is True
    assert hazard_type == "ELECTRICAL_HAZARD"

def test_flooding_hazard_trigger():
    text = "Severe pipe burst in washroom, water gushing onto the corridor."
    is_hazard, hazard_type, matched_word = check_safety_hazards(text)
    assert is_hazard is True
    assert hazard_type == "FLOODING_HAZARD"

def test_entrapment_hazard_trigger():
    text = "Bathroom door latch jammed and student locked inside since 30 mins."
    is_hazard, hazard_type, matched_word = check_safety_hazards(text)
    assert is_hazard is True
    assert hazard_type == "ENTRAPMENT_EMERGENCY"

def test_benign_complaint_no_hazard():
    text = "Study desk chair wheel is slightly squeaky."
    is_hazard, hazard_type, matched_word = check_safety_hazards(text)
    assert is_hazard is False
    assert hazard_type is None
