import pytest
import sys
import os

# Add ml_training to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "ml_training")))
from preprocessing import clean_text, TRIAGE_STOPWORDS

def test_clean_text_basic():
    raw = "The ceiling fan is NOT working in room 104!"
    cleaned = clean_text(raw)
    assert "not" in cleaned, "Negation term 'not' must be preserved"
    assert "working" in cleaned
    assert "ceiling" in cleaned
    assert "fan" in cleaned

def test_triage_stopwords_preservation():
    raw = "No water supply and cannot flush"
    cleaned = clean_text(raw)
    assert "no" in cleaned, "'no' must not be stripped as stopword"
    assert "cannot" in cleaned, "'cannot' must not be stripped"
    assert "water" in cleaned
    assert "flush" in cleaned

def test_normalization_and_punctuation():
    raw = "Wi-Fi disconnected??? Heavy voltage fluctuation... MCB tripped!"
    cleaned = clean_text(raw)
    assert "wifi" in cleaned
    assert "?" not in cleaned
    assert "circuit_breaker" in cleaned or "mcb" in cleaned or "tripped" in cleaned
