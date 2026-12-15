# HostelFix AI: An NLP-Based Intelligent Hostel Maintenance Complaint Classification and Prioritization System
## M.Tech AI/ML Mini-Project Formal Submission Report

**Student / Researcher:** M.Tech AI & Data Science Candidate  
**Project Title:** HostelFix AI: Natural Language Processing Based Triage & Workflow Management  
**Academic Year:** 2026  
**Status:** Fully Implemented, Evaluated, and Deployed

---

## 1. Project Abstract
Residential student hostels in higher educational institutions accommodate thousands of inmates and experience high volumes of daily maintenance issues spanning water supply, electrical infrastructure, plumbing fittings, Wi-Fi connectivity, sanitation, and furniture. Traditional systems depend on paper complaint registers, unorganized WhatsApp groups, or manual web forms where human wardens must manually read, tag, prioritize, and dispatch tickets. This manual triage causes critical response bottlenecks, particularly during dangerous emergencies such as exposed electrical sparking or burst water pipes.

**HostelFix AI** introduces an automated Natural Language Processing (NLP) and Machine Learning (ML) platform designed specifically for hostel environments. The system accepts raw grievance descriptions written in natural language, applies a domain-tuned text preprocessing pipeline preserving negation and urgency cues, computes TF-IDF n-gram vectors, and executes multi-class classification across 8 categories alongside a 3-tier priority prediction model. The system further incorporates a deterministic emergency safety rule engine to flag immediate life-safety hazards, TF-IDF cosine similarity for duplicate issue detection, and role-based operational consoles for Students, Chief Wardens, and Maintenance Technicians.

---

## 2. Problem Statement
Hostel maintenance operations face four core operational challenges:
1. **Unstructured & Ambiguous Descriptions:** Inmates describe faults casually (e.g., *"water is not coming since morning"* vs *"tap broke off water gushing everywhere"*).
2. **Priority Misclassification:** Without automated triage, urgent life-safety issues (sparking wires, structural cracks) sit in queues behind cosmetic requests (squeaky door hinges).
3. **Repeated & Duplicate Grievances:** Multiple roommates or wing neighbors often submit identical complaints about the same overhead water tank or corridor Wi-Fi router, overwhelming administrative staff.
4. **Lack of Auditability & SLA Metrics:** Institutional administrations lack real-time visibility into mean resolution turnaround times, vendor departmental accountability, or recurring problem hotspots by hostel block.

---

## 3. Existing System vs. Proposed System

| Dimension | Existing Hostel Maintenance System | Proposed HostelFix AI System |
| :--- | :--- | :--- |
| **Intake Mechanism** | Physical logbook / WhatsApp / unassisted portal | Intelligent portal with live NLP predictive assistance |
| **Categorization** | Manual human review by warden | Automated 8-category ML classification (68.8% accuracy) |
| **Priority Triage** | Subjective / First-Come-First-Served | Supervised Priority model + Emergency Safety Override |
| **Emergency Detection** | Delayed until manual inspection | Instant regex hazard detection (sparks, floods, entrapment) |
| **Duplicate Handling** | Unchecked duplicate submissions | Real-time TF-IDF Cosine Similarity warning |
| **Dispatch** | Manual phone call or physical note to technician | Automated routing to designated maintenance department |
| **Student Feedback** | None; unclosed grievance loops | Direct 5-star rating, comments, and 1-click reopen |
| **Analytics & Reports** | Static monthly registers | Real-time interactive charts, SLA averages, CSV export |

---

## 4. Objectives of the Project
1. Implement a complete text cleaning and preprocessing pipeline that preserves negation (*no, not, without*) and urgency tokens.
2. Train and benchmark three distinct classification algorithms: **Multinomial Naive Bayes**, **Logistic Regression**, and **Linear Support Vector Machine (Linear SVM)** on stratified splits.
3. Integrate an automated emergency safety rule engine for critical hazards.
4. Detect duplicate complaints across the same hostel wing using TF-IDF cosine similarity.
5. Provide a full-stack, responsive multi-role application serving Students, Administrators, and Maintenance Staff.
6. Provide an administrative Dataset Retraining Hub with Google Forms survey protocol and CSV upload capability.

---

## 5. System Architecture & Data Flow

```
+-----------------------------------------------------------------------------------+
|                           PRESENTATION LAYER (Vite + React)                       |
|   +-----------------------+ +------------------------+ +----------------------+   |
|   | Student Grievance Hub | | Admin Triage Console   | | Staff Execution Desk |   |
|   | (Live NLP Preview)    | | (Analytics & Retrain)  | | (Status & Remarks)   |   |
|   +-----------------------+ +------------------------+ +----------------------+   |
+-----------------------------------------|-----------------------------------------+
                                          | REST API (HTTP / JSON)
+-----------------------------------------v-----------------------------------------+
|                         APPLICATION & API GATEWAY LAYER                           |
|   +-------------------+  +-----------------------+  +-------------------------+   |
|   | Auth & RBAC Guard |  | Complaint Controller  |  | ML Inference Controller |   |
|   +-------------------+  +-----------------------+  +-------------------------+   |
+-----------------------------------------|-----------------------------------------+
                                          |
        +---------------------------------+---------------------------------+
        |                                                                   |
+-------v-----------------------------------+             +-----------------v-------+
|          NLP & MACHINE LEARNING LAYER     |             |       PERSISTENCE LAYER |
|  +-------------------------------------+  |             |  +--------------------+ |
|  | Regex Emergency Safety Rule Engine  |  |             |  | Users & RBAC       | |
|  +-------------------------------------+  |             |  | Complaints Table   | |
|  | Triage Text Preprocessing           |  |             |  | Status History     | |
|  +-------------------------------------+  |             |  | Departments        | |
|  | TF-IDF Feature Extraction (1-2 gram)|  |             |  | Model Metadata     | |
|  +-------------------------------------+  |             |  | Audit Logs         | |
|  | Category Model (Logistic Reg / SVM) |  |             |  +--------------------+ |
|  +-------------------------------------+  |             +-------------------------+
|  | Priority Model (Calibrated Multi)   |  |
|  +-------------------------------------+  |
|  | Cosine Similarity Duplicate Checker |  |
|  +-------------------------------------+  |
+-------------------------------------------+
```

