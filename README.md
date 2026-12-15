<<<<<<< HEAD
<<<<<<< HEAD


# HostelFix AI


### An NLP-Based Intelligent Hostel Maintenance Complaint Classification and Prioritization System


=======
# Hostelfix-AI
<<<<<<< HEAD
# HostelFix AI
### An NLP-Based Intelligent Hostel Maintenance Complaint Classification and Prioritization System
>>>>>>> origin/main
**M.Tech AI/ML Mini-Project & Production Application**


---


## 1. Project Abstract
<<<<<<< HEAD


In institutional student residential hostels, hundreds of maintenance grievances are filed weekly regarding water outages, electrical breakdowns, Wi-Fi failures, plumbing bursts, and sanitation issues. Traditional hostel grievance workflows rely on manual paper logbooks or static portals where administrators manually read, categorize, determine priority, and route issues to technicians—leading to triage bottlenecks and delays on critical emergencies.


**HostelFix AI** solves this problem by integrating Natural Language Processing (NLP) and Machine Learning (ML) into an automated triage and workflow management platform:


1. **Automated Category Classification:** Classifies complaints into 8 categories (_Water Supply, Electricity, Wi-Fi / Internet, Cleaning and Hygiene, Plumbing, Furniture Maintenance, Bathroom Maintenance, Other_).
2. **Supervised Priority Prediction:** Evaluates complaint urgency into 3 SLA tiers (_High < 2h, Medium < 24h, Low < 72h_) based on disruption and severity features.
3. **Deterministic Emergency Safety Override:** Uses a rule-based regex engine to flag hazards (_electrical sparks, burning smells, flooding, collapse, entrapment_) for immediate escalation.
=======
In institutional student residential hostels, hundreds of maintenance grievances are filed weekly regarding water outages, electrical breakdowns, Wi-Fi failures, plumbing bursts, and sanitation issues. Traditional hostel grievance workflows rely on manual paper logbooks or static portals where administrators manually read, categorize, determine priority, and route issues to technicians—leading to triage bottlenecks and delays on critical emergencies.


**HostelFix AI** solves this problem by integrating Natural Language Processing (NLP) and Machine Learning (ML) into an automated triage and workflow management platform:
1. **Automated Category Classification:** Classifies complaints into 8 categories (*Water Supply, Electricity, Wi-Fi / Internet, Cleaning and Hygiene, Plumbing, Furniture Maintenance, Bathroom Maintenance, Other*).
2. **Supervised Priority Prediction:** Evaluates complaint urgency into 3 SLA tiers (*High < 2h, Medium < 24h, Low < 72h*) based on disruption and severity features.
3. **Deterministic Emergency Safety Override:** Uses a rule-based regex engine to flag hazards (*electrical sparks, burning smells, flooding, collapse, entrapment*) for immediate escalation.
>>>>>>> origin/main
4. **Intelligent Department Routing:** Recommends and dispatches tickets to the appropriate maintenance team.
5. **Duplicate Complaint Detection:** Employs TF-IDF Cosine Similarity to detect and warn if an identical issue has already been reported for that hostel block.
6. **Multi-Role Portals:** Tailored interfaces for **Students** (submission, live NLP preview, status tracking, feedback), **Administrators** (ledger, analytics, human override, CSV export, model retraining), and **Maintenance Staff** (department work queue, progress updates, remarks).


---


## 2. Machine Learning Pipeline & Empirical Results


### Pipeline Architecture
<<<<<<< HEAD


- **Text Preprocessing:** Lowercasing, contraction normalization, domain punctuation stripping, and filtered stopword removal that preserves critical negation terms (_no, not, without, cannot_) and urgency keywords.
=======
- **Text Preprocessing:** Lowercasing, contraction normalization, domain punctuation stripping, and filtered stopword removal that preserves critical negation terms (*no, not, without, cannot*) and urgency keywords.
>>>>>>> origin/main
- **Feature Extraction:** Sublinear TF-IDF vectorization with $(1, 2)$ unigram and bigram n-grams.
- **Model Training:** 5-Fold Stratified Cross-Validation on training partition (256 samples), evaluated on held-out unseen test split (64 samples).


### Empirical Algorithm Benchmark (Test Split)


<<<<<<< HEAD
| Task                        | Algorithm                     | 5-Fold CV Macro F1 | Test Accuracy | Test Macro F1 | Status                |
| :-------------------------- | :---------------------------- | :----------------- | :------------ | :------------ | :-------------------- |
| **Category Classification** | Multinomial Naive Bayes       | 0.6135             | 60.94%        | 0.5807        | Evaluated             |
|                             | **Logistic Regression**       | **0.6258**         | **68.75%**    | **0.6633**    | **Selected Champion** |
|                             | Linear Support Vector Machine | 0.6212             | 65.62%        | 0.6308        | Evaluated             |
| **Priority Classification** | Multinomial Naive Bayes       | 0.4507             | 43.75%        | 0.4270        | Evaluated             |
|                             | **Logistic Regression**       | **0.4978**         | **45.31%**    | **0.4421**    | **Selected Champion** |
|                             | Linear Support Vector Machine | 0.4835             | 43.75%        | 0.4272        | Evaluated             |


