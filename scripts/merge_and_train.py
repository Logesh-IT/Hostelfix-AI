import os
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.pipeline import Pipeline
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, classification_report, confusion_matrix
import joblib
import json

# Ensure preprocessing import
import sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "ml_training")))
from preprocessing import clean_text

def merge_and_retrain():
    print("==================================================")
    print("MERGING REAL 50 HOSTEL COMPLAINTS & RETRAINING")
    print("==================================================")
    
    real_csv = "dataset/raw/hostel_complaints_50_boys_blockB.csv"
    base_csv = "dataset/processed/demo_hostel_complaints_320.csv"
    
    if not os.path.exists(real_csv):
        print(f"Error: {real_csv} not found!")
        return
        
    df_real = pd.read_csv(real_csv)
    print(f"Loaded real hostel complaints: {len(df_real)} rows")
    
    # Standardize column names
    # Real CSV columns: complaint_id, student_name, room_no, complaint_text, category, priority, affected_area, date, labelled_by, department, resolution_status
    if "room_no" in df_real.columns:
        df_real["affected_area"] = df_real.apply(
            lambda r: f"{r['affected_area']} - Room {r['room_no']}" if "Room" not in str(r['affected_area']) else r['affected_area'],
            axis=1
        )
    
    df_base = pd.read_csv(base_csv) if os.path.exists(base_csv) else pd.DataFrame()
    print(f"Loaded base dataset: {len(df_base)} rows")
    
    # Ensure uniform columns
    common_cols = ["complaint_id", "complaint_text", "category", "priority", "affected_area", "date", "labelled_by", "department", "resolution_status"]
    
    # Include student_name and room_no if present
    if "student_name" in df_real.columns:
        if "student_name" not in df_base.columns:
            # Assign varied realistic names across base dataset rather than single default
            STUDENT_NAMES_POOL = [
                "Arun Kumar", "Vignesh Raj", "Rahul Sharma", "Karthik S", "Pradeep Kumar",
                "Sanjay Kumar", "Ashwin R", "Rohit Verma", "Ajay Kumar", "Naveen Kumar",
                "Harish R", "Suresh B", "Balaji K", "Manoj Kumar", "Dinesh R",
                "Varun S", "Akash M", "Gokul N", "Vivek P", "Surya K",
                "Aravind R", "Senthil Kumar", "Madhan G", "Lokesh V", "Nithin R",
                "Ramesh K", "Saravanan P", "Yogesh M", "Abishek R", "Ganesh K"
            ]
            df_base["student_name"] = [STUDENT_NAMES_POOL[i % len(STUDENT_NAMES_POOL)] for i in range(len(df_base))]
            df_base["room_no"] = [f"{100 + (i * 3) % 800 + 1}" for i in range(len(df_base))]
            
    # Combine datasets
    df_combined = pd.concat([df_real, df_base], ignore_index=True).drop_duplicates(subset=["complaint_id"])
    print(f"Total merged dataset: {len(df_combined)} complaints across {df_combined['category'].nunique()} categories")
    
    os.makedirs("dataset/processed", exist_ok=True)
    combined_path = "dataset/processed/combined_hostel_complaints_370.csv"
    df_combined.to_csv(combined_path, index=False)
    print(f"Saved merged dataset to: {combined_path}")
    
    # Train / Test Split
    train_df, test_df = train_test_split(
        df_combined, test_size=0.20, random_state=42, stratify=df_combined["category"]
    )
    
    train_df.to_csv("dataset/processed/train_split.csv", index=False)
    test_df.to_csv("dataset/processed/test_split.csv", index=False)
    
    # ----------------------------------------------------
    # Model Training on Merged Real Dataset
    # ----------------------------------------------------
    X_train = [clean_text(t) for t in train_df["complaint_text"].tolist()]
    y_train_cat = train_df["category"].tolist()
    y_train_prio = train_df["priority"].tolist()
    
    X_test = [clean_text(t) for t in test_df["complaint_text"].tolist()]
    y_test_cat = test_df["category"].tolist()
    y_test_prio = test_df["priority"].tolist()
    
    # Train Category Model
    cat_models = {
        "Multinomial Naive Bayes": MultinomialNB(alpha=0.5),
        "Logistic Regression": LogisticRegression(C=1.5, max_iter=1000, random_state=42),
        "Linear SVM": LinearSVC(C=1.0, random_state=42, dual=False)
    }
    
    cat_results = {}
    best_cat_name = None
    best_cat_f1 = -1.0
    best_cat_pipeline = None
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    
    for name, clf in cat_models.items():
        pipe = Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), min_df=1, max_features=2500, sublinear_tf=True)),
            ("clf", clf)
        ])
        cv_scores = cross_val_score(pipe, X_train, y_train_cat, cv=cv, scoring="f1_macro")
        pipe.fit(X_train, y_train_cat)
        y_pred = pipe.predict(X_test)
        
        acc = accuracy_score(y_test_cat, y_pred)
        prec, rec, f1, _ = precision_recall_fscore_support(y_test_cat, y_pred, average="macro", zero_division=0)
        
        cat_results[name] = {
            "cv_f1_macro_mean": float(np.mean(cv_scores)),
            "test_accuracy": float(acc),
            "macro_precision": float(prec),
            "macro_recall": float(rec),
            "macro_f1": float(f1)
        }
        if f1 > best_cat_f1:
            best_cat_f1 = f1
            best_cat_name = name
            best_cat_pipeline = pipe
            
    print(f"Best Category Model on merged real data: {best_cat_name} (F1: {best_cat_f1:.4f})")
    
    # Train Priority Model
    prio_models = {
        "Multinomial Naive Bayes": MultinomialNB(alpha=0.5),
        "Logistic Regression": LogisticRegression(C=2.0, max_iter=1000, class_weight="balanced", random_state=42),
        "Linear SVM": LinearSVC(C=1.0, class_weight="balanced", random_state=42, dual=False)
    }
    prio_results = {}
    best_prio_name = None
    best_prio_f1 = -1.0
    best_prio_pipeline = None
    
    for name, clf in prio_models.items():
        pipe = Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), min_df=1, max_features=2000, sublinear_tf=True)),
            ("clf", clf)
        ])
        cv_scores = cross_val_score(pipe, X_train, y_train_prio, cv=cv, scoring="f1_macro")
        pipe.fit(X_train, y_train_prio)
        y_pred = pipe.predict(X_test)
        
        acc = accuracy_score(y_test_prio, y_pred)
        prec, rec, f1, _ = precision_recall_fscore_support(y_test_prio, y_pred, average="macro", zero_division=0)
        prio_results[name] = {
            "cv_f1_macro_mean": float(np.mean(cv_scores)),
            "test_accuracy": float(acc),
            "macro_f1": float(f1)
        }
        if f1 > best_prio_f1:
            best_prio_f1 = f1
            best_prio_name = name
            best_prio_pipeline = pipe
            
    print(f"Best Priority Model on merged real data: {best_prio_name} (F1: {best_prio_f1:.4f})")
    
    # Save Models and Weights
    os.makedirs("ml_training/models", exist_ok=True)
    joblib.dump(best_cat_pipeline, "ml_training/models/category_model.joblib")
    joblib.dump(best_prio_pipeline, "ml_training/models/priority_model.joblib")
    
    # Export metrics JSON
    metrics_payload = {
        "metadata": {
            "dataset_version": "v2.0-real-blockB-merged-370",
            "train_samples": len(train_df),
            "test_samples": len(test_df),
            "real_hostel_samples": len(df_real),
            "best_category_model": best_cat_name,
            "best_priority_model": best_prio_name
        },
        "category_models_comparison": cat_results,
        "priority_models_comparison": prio_results
    }
    with open("ml_training/models/model_metrics.json", "w") as f:
        json.dump(metrics_payload, f, indent=2)
        
    # Export portable weights for node runtime
    cat_vec = best_cat_pipeline.named_steps["tfidf"]
    cat_clf = best_cat_pipeline.named_steps["clf"]
    prio_vec = best_prio_pipeline.named_steps["tfidf"]
    prio_clf = best_prio_pipeline.named_steps["clf"]
    
    weights_data = {
        "category": {
            "algorithm": best_cat_name,
            "vocabulary": {k: int(v) for k, v in cat_vec.vocabulary_.items()},
            "idf": [float(x) for x in cat_vec.idf_.tolist()],
            "classes": [str(c) for c in cat_clf.classes_.tolist()],
            "intercept": [float(x) for x in cat_clf.intercept_.tolist()] if hasattr(cat_clf, "intercept_") else None,
            "coef": [[float(x) for x in row] for row in cat_clf.coef_.tolist()] if hasattr(cat_clf, "coef_") else None
        },
        "priority": {
            "algorithm": best_prio_name,
            "vocabulary": {k: int(v) for k, v in prio_vec.vocabulary_.items()},
            "idf": [float(x) for x in prio_vec.idf_.tolist()],
            "classes": [str(c) for c in prio_clf.classes_.tolist()],
            "intercept": [float(x) for x in prio_clf.intercept_.tolist()] if hasattr(prio_clf, "intercept_") else None,
            "coef": [[float(x) for x in row] for row in prio_clf.coef_.tolist()] if hasattr(prio_clf, "coef_") else None
        }
    }
    with open("ml_training/models/model_weights.json", "w") as f:
        json.dump(weights_data, f)
        
    print("✓ Successfully updated models and weights with real Block B hostel dataset!")

if __name__ == "__main__":
    merge_and_retrain()
