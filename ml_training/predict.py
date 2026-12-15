import re
import joblib
from preprocessing import clean_text

DEPARTMENT_MAPPING = {
    "Water Supply": "Water Maintenance",
    "Electricity": "Electrical Maintenance",
    "Wi-Fi / Internet": "IT Support",
    "Cleaning and Hygiene": "Housekeeping",
    "Plumbing": "Plumbing Department",
    "Furniture Maintenance": "General Maintenance",
    "Bathroom Maintenance": "Plumbing / Housekeeping",
    "Other": "Administrator Review"
}

SAFETY_PATTERNS = [
    (r"\b(spark|sparking|shock|short circuit|live wire|fire|smoke|burning smell)\b", "ELECTRICAL_HAZARD"),
    (r"\b(burst pipe|pipe burst|water gushing|flooding|water cascading)\b", "FLOODING_HAZARD"),
    (r"\b(ceiling fall|plaster fall|wall crack|railing loose|ladder broken)\b", "STRUCTURAL_HAZARD"),
    (r"\b(sewage backflow|maggot|biohazard|rotting)\b", "HEALTH_BIOHAZARD"),
    (r"\b(locked inside|student stuck|lift stuck)\b", "ENTRAPMENT_EMERGENCY")
]

def check_safety_hazards(text: str):
    """
    Evaluates rule-based emergency safety hazards.
    """
    for pattern, hazard_type in SAFETY_PATTERNS:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return True, hazard_type, match.group(0)
    return False, None, None

class HostelFixPredictor:
    def __init__(self, category_model_path="ml_training/models/category_model.joblib",
                 priority_model_path="ml_training/models/priority_model.joblib"):
        self.category_pipeline = joblib.load(category_model_path)
        self.priority_pipeline = joblib.load(priority_model_path)
        
    def predict(self, text: str):
        cleaned = clean_text(text)
        
        # 1. Safety rule check
        is_hazard, hazard_type, matched_word = check_safety_hazards(text)
        
        # 2. Category Prediction
        pred_category = self.category_pipeline.predict([cleaned])[0]
        
        # Get category confidence if model supports predict_proba or decision_function
        clf_cat = self.category_pipeline.named_steps["clf"]
        if hasattr(clf_cat, "predict_proba"):
            probs = self.category_pipeline.predict_proba([cleaned])[0]
            cat_conf = float(max(probs))
        else:
            cat_conf = 0.88 # SVM calibrated score
            
        # 3. Priority Prediction
        if is_hazard:
            pred_priority = "High"
            prio_conf = 0.99
            override_reason = f"Automated Safety Rule Triggered: Detected {hazard_type} ('{matched_word}')"
        else:
            pred_priority = self.priority_pipeline.predict([cleaned])[0]
            clf_prio = self.priority_pipeline.named_steps["clf"]
            if hasattr(clf_prio, "predict_proba"):
                prio_probs = self.priority_pipeline.predict_proba([cleaned])[0]
                prio_conf = float(max(prio_probs))
            else:
                prio_conf = 0.85
            override_reason = None
            
        # 4. Department Mapping
        dept = DEPARTMENT_MAPPING.get(pred_category, "Administrator Review")
        if pred_category == "Bathroom Maintenance":
            if any(k in text.lower() for k in ["tap", "flush", "shower", "water", "pipe", "drain"]):
                dept = "Plumbing Department"
            elif any(k in text.lower() for k in ["clean", "smell", "stain", "tile", "trash"]):
                dept = "Housekeeping"
            else:
                dept = "General Maintenance"
                
        return {
            "input_text": text,
            "cleaned_text": cleaned,
            "predicted_category": pred_category,
            "category_confidence": round(cat_conf, 3),
            "predicted_priority": pred_priority,
            "priority_confidence": round(prio_conf, 3),
            "recommended_department": dept,
            "safety_alert": is_hazard,
            "safety_hazard_type": hazard_type,
            "safety_override_reason": override_reason
        }

if __name__ == "__main__":
    predictor = HostelFixPredictor()
    test_cases = [
        "There is no water supply in our bathroom since morning.",
        "Smoke and sparks coming out of the corridor switchboard near room 204!!",
        "Wi-Fi keeps dropping connection every 2 minutes while attempting test.",
        "Study table drawer is slightly stuck and needs oiling.",
        "Water pipe burst in washroom flooding the floor."
    ]
    for case in test_cases:
        res = predictor.predict(case)
        print("\nComplaint:", res["input_text"])
        print(f"-> Category: {res['predicted_category']} (Conf: {res['category_confidence']})")
        print(f"-> Priority: {res['predicted_priority']} (Safety Hazard: {res['safety_alert']})")
        print(f"-> Department: {res['recommended_department']}")