_Note:_ Logistic Regression was selected as the champion model for both tasks due to superior cross-validated F1-scores, resilience to class imbalance, and well-calibrated probability distributions. Critical safety risks are further guarded by the Deterministic Safety Rule Engine.
=======
| Task | Algorithm | 5-Fold CV Macro F1 | Test Accuracy | Test Macro F1 | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Category Classification** | Multinomial Naive Bayes | 0.6135 | 60.94% | 0.5807 | Evaluated |
| | **Logistic Regression** | **0.6258** | **68.75%** | **0.6633** | **Selected Champion** |
| | Linear Support Vector Machine | 0.6212 | 65.62% | 0.6308 | Evaluated |
| **Priority Classification** | Multinomial Naive Bayes | 0.4507 | 43.75% | 0.4270 | Evaluated |
| | **Logistic Regression** | **0.4978** | **45.31%** | **0.4421** | **Selected Champion** |
| | Linear Support Vector Machine | 0.4835 | 43.75% | 0.4272 | Evaluated |


*Note:* Logistic Regression was selected as the champion model for both tasks due to superior cross-validated F1-scores, resilience to class imbalance, and well-calibrated probability distributions. Critical safety risks are further guarded by the Deterministic Safety Rule Engine.
>>>>>>> origin/main


---


## 3. Technology Stack


- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide React icons, Recharts for analytics, Plus Jakarta Sans typography.
- **Backend & Serving:** Full-stack Express + Vite dev/production server (`server.ts`) with sub-millisecond native TypeScript NLP vectorizer and linear model scoring engine + Standalone Python FastAPI backend (`backend/app/...`).
- **Machine Learning:** Scikit-learn, Pandas, NumPy, NLTK, Joblib (`ml_training/...`).
- **Database:** MySQL relational schema and SQLAlchemy models (`backend/app/models/models.py`) with full in-memory seed ledger of 320 complaints.
- **Testing:** Pytest (`tests/`) and Vitest.


---


## 4. Project Directory Structure


```
HostelFix-AI/
├── dataset/
│   ├── templates/
│   │   ├── google_forms_questions.md        # Survey questionnaire protocol
│   │   ├── data_annotation_guidelines.md    # Category & priority taxonomy
│   │   └── complaint_import_template.csv    # Standard CSV import template
│   ├── processed/
│   │   ├── demo_hostel_complaints_320.csv   # Class-balanced 320 records
│   │   ├── train_split.csv                  # 80% train split (256 rows)
│   │   └── test_split.csv                   # 20% test split (64 rows)
│   └── README.md
│
├── ml_training/
│   ├── preprocessing.py                     # Negation-preserving text cleaner
│   ├── train_category.py                    # Multi-algorithm category trainer
│   ├── train_priority.py                    # Supervised priority trainer
│   ├── evaluate.py                          # Metric evaluator & weight exporter
│   ├── predict.py                           # CLI & inference runner
│   └── models/
│       ├── category_model.joblib            # Serialized category model
│       ├── priority_model.joblib            # Serialized priority model
│       ├── model_metrics.json               # Empirical benchmark numbers
│       └── model_weights.json               # Portable scoring parameters
│
├── backend/
│   ├── app/
│   │   ├── main.py                          # FastAPI application
│   │   ├── models/models.py                 # SQLAlchemy relational tables
│   │   ├── schemas/schemas.py               # Pydantic validation schemas
│   │   └── core/config.py                   # Environment settings
│   └── Dockerfile
│
├── docs/
│   ├── architecture.md                      # System layers & data flow
│   ├── dataset_documentation.md             # Dataset documentation
│   ├── api_documentation.md                 # Complete REST API specification
│   ├── ml_evaluation_report.md              # Machine learning analysis
│   ├── database_er_diagram.md               # 3NF ER schema and constraints
│   └── deployment_guide.md                  # Docker, Vercel & Render guide
│
├── tests/
│   ├── test_preprocessing.py                # Text normalization tests
│   ├── test_safety_rules.py                 # Emergency hazard tests
│   └── test_ml_models.py                    # Inference accuracy tests
│
├── src/                                     # React frontend application
│   ├── components/                          # UI components & modals
│   ├── pages/                               # Student, Admin, Staff views
│   ├── context/AuthContext.tsx              # Auth & role switching
│   └── services/api.ts                      # REST API client
├── server.ts                                # Full-stack Express server
└── docker-compose.yml                       # Multi-container orchestration
```


---


## 5. Execution & Verification


### Running the Full Application
<<<<<<< HEAD


=======
>>>>>>> origin/main
```bash
# Install dependencies
npm install


# Start development server on port 3000
npm run dev
```


### Running Machine Learning Training & Evaluation
<<<<<<< HEAD


=======
>>>>>>> origin/main
```bash
python3 ml_training/evaluate.py
```


### Running Automated Test Suite
<<<<<<< HEAD


```bash
pytest tests/
```


# All 10 test cases pass verifying text preprocessing, safety rule triggers, and model predictions.


# Hostelfix-AI


> > > > > > > origin/main
=======
```bash
pytest tests/
```
All 10 test cases pass verifying text preprocessing, safety rule triggers, and model predictions.
=======
# Hostelfix-AI
>>>>>>> origin/main
>>>>>>> origin/main



