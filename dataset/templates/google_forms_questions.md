# Hostel Maintenance Complaint Dataset Collection Protocol
## Google Forms Setup Guide for Academic Research

**Study Title:** NLP-Based Classification & Prioritization of Hostel Maintenance Complaints  
**Principal Investigator / Student:** M.Tech AI/ML Mini-Project  
**Target Respondents:** Hostel Inmates (Students across Hostels A, B, C, D, PG Towers)  
**Consent & Anonymization:** Voluntarily collected, strictly anonymized (no student names, roll numbers, or personal phone numbers are retained).

---

### Form Sections and Questions

#### Section 1: Research Participant Consent
- **Text:** "We are collecting anonymized maintenance complaint descriptions to train Natural Language Processing (NLP) models for automated grievance triage and department dispatch. Your data will be strictly anonymized."
- **Consent Question (Mandatory):**  
  *Do you consent to your anonymized complaint description being used for research and model training?*  
  - [x] Yes, I consent  
  - [ ] No

#### Section 2: Hostel Accommodation Details (Categorical Metadata)
1. **Hostel Block:** (Dropdown)  
   - Block A (Boys Senior)  
   - Block B (Boys Junior)  
   - Block C (Girls Wing 1)  
   - Block D (Girls Wing 2)  
   - Block E (PG / Research Scholar Quarters)  
2. **Floor / General Zone:** (Dropdown)  
   - Ground Floor Common Areas  
   - Floors 1 - 2  
   - Floors 3 - 5  
   - Dining / Mess Hall  
   - Common Study Hall / Library  

#### Section 3: Complaint Narrative (Core NLP Input)
3. **Complaint Title / Brief Subject:** (Short text - e.g., "Bathroom tap leaking continuously")
4. **Detailed Description of the Issue:** (Paragraph - e.g., "The main water pipe underneath sink basin 3 on the 2nd floor has been gushing water since 6 AM. The floor is getting flooded and water is entering room 204.")
5. **How long has this issue persisted?** (Multiple choice)  
   - Just occurred (< 2 hours)  
   - Today (2 to 12 hours)  
   - 1 to 3 days  
   - More than 3 days  

#### Section 4: Ground Truth Self-Assessment (For Inter-Annotator Agreement)
6. **Primary Issue Domain (Student perceived category):** (Multiple choice)  
   - Water Supply  
   - Electricity  
   - Wi-Fi / Internet  
   - Cleaning and Hygiene  
   - Plumbing  
   - Furniture Maintenance  
   - Bathroom Maintenance  
   - Other  
7. **Perceived Severity / Urgency (Student perceived priority):**  
   - Low (Cosmetic, minor convenience, no immediate impact)  
   - Medium (Disturbing daily routine, single room affected)  
   - High (Major safety risk, water/power outage, multi-room impact, hazardous)  
8. **Is this an immediate safety hazard?** (Yes / No)  
   *(e.g., exposed sparking wire, smoke, ceiling plaster falling, severe flooding)*

---

### Export & Cleaning Pipeline
1. Download responses as `.csv`.
2. Run automated PII scrubbing (regex filters for phone numbers, student ID patterns `[0-9]{2}[A-Z]{3}[0-9]{4}`, and specific room numbers).
3. Two independent domain annotators (Warden / Head Student Representative) review category and priority labels using `data_annotation_guidelines.md`.
4. Validate inter-annotator agreement (Cohen's Kappa $\kappa \ge 0.85$).
5. Split into stratified 80% train and 20% test partitions.
