# HostelFix AI - Annotation and Labeling Guidelines

## 1. Complaint Categories Taxonomy (8 Classes)

| Category Code | Display Name | Scope Definition | Typical Keywords & Triggers | Default Department |
| :--- | :--- | :--- | :--- | :--- |
| `water_supply` | Water Supply | Complete lack of running water, dry overhead tanks, low pressure, dirty/muddy water, hot water geyser issues | no water, overhead tank empty, dry tap, muddy water, brown water, water cut, geyser not heating | Water Maintenance |
| `electricity` | Electricity | Power cuts, socket burnouts, flickering lights, ceiling fan regulator broken, MCB trips, tube light replacement | power cut, switchboard sparking, tube light fused, fan making noise, socket loose, MCB tripping, dark corridor | Electrical Maintenance |
| `wifi_internet` | Wi-Fi / Internet | No Wi-Fi signal, authentication portal loop, packet loss, DNS failure, router dead, slow bandwidth during exams | no internet, wifi disconnected, portal login error, slow ping, router flashing red, lan cable damaged | IT Support |
| `cleaning_hygiene` | Cleaning and Hygiene | Dusty corridors, unemptied dustbins, foul stench, pest/cockroach infestation, garbage accumulation in mess/yard | corridor not swept, garbage overflowing, dirty stairs, bad smell, trash can full, stray dog/cat issue | Housekeeping |
| `plumbing` | Plumbing | Leaking pipes, damaged valves, blocked flush, drain water backup, broken bibcock, faucet dripping | leaking pipe, drain choked, gushing water, tap broken, flush valve jammed, sink clogged | Plumbing Department |
| `furniture` | Furniture Maintenance | Broken cot/bed plank, study table drawer jammed, cupboard door hinge broken, chair wheel missing | bed frame cracked, table drawer stuck, cupboard lock broken, chair broken, wardrobe hinge | General Maintenance |
| `bathroom` | Bathroom Maintenance | Shower head missing, toilet door latch broken, exhaust fan broken, stained commode, missing mirror | toilet door latch, broken shower, exhaust fan jammed, western toilet seat loose, mirror cracked | Plumbing / Housekeeping |
| `other` | Other | Noise disturbance, window pane broken, pest control, laundry machine token/drum issues | window glass cracked, pigeon net torn, washing machine error, laundry room lock, general noise | Administrator Review |

---

## 2. Priority Classification Rubric (3 Classes)

Priority must **not** be mapped 1:1 from category. A plumbing issue can be Low (mildly dripping faucet with a bucket underneath) or High (burst pipe flooding the electrical riser room).

### **High Priority (Urgent - SLA < 2 hours)**
- **Safety Hazards:** Exposed live copper wiring, electrical short circuits, sparks, smoke odor, structural cracks/falling plaster.
- **Critical Utilities Down:** Entire wing or block without water supply or electricity.
- **Flooding & Inundation:** Active pressurized pipe burst causing water to enter student living quarters.
- **Sanitary Emergencies:** Severe sewage backflow, unusable common restrooms during peak morning hours.

### **Medium Priority (Standard - SLA < 24 hours)**
- **Moderate Disruption:** Single room ceiling fan broken in summer, study light fused before examination week.
- **Network Outage:** Hostel wing Wi-Fi access point down impacting online classes or assignment submissions.
- **Functional Blockage:** Single room washbasin draining slowly, toilet flush lever requiring manual pull.
- **Door/Window Security:** Main room lock stiff or difficult to turn, window latch loose.

### **Low Priority (Routine - SLA < 72 hours)**
- **Cosmetic / Minor Convenience:** Minor squeaky door hinge, study table drawer slight misalignment.
- **Mild Dripping:** Slow faucet drip (few drops per minute) contained within basin.
- **Aesthetic:** Paint chipping on balcony railing, mirror slight corner desilvering.
- **Periodic Cleaning:** Request for curtain dry-cleaning or scheduled balcony sweeping.

---

## 3. Configurable Emergency Safety Override Rules
The system includes a pre-classification heuristic engine that flags complaints matching dangerous emergency patterns:
1. Regex `r"(spark|fire|smoke|shock|burning smell|exposed wire|short circuit)"` -> Forces Priority = HIGH + Safety Alert Flag.
2. Regex `r"(flooding|burst pipe|water entering room|overflowing sewage)"` -> Forces Priority = HIGH + Emergency Dispatch Flag.
3. Regex `r"(ceiling fall|plaster fall|crack in wall|balcony railing loose)"` -> Forces Priority = HIGH + Structural Safety Alert.
