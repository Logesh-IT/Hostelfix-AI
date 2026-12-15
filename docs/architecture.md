# HostelFix AI System Architecture

## 1. Abstract & System Purpose
**HostelFix AI** is an intelligent, full-stack, Natural Language Processing (NLP) powered hostel maintenance complaint management system. It bridges the gap between student living quarters and hostel maintenance departments by automating grievance ingestion, multi-class categorization (8 classes), triage priority classification (3 tiers), department dispatch, and emergency safety hazard detection.

---

## 2. Architectural Overview
The architecture is structured across four decoupled layers:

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

---

## 3. Machine Learning Pipeline Architecture
1. **Raw Complaint Text**: Student enters e.g., *"No water supply in 2nd floor bathroom since 6 AM"*.
2. **Safety Rule Pre-Filter**: High-urgency regex scanner searches for severe safety threats (electrical fire, sparking, pipe bursts, entrapment, collapse). If triggered, overrides priority to **HIGH** and attaches safety warning.
3. **NLP Preprocessing**: Tokenization, lowercasing, normalization of contractions, punctuation stripping, and filtered stopword removal that retains critical negation words (*"no"*, *"not"*, *"without"*, *"cannot"*).
4. **TF-IDF Vectorization**: Sublinear term-frequency with unigrams and bigrams $(1, 2)$ over a disciplined vocabulary.
5. **Category Classifier**: Supervised classification predicting one of 8 classes:
   - Water Supply, Electricity, Wi-Fi / Internet, Cleaning and Hygiene, Plumbing, Furniture Maintenance, Bathroom Maintenance, Other.
6. **Priority Classifier**: Supervised classification predicting urgency:
   - High (< 2h SLA), Medium (< 24h SLA), Low (< 72h SLA).
7. **Department Routing**: Deterministic mapping with contextual disambiguation (e.g., distinguishing plumbing vs housekeeping issues in bathrooms).
8. **Duplicate Detection**: Cosine similarity computation between the new complaint's TF-IDF vector and active complaints within the same hostel block. Threshold $> 0.65$ triggers duplicate warning.
