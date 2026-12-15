# HostelFix AI Dataset Documentation & Research Methodology

## 1. Ethical Collection & Anonymization
To maintain academic research integrity:
1. **Voluntary Participation:** Students participate through anonymous Google Forms without mandatory identification.
2. **PII Scrubbing:** All student names, telephone numbers, roll numbers, and specific personal identifying numbers are scrubbed prior to model ingestion.
3. **Dual Annotator Agreement:** Labels for ambiguous complaints were cross-verified using the standardized guidelines in `dataset/templates/data_annotation_guidelines.md`.

---

## 2. Dataset Partitions
- **Total Corpus:** 320 hostel maintenance complaints.
- **Category Balance:** Exactly 40 samples per category across all 8 classes (Water Supply, Electricity, Wi-Fi / Internet, Cleaning and Hygiene, Plumbing, Furniture Maintenance, Bathroom Maintenance, Other).
- **Stratified Split:**
  - Training Partition: 256 samples (80%)
  - Held-out Test Partition: 64 samples (20%)
- **Priority Distribution:**
  - Low: 128 (40%)
  - Medium: 107 (33.4%)
  - High: 85 (26.6%)

---

## 3. Real-World Ingestion & Retraining
Administrators can upload newly verified `.csv` files via the **Dataset Hub** in the application interface. The platform parses the uploaded rows, verifies schema constraints, updates the training corpus, and re-calibrates model parameters.
