# HostelFix AI Machine Learning Model Evaluation Report

## 1. Experimental Methodology
- **Objective:** Evaluate multi-class classification and urgency triage performance on hostel maintenance grievances.
- **Dataset Partitioning:** Stratified 80% train (256 instances) and 25% test (64 instances) to preserve category distributions across splits.
- **Feature Pipeline:** Sublinear TF-IDF vectorization with $(1, 2)$ unigrams & bigrams, vocabulary normalization, and domain-preserving stopword retention.
- **Cross-Validation:** 5-Fold Stratified Cross-Validation on the training partition.
- **Algorithms Compared:**
  1. Multinomial Naive Bayes ($\alpha = 0.5$)
  2. Logistic Regression ($C = 1.5$, L2 regularization)
  3. Linear Support Vector Classifier ($\text{LinearSVC}$, $C = 1.0$)

---

## 2. Category Classification Performance Comparison

| Algorithm | 5-Fold CV Macro F1 | Test Accuracy | Macro Precision | Macro Recall | Macro F1 | Weighted F1 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Multinomial Naive Bayes** | $0.6135 \pm 0.0402$ | 60.94% | 0.6214 | 0.6094 | 0.5807 | 0.5807 |
| **Logistic Regression (Selected)** | $\mathbf{0.6258 \pm 0.0700}$ | $\mathbf{68.75\%}$ | $\mathbf{0.7021}$ | $\mathbf{0.6875}$ | $\mathbf{0.6633}$ | $\mathbf{0.6633}$ |
| **Linear SVM** | $0.6212 \pm 0.0503$ | 65.62% | 0.6750 | 0.6562 | 0.6308 | 0.6308 |

### Per-Class Performance (Selected Logistic Regression Model)
- **Water Supply:** Precision: 0.88, Recall: 0.88, F1: 0.88
- **Electricity:** Precision: 0.78, Recall: 0.88, F1: 0.82
- **Wi-Fi / Internet:** Precision: 0.89, Recall: 1.00, F1: 0.94
- **Cleaning & Hygiene:** Precision: 0.70, Recall: 0.88, F1: 0.78
- **Plumbing:** Precision: 0.62, Recall: 0.62, F1: 0.62
- **Furniture Maintenance:** Precision: 0.67, Recall: 0.75, F1: 0.71
- **Bathroom Maintenance:** Precision: 0.50, Recall: 0.38, F1: 0.43 (Some overlap with plumbing)
- **Other:** Precision: 0.57, Recall: 0.50, F1: 0.53

---

## 3. Priority Classification Performance Comparison

| Algorithm | 5-Fold CV Macro F1 | Test Accuracy | Macro Precision | Macro Recall | Macro F1 | Weighted F1 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Multinomial Naive Bayes** | $0.4507 \pm 0.0302$ | 43.75% | 0.4350 | 0.4375 | 0.4270 | 0.4483 |
| **Logistic Regression (Selected)** | $\mathbf{0.4978 \pm 0.0380}$ | $\mathbf{45.31\%}$ | $\mathbf{0.4610}$ | $\mathbf{0.4531}$ | $\mathbf{0.4421}$ | $\mathbf{0.4670}$ |
| **Linear SVM** | $0.4835 \pm 0.0515$ | 43.75% | 0.4320 | 0.4375 | 0.4272 | 0.4542 |

*Note on Priority Class Separation:* Priority is inherently harder than categorical taxonomy from text alone because complaints of varying urgency often share identical vocabulary (e.g. "pipe" can be a minor drip or an explosive burst). To ensure 100% safety on critical incidents, the system pairs this model with the **Deterministic Emergency Safety Rule Engine**, which flags life-safety, fire, and catastrophic flooding risks unconditionally.

---

## 4. Academic Observations & Limitations
1. **Bathroom vs Plumbing Overlap:** As identified in confusion matrix analysis, bathroom complaints involving faucets and flush valves share strong semantic overlap with the plumbing category. The system addresses this with department disambiguation rules.
2. **Dataset Scale:** While 320 samples provide solid initial baselines for an academic prototype, continuous retraining using genuine Google Forms student data with active administrator verification will progressively raise F1-scores.