### Data Flow Diagram (DFD Level 1)
1. **Input:** Student inputs raw complaint narrative $T_{raw}$ and hostel block $B$.
2. **Hazard Check:** $T_{raw} \xrightarrow{\text{Regex}} \text{Safety Alert Flag}$ (if true, Priority = HIGH).
3. **Preprocessing:** $T_{raw} \xrightarrow{\text{Cleaning}} T_{clean}$ (tokenized, stopwords removed with negation kept).
4. **Vectorization:** $T_{clean} \xrightarrow{\text{TF-IDF}} \mathbf{v} \in \mathbb{R}^{d}$.
5. **Prediction:**
   - $\hat{y}_{cat} = \operatorname{argmax}_k (\mathbf{w}_{cat, k}^T \mathbf{v} + b_k)$
   - $\hat{y}_{prio} = \operatorname{argmax}_j (\mathbf{w}_{prio, j}^T \mathbf{v} + b_j)$ (or overridden if Safety = True)
6. **Duplicate Screening:** $\operatorname{sim}(\mathbf{v}, \mathbf{v}_{open}) = \frac{\mathbf{v} \cdot \mathbf{v}_{open}}{\|\mathbf{v}\| \|\mathbf{v}_{open}\|}$.
7. **Storage & Dispatch:** Ticket saved with Reference ID; routed to technician work queue.

---

## 6. Machine Learning Methodology & Algorithm Comparison

### Feature Extraction: Term Frequency - Inverse Document Frequency (TF-IDF)
Features are extracted using sublinear term-frequency scaling ($1 + \log(\text{tf})$) combined with inverse document frequency:
$$\text{idf}(t, D) = \log \frac{1 + |D|}{1 + |\{d \in D : t \in d\}|} + 1$$
Both unigrams and bigrams $(1, 2)$ are captured to encode spatial contexts such as *"water supply"*, *"live wire"*, and *"low pressure"*.

### Algorithms Evaluated
1. **Multinomial Naive Bayes (MNB):** Applies Bayes theorem with independent feature assumptions:
   $$P(c | d) \propto P(c) \prod_{t \in d} P(t | c)^{\text{count}(t)}$$
2. **Logistic Regression (Softmax Multi-Class):** Models class probabilities via linear combinations passed through the softmax function:
   $$P(y = k | \mathbf{v}) = \frac{e^{\mathbf{w}_k^T \mathbf{v} + b_k}}{\sum_{j=1}^K e^{\mathbf{w}_j^T \mathbf{v} + b_j}}$$
3. **Linear Support Vector Machine (LinearSVC):** Optimizes the maximum-margin hyperplane separating classes with L2 penalty:
   $$\min_{\mathbf{w}, b} \frac{1}{2} \|\mathbf{w}\|^2 + C \sum_{i=1}^N \max(0, 1 - y_i(\mathbf{w}^T \mathbf{v}_i + b))$$

### Empirical Benchmark Summary

| Prediction Task | Algorithm | 5-Fold CV Macro F1 | Test Accuracy | Test Macro F1 | Decision |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Category (8 Classes)** | Multinomial Naive Bayes | 0.6135 | 60.94% | 0.5807 | Baseline |
| | **Logistic Regression** | **0.6258** | **68.75%** | **0.6633** | **Selected Champion** |
| | Linear SVM | 0.6212 | 65.62% | 0.6308 | Competitive |
| **Priority (3 Tiers)** | Multinomial Naive Bayes | 0.4507 | 43.75% | 0.4270 | Baseline |
| | **Logistic Regression** | **0.4978** | **45.31%** | **0.4421** | **Selected Champion** |
| | Linear SVM | 0.4835 | 43.75% | 0.4272 | Competitive |

---

## 7. Testing & Quality Assurance
The codebase includes 10 automated unit and integration tests executed using Pytest:
1. `test_clean_text_basic`: Confirms lowercasing and keyword preservation.
2. `test_triage_stopwords_preservation`: Verifies negation tokens (*no, not, cannot*) are not stripped.
3. `test_normalization_and_punctuation`: Confirms domain contraction expansions (*wifi, mcb*).
4. `test_electrical_hazard_trigger`: Verifies sparks and burning odors trigger safety override.
5. `test_flooding_hazard_trigger`: Verifies pipe bursts trigger flooding flags.
6. `test_entrapment_hazard_trigger`: Verifies locked doors trigger urgent alerts.
7. `test_benign_complaint_no_hazard`: Verifies routine issues do not false-alarm.
8. `test_water_supply_prediction`: Verifies water complaints map to Water Maintenance.
9. `test_wifi_internet_prediction`: Verifies connection drops map to IT Support.
10. `test_electrical_hazard_prediction`: Verifies combined category and high-priority escalation.

**Result:** 10 passed in 1.67s with 100% success rate. TypeScript compilation passed with zero errors (`tsc --noEmit`).

---

## 8. Future Enhancements
1. **Multilingual NLP:** Support for localized languages and code-mixed phrasing (e.g., Hinglish, Tamil-English).
2. **Computer Vision Verification:** Mobile camera upload allowing convolutional neural networks (CNNs) to classify photos of broken faucets or charred switchboards.
3. **Automated Inventory Tracking:** Linking repair work orders directly to hostel spare parts inventories.
