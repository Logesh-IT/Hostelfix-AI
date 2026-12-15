import os
import json
import numpy as np
from datetime import datetime

from train_category import train_and_compare_category_models
from train_priority import train_and_compare_priority_models

def run_full_evaluation():
    train_csv = "dataset/processed/train_split.csv"
    test_csv = "dataset/processed/test_split.csv"
    
    cat_results, best_cat_name, cat_pipeline = train_and_compare_category_models(train_csv, test_csv)
    prio_results, best_prio_name, prio_pipeline = train_and_compare_priority_models(train_csv, test_csv)
    
    evaluation_payload = {
        "metadata": {
            "evaluation_timestamp": datetime.now().isoformat(),
            "train_samples": 256,
            "test_samples": 64,
            "dataset_version": "v1.0-synthetic-demo-320",
            "feature_extraction": "TF-IDF (1, 2) n-grams with Sublinear TF",
            "best_category_model": best_cat_name,
            "best_priority_model": best_prio_name
        },
        "category_models_comparison": cat_results,
        "priority_models_comparison": prio_results
    }
    
    os.makedirs("ml_training/models", exist_ok=True)
    metrics_path = "ml_training/models/model_metrics.json"
    with open(metrics_path, "w") as f:
        json.dump(evaluation_payload, f, indent=2)
    print(f"\nSuccessfully generated and saved evaluation metrics to {metrics_path}")
    
    # Also export portable model weights (vocabulary, IDF vector, coefficients, classes, intercepts)
    # for full zero-latency runtime scoring in the web app
    export_portable_weights(cat_pipeline, prio_pipeline, best_cat_name, best_prio_name)
    
def export_portable_weights(cat_pipeline, prio_pipeline, best_cat_name, best_prio_name):
    cat_vectorizer = cat_pipeline.named_steps["tfidf"]
    cat_clf = cat_pipeline.named_steps["clf"]
    
    prio_vectorizer = prio_pipeline.named_steps["tfidf"]
    prio_clf = prio_pipeline.named_steps["clf"]
    
    export_data = {
        "category": {
            "algorithm": best_cat_name,
            "vocabulary": {k: int(v) for k, v in cat_vectorizer.vocabulary_.items()},
            "idf": [float(x) for x in cat_vectorizer.idf_.tolist()],
            "classes": [str(c) for c in cat_clf.classes_.tolist()],
            "intercept": [float(x) for x in cat_clf.intercept_.tolist()] if hasattr(cat_clf, "intercept_") else None,
            "coef": [[float(x) for x in row] for row in cat_clf.coef_.tolist()] if hasattr(cat_clf, "coef_") else None
        },
        "priority": {
            "algorithm": best_prio_name,
            "vocabulary": {k: int(v) for k, v in prio_vectorizer.vocabulary_.items()},
            "idf": [float(x) for x in prio_vectorizer.idf_.tolist()],
            "classes": [str(c) for c in prio_clf.classes_.tolist()],
            "intercept": [float(x) for x in prio_clf.intercept_.tolist()] if hasattr(prio_clf, "intercept_") else None,
            "coef": [[float(x) for x in row] for row in prio_clf.coef_.tolist()] if hasattr(prio_clf, "coef_") else None
        }
    }
    
    weights_path = "ml_training/models/model_weights.json"
    with open(weights_path, "w") as f:
        json.dump(export_data, f)
    print(f"Exported portable model weights to {weights_path}")

if __name__ == "__main__":
    run_full_evaluation()
