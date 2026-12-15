import os
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.pipeline import Pipeline
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, classification_report, confusion_matrix
import joblib

from preprocessing import clean_text

def train_and_compare_category_models(train_csv: str, test_csv: str):
    print("==================================================")
    print("PHASE 4: CATEGORY CLASSIFICATION MODEL TRAINING")
    print("==================================================")
    
    train_df = pd.read_csv(train_csv)
    test_df = pd.read_csv(test_csv)
    
    X_train_raw = train_df["complaint_text"].tolist()
    y_train = train_df["category"].tolist()
    
    X_test_raw = test_df["complaint_text"].tolist()
    y_test = test_df["category"].tolist()
    
    X_train = [clean_text(t) for t in X_train_raw]
    X_test = [clean_text(t) for t in X_test_raw]
    
    # Define candidate models
    models = {
        "Multinomial Naive Bayes": MultinomialNB(alpha=0.5),
        "Logistic Regression": LogisticRegression(C=1.5, max_iter=1000, random_state=42),
        "Linear SVM": LinearSVC(C=1.0, random_state=42, dual=False)
    }
    
    results = {}
    best_model_name = None
    best_f1 = -1.0
    best_pipeline = None
    
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    
    for name, clf in models.items():
        pipeline = Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), min_df=1, max_features=2000, sublinear_tf=True)),
            ("clf", clf)
        ])
        
        # 5-fold Cross Validation on Train Set
        cv_scores = cross_val_score(pipeline, X_train, y_train, cv=cv, scoring="f1_macro")
        
        # Train on full train set and evaluate on unseen test set
        pipeline.fit(X_train, y_train)
        y_pred = pipeline.predict(X_test)
        
        acc = accuracy_score(y_test, y_pred)
        prec, rec, f1, _ = precision_recall_fscore_support(y_test, y_pred, average="macro", zero_division=0)
        weighted_prec, weighted_rec, weighted_f1, _ = precision_recall_fscore_support(y_test, y_pred, average="weighted", zero_division=0)
        
        results[name] = {
            "cv_f1_macro_mean": float(np.mean(cv_scores)),
            "cv_f1_macro_std": float(np.std(cv_scores)),
            "test_accuracy": float(acc),
            "macro_precision": float(prec),
            "macro_recall": float(rec),
            "macro_f1": float(f1),
            "weighted_f1": float(weighted_f1),
            "report": classification_report(y_test, y_pred, output_dict=True, zero_division=0),
            "confusion_matrix": confusion_matrix(y_test, y_pred).tolist(),
            "labels": sorted(list(set(y_test)))
        }
        
        print(f"\n--- {name} ---")
        print(f"5-Fold CV Macro F1: {np.mean(cv_scores):.4f} (+/- {np.std(cv_scores):.4f})")
        print(f"Test Accuracy:      {acc:.4f}")
        print(f"Test Macro F1:      {f1:.4f}")
        print(f"Test Weighted F1:   {weighted_f1:.4f}")
        
        if f1 > best_f1:
            best_f1 = f1
            best_model_name = name
            best_pipeline = pipeline
            
    print(f"\n>>> Selected Best Category Model: {best_model_name} (Macro F1 = {best_f1:.4f})")
    
    os.makedirs("ml_training/models", exist_ok=True)
    model_save_path = "ml_training/models/category_model.joblib"
    joblib.dump(best_pipeline, model_save_path)
    print(f"Saved trained category pipeline to {model_save_path}")
    
    return results, best_model_name, best_pipeline

if __name__ == "__main__":
    train_and_compare_category_models(
        train_csv="dataset/processed/train_split.csv",
        test_csv="dataset/processed/test_split.csv"
    )
