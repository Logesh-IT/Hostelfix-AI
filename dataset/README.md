# HostelFix AI Dataset Documentation

## Overview
This repository directory contains the dataset infrastructure for **HostelFix AI: An NLP-Based Intelligent Hostel Maintenance Complaint Classification and Prioritization System**.

To strictly satisfy academic research ethics and M.Tech project standards:
1. **Synthetic Demo Dataset (`processed/demo_hostel_complaints_320.csv`)**: A carefully constructed, class-balanced dataset of 320 realistic hostel maintenance complaints created for development, model evaluation, and software pipeline demonstration. It contains 40 samples per category across all 8 standard hostel categories and covers diverse priority tiers.
2. **Train/Test Partitions**:
   - `processed/train_split.csv`: 256 samples (80%), used for TF-IDF feature extraction, parameter tuning, and algorithm training.
   - `processed/test_split.csv`: 64 samples (20%), held-out unseen test split for final unbiased evaluation metrics (Accuracy, Precision, Recall, Macro F1, and Confusion Matrix).
3. **Real Data Collection Pipeline (`templates/`)**:
   - `google_forms_questions.md`: Ready-to-deploy questionnaire for gathering genuine student complaints across hostel wings.
   - `data_annotation_guidelines.md`: Formal inter-annotator protocol defining categories, priority boundaries, and emergency safety rules.
   - `complaint_import_template.csv`: Standard CSV import format for loading freshly collected, warden-verified complaints into the system for model retraining.

## Dataset Fields
- `complaint_id`: Unique identifier (e.g., `HF-1001`).
- `complaint_text`: Raw complaint description in natural language.
- `category`: Ground truth category (`Water Supply`, `Electricity`, `Wi-Fi / Internet`, `Cleaning and Hygiene`, `Plumbing`, `Furniture Maintenance`, `Bathroom Maintenance`, `Other`).
- `priority`: Urgency classification (`Low`, `Medium`, `High`).
- `affected_area`: Hostel block, floor, or specific zone.
- `date`: Submission date.
- `labelled_by`: Annotator ID or origin metadata.
- `department`: Recommended maintenance department for dispatch.
- `resolution_status`: Grievance state (`pending`, `in_progress`, `resolved`).
