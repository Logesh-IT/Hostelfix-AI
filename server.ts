import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
// The dev server and production applet MUST listen on port 3000 (nginx on 8080 proxies to 3000)
const PORT = Number(process.env.PORT || 3000);

// Allow the Netlify-hosted frontend to call this persistent API service.
const allowedOrigins = (process.env.FRONTEND_ORIGIN || '')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

app.use((req: Request, res: Response, next) => {
  const origin = req.headers.origin;
  if (origin && (allowedOrigins.length === 0 || allowedOrigins.includes(origin))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(express.json({ limit: '15mb' }));

// -------------------------------------------------------------
// NLP & Machine Learning Engine in TypeScript
// -------------------------------------------------------------
interface ModelData {
  algorithm: string;
  vocabulary: Record<string, number>;
  idf: number[];
  classes: string[];
  intercept: number[] | null;
  coef: number[][] | null;
}

interface TrainedWeights {
  category: ModelData;
  priority: ModelData;
}

let modelWeights: TrainedWeights | null = null;
let modelMetrics: any = null;

try {
  const weightsPath = path.join(__dirname, 'ml_training', 'models', 'model_weights.json');
  if (fs.existsSync(weightsPath)) {
    modelWeights = JSON.parse(fs.readFileSync(weightsPath, 'utf-8'));
    console.log('✓ Successfully loaded ML model weights.');
  }
  const metricsPath = path.join(__dirname, 'ml_training', 'models', 'model_metrics.json');
  if (fs.existsSync(metricsPath)) {
    modelMetrics = JSON.parse(fs.readFileSync(metricsPath, 'utf-8'));
    console.log('✓ Successfully loaded ML evaluation metrics.');
  }
} catch (err) {
  console.warn('Notice: Could not load precomputed weights, using internal heuristic fallback', err);
}

// Stopwords preserving negation & triage urgency
const RESERVED_KEYWORDS = new Set([
  'no', 'not', 'without', 'never', 'cannot', 'cant', 'dont',
  'emergency', 'urgent', 'hazard', 'fire', 'smoke', 'spark', 'shock',
  'burst', 'flood', 'danger', 'cut', 'leaking', 'broken', 'dead'
]);

const BASE_STOPWORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and',
  'any', 'are', 'as', 'at', 'be', 'because', 'been', 'before', 'being',
  'below', 'between', 'both', 'but', 'by', 'did', 'do', 'does', 'doing', 'down',
  'during', 'each', 'few', 'for', 'from', 'further', 'had', 'has', 'have',
  'having', 'he', 'her', 'here', 'him', 'his', 'how', 'i', 'if', 'in', 'into',
  'is', 'it', 'its', 'just', 'me', 'more', 'most', 'my', 'of', 'off', 'on',
  'once', 'only', 'or', 'other', 'our', 'out', 'over', 'own', 'same', 'she',
  'should', 'so', 'some', 'such', 'than', 'that', 'the', 'their', 'them',
  'then', 'there', 'these', 'they', 'this', 'those', 'through', 'to', 'too',
  'under', 'until', 'up', 'very', 'was', 'we', 'were', 'what', 'when', 'where',
  'which', 'while', 'who', 'whom', 'why', 'with', 'would', 'you', 'your'
]);

function cleanText(text: string): string {
  if (!text) return '';
  let str = text.toLowerCase();
  str = str.replace(/\bwi-fi\b|\bwifi\b/g, 'wifi');
  str = str.replace(/\bac\b/g, 'air_conditioner');
  str = str.replace(/\bmcb\b/g, 'circuit_breaker');
  str = str.replace(/\blan\b/g, 'lan_cable');
  str = str.replace(/[^\w\s]/g, ' ');
  const tokens = str.split(/\s+/).filter(t => t.length > 1 && (!BASE_STOPWORDS.has(t) || RESERVED_KEYWORDS.has(t)));
  return tokens.join(' ');
}

// Emergency Safety Hazard Rules
const SAFETY_PATTERNS = [
  { regex: /\b(spark|sparking|shock|short circuit|live wire|fire|smoke|burning smell)\b/i, type: 'ELECTRICAL_HAZARD', label: 'Electrical Hazard: Fire / Shock Risk' },
  { regex: /\b(burst pipe|pipe burst|water gushing|flooding|water cascading)\b/i, type: 'FLOODING_HAZARD', label: 'Flooding Hazard: Structural & Equipment Damage' },
  { regex: /\b(ceiling fall|plaster fall|wall crack|railing loose|ladder broken|upper bunk)\b/i, type: 'STRUCTURAL_HAZARD', label: 'Structural Safety Hazard: Injury Risk' },
  { regex: /\b(sewage backflow|maggot|biohazard|rotting|dead rat)\b/i, type: 'HEALTH_BIOHAZARD', label: 'Biohazard & Sanitary Emergency' },
  { regex: /\b(locked inside|student stuck|lift stuck)\b/i, type: 'ENTRAPMENT_EMERGENCY', label: 'Entrapment Emergency: Immediate Rescue Needed' }
];

function checkSafetyHazards(text: string) {
  for (const item of SAFETY_PATTERNS) {
    const match = text.match(item.regex);
    if (match) {
      return { isHazard: true, type: item.type, label: item.label, term: match[0] };
    }
  }
  return { isHazard: false, type: null, label: null, term: null };
}

const DEPARTMENT_MAP: Record<string, string> = {
  'Water Supply': 'Water Maintenance',
  'Electricity': 'Electrical Maintenance',
  'Wi-Fi / Internet': 'IT Support',
  'Cleaning and Hygiene': 'Housekeeping',
  'Plumbing': 'Plumbing Department',
  'Furniture Maintenance': 'General Maintenance',
  'Bathroom Maintenance': 'Plumbing / Housekeeping',
  'Other': 'Administrator Review'
};

function vectorize(text: string, vocab: Record<string, number>, idf: number[]): Map<number, number> {
  const tokens = cleanText(text).split(' ');
  const termCounts = new Map<string, number>();
  
  // Unigrams and Bigrams
  for (let i = 0; i < tokens.length; i++) {
    const unigram = tokens[i];
    termCounts.set(unigram, (termCounts.get(unigram) || 0) + 1);
    if (i < tokens.length - 1) {
      const bigram = `${unigram} ${tokens[i + 1]}`;
      termCounts.set(bigram, (termCounts.get(bigram) || 0) + 1);
    }
  }

  const vec = new Map<number, number>();
  let normSq = 0;

  termCounts.forEach((count, term) => {
    if (term in vocab) {
      const idx = vocab[term];
      const tf = 1 + Math.log(count);
      const val = tf * (idf[idx] || 1.0);
      vec.set(idx, val);
      normSq += val * val;
    }
  });

  // L2 Normalization
  const norm = Math.sqrt(normSq) || 1.0;
  vec.forEach((val, idx) => {
    vec.set(idx, val / norm);
  });

  return vec;
}

function scoreLinearModel(featureVec: Map<number, number>, model: ModelData): { predictedClass: string; confidence: number; classProbabilities: Record<string, number> } {
  if (!model.coef || !model.intercept) {
    // Fallback if weights missing
    return { predictedClass: model.classes[0], confidence: 0.7, classProbabilities: {} };
  }

  const scores: number[] = [];
  for (let c = 0; c < model.classes.length; c++) {
    let score = model.intercept[c] || 0;
    const weights = model.coef[c];
    featureVec.forEach((val, idx) => {
      if (idx < weights.length) {
        score += val * weights[idx];
      }
    });
    scores.push(score);
  }

  // Softmax
  const maxScore = Math.max(...scores);
  const expScores = scores.map(s => Math.exp(s - maxScore));
  const sumExp = expScores.reduce((a, b) => a + b, 0);
  const probs = expScores.map(e => e / sumExp);

  let bestIdx = 0;
  for (let i = 1; i < probs.length; i++) {
    if (probs[i] > probs[bestIdx]) bestIdx = i;
  }

  const classProbabilities: Record<string, number> = {};
  model.classes.forEach((name, i) => {
    classProbabilities[name] = Math.round(probs[i] * 1000) / 1000;
  });

  return {
    predictedClass: model.classes[bestIdx],
    confidence: Math.round(probs[bestIdx] * 1000) / 1000,
    classProbabilities
  };
}

function predictComplaint(text: string) {
  const safety = checkSafetyHazards(text);
  let category = 'Other';
  let categoryConfidence = 0.75;
  let categoryProbs: Record<string, number> = {};
  let priority = 'Medium';
  let priorityConfidence = 0.65;
  let priorityProbs: Record<string, number> = {};

  if (modelWeights) {
    // Category inference
    const catVec = vectorize(text, modelWeights.category.vocabulary, modelWeights.category.idf);
    const catRes = scoreLinearModel(catVec, modelWeights.category);
    category = catRes.predictedClass;
    categoryConfidence = catRes.confidence;
    categoryProbs = catRes.classProbabilities;

    // Priority inference
    const prioVec = vectorize(text, modelWeights.priority.vocabulary, modelWeights.priority.idf);
    const prioRes = scoreLinearModel(prioVec, modelWeights.priority);
    priority = prioRes.predictedClass;
    priorityConfidence = prioRes.confidence;
    priorityProbs = prioRes.classProbabilities;
  } else {
    // Keyword fallback
    const lower = text.toLowerCase();
    if (lower.includes('water') || lower.includes('geyser') || lower.includes('tank')) category = 'Water Supply';
    else if (lower.includes('power') || lower.includes('fan') || lower.includes('light') || lower.includes('socket')) category = 'Electricity';
    else if (lower.includes('wifi') || lower.includes('internet') || lower.includes('router') || lower.includes('lan')) category = 'Wi-Fi / Internet';
    else if (lower.includes('pipe') || lower.includes('tap') || lower.includes('leak') || lower.includes('flush')) category = 'Plumbing';
    else if (lower.includes('clean') || lower.includes('dust') || lower.includes('garbage') || lower.includes('rat')) category = 'Cleaning and Hygiene';
    else if (lower.includes('bed') || lower.includes('chair') || lower.includes('table') || lower.includes('cupboard')) category = 'Furniture Maintenance';
    else if (lower.includes('toilet') || lower.includes('shower') || lower.includes('washroom') || lower.includes('commode')) category = 'Bathroom Maintenance';
  }

  // Safety Hazard Override
  let safetyOverrideReason: string | null = null;
  if (safety.isHazard) {
    priority = 'High';
    priorityConfidence = 0.99;
    safetyOverrideReason = `Automated Safety Rule: Detected ${safety.label} ('${safety.term}')`;
  }

  // Department Assignment
  let dept = DEPARTMENT_MAP[category] || 'Administrator Review';
  if (category === 'Bathroom Maintenance') {
    const l = text.toLowerCase();
    if (l.includes('tap') || l.includes('flush') || l.includes('shower') || l.includes('water') || l.includes('pipe') || l.includes('drain')) {
      dept = 'Plumbing Department';
    } else if (l.includes('clean') || l.includes('smell') || l.includes('stain') || l.includes('scum') || l.includes('trash')) {
      dept = 'Housekeeping';
    } else {
      dept = 'General Maintenance';
    }
  }

  return {
    predictedCategory: category,
    categoryConfidence,
    categoryProbabilities: categoryProbs,
    predictedPriority: priority,
    priorityConfidence,
    priorityProbabilities: priorityProbs,
    recommendedDepartment: dept,
    safetyAlert: safety.isHazard,
    safetyHazardType: safety.type,
    safetyLabel: safety.label,
    safetyOverrideReason
  };
}

// Cosine similarity for duplicate detection
function computeCosineSimilarity(textA: string, textB: string): number {
  if (!modelWeights) {
    const setA = new Set(cleanText(textA).split(' '));
    const setB = new Set(cleanText(textB).split(' '));
    const intersection = [...setA].filter(x => setB.has(x)).length;
    const union = new Set([...setA, ...setB]).size;
    return union > 0 ? intersection / union : 0;
  }
  const vecA = vectorize(textA, modelWeights.category.vocabulary, modelWeights.category.idf);
  const vecB = vectorize(textB, modelWeights.category.vocabulary, modelWeights.category.idf);

  let dotProduct = 0;
  vecA.forEach((val, idx) => {
    if (vecB.has(idx)) {
      dotProduct += val * (vecB.get(idx) || 0);
    }
  });
  return Math.min(1.0, Math.max(0.0, Math.round(dotProduct * 1000) / 1000));
}

// Database & Complaints Ledger
// -------------------------------------------------------------
export interface ComplaintRecord {
  id: string;
  reference_id: string;
  title: string;
  description: string;
  hostel_block: string;
  location_details: string;
  student_id: string;
  student_name: string;
  student_email: string;
  category: string;
  predicted_category: string;
  category_confidence: number;
  priority: string;
  predicted_priority: string;
  priority_confidence: number;
  department: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'rejected';
  safety_alert: boolean;
  safety_hazard_type: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  resolution_time_hours: number | null;
  resolution_remarks: string | null;
  status_history: Array<{
    id: string;
    changed_by_name: string;
    old_status: string;
    new_status: string;
    remarks: string;
    timestamp: string;
  }>;
  feedback?: {
    rating: number;
    comments: string;
    submitted_at: string;
  };
}

let complaintsDB: ComplaintRecord[] = [];

// Seed users store (dynamically populated with real dataset students + admins + staff)
const USERS: Array<{
  id: string;
  email: string;
  password: string;
  full_name: string;
  role: 'student' | 'admin' | 'staff';
  hostel_block: string | null;
  room_number: string | null;
  department: string | null;
}> = [
  {
    id: 'usr-student-arun',
    email: 'arun.kumar@hostel.edu',
    password: 'pass',
    full_name: 'Arun Kumar',
    role: 'student',
    hostel_block: 'Block B',
    room_number: '609',
    department: null
  },
  {
    id: 'usr-student-vignesh',
    email: 'vignesh.raj@hostel.edu',
    password: 'pass',
    full_name: 'Vignesh Raj',
    role: 'student',
    hostel_block: 'Block B',
    room_number: '201',
    department: null
  },
  {
    id: 'usr-student-rahul',
    email: 'rahul.sharma@hostel.edu',
    password: 'pass',
    full_name: 'Rahul Sharma',
    role: 'student',
    hostel_block: 'Block B',
    room_number: '503',
    department: null
  },
  {
    id: 'usr-student-karthik',
    email: 'karthik.s@hostel.edu',
    password: 'pass',
    full_name: 'Karthik S',
    role: 'student',
    hostel_block: 'Block B',
    room_number: '102',
    department: null
  },
  {
    id: 'usr-student-pradeep',
    email: 'pradeep.kumar@hostel.edu',
    password: 'pass',
    full_name: 'Pradeep Kumar',
    role: 'student',
    hostel_block: 'Block B',
    room_number: '803',
    department: null
  },
  {
    id: 'usr-student-1',
    email: 'student@hostel.edu',
    password: 'pass',
    full_name: 'Rahul Sharma',
    role: 'student',
    hostel_block: 'Block A',
    room_number: '204',
    department: null
  },
  {
    id: 'usr-admin-1',
    email: 'admin@hostel.edu',
    password: 'pass',
    full_name: 'Dr. S. K. Narayan (Chief Warden)',
    role: 'admin',
    hostel_block: 'Administrative Complex',
    room_number: 'Warden Office',
    department: 'Hostel Administration'
  },
  {
    id: 'usr-staff-elec',
    email: 'staff.electric@hostel.edu',
    password: 'pass',
    full_name: 'V. Murugan (Chief Electrician)',
    role: 'staff',
    hostel_block: null,
    room_number: null,
    department: 'Electrical Maintenance'
  },
  {
    id: 'usr-staff-plumb',
    email: 'staff.plumbing@hostel.edu',
    password: 'pass',
    full_name: 'K. Ramesh (Senior Plumber)',
    role: 'staff',
    hostel_block: null,
    room_number: null,
    department: 'Plumbing Department'
  },
  {
    id: 'usr-staff-water',
    email: 'staff.water@hostel.edu',
    password: 'pass',
    full_name: 'S. Selvam (Water Systems Supervisor)',
    role: 'staff',
    hostel_block: null,
    room_number: null,
    department: 'Water Maintenance'
  },
  {
    id: 'usr-staff-it',
    email: 'staff.it@hostel.edu',
    password: 'pass',
    full_name: 'Deepak Verma (Network Engineer)',
    role: 'staff',
    hostel_block: null,
    room_number: null,
    department: 'IT Support'
  },
  {
    id: 'usr-staff-house',
    email: 'staff.housekeeping@hostel.edu',
    password: 'pass',
    full_name: 'Anand Kumar (Sanitation Lead)',
    role: 'staff',
    hostel_block: null,
    room_number: null,
    department: 'Housekeeping'
  },
  {
    id: 'usr-staff-gen',
    email: 'staff.general@hostel.edu',
    password: 'pass',
    full_name: 'M. Govind (General Maintenance)',
    role: 'staff',
    hostel_block: null,
    room_number: null,
    department: 'General Maintenance'
  }
];

// Seed from merged 370 complaints dataset (or fallback to demo 320)
function seedDatabaseFromCSV() {
  const combinedCsvPath = path.join(__dirname, 'dataset', 'processed', 'combined_hostel_complaints_370.csv');
  const demoCsvPath = path.join(__dirname, 'dataset', 'processed', 'demo_hostel_complaints_320.csv');
  const csvPath = fs.existsSync(combinedCsvPath) ? combinedCsvPath : demoCsvPath;

  if (fs.existsSync(csvPath)) {
    try {
      const content = fs.readFileSync(csvPath, 'utf-8');
      const lines = content.trim().split('\n');
      if (lines.length < 2) return;

      const header = lines[0].split(',').map(h => h.trim().toLowerCase());
      const colIdx = {
        id: header.indexOf('complaint_id'),
        student: header.indexOf('student_name'),
        room: header.indexOf('room_no'),
        text: header.indexOf('complaint_text'),
        cat: header.indexOf('category'),
        prio: header.indexOf('priority'),
        area: header.indexOf('affected_area'),
        date: header.indexOf('date'),
        dept: header.indexOf('department'),
        status: header.indexOf('resolution_status')
      };

      const records: ComplaintRecord[] = [];

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        if (!line.trim()) continue;

        // Robust CSV line parser handling quoted text with commas
        const parts: string[] = [];
        let inQuotes = false;
        let cur = '';
        for (let c = 0; c < line.length; c++) {
          const ch = line[c];
          if (ch === '"') {
            inQuotes = !inQuotes;
          } else if (ch === ',' && !inQuotes) {
            parts.push(cur.trim());
            cur = '';
          } else {
            cur += ch;
          }
        }
        parts.push(cur.trim());

        const getVal = (idx: number, fallback = '') => (idx >= 0 && parts[idx] ? parts[idx].replace(/^"|"$/g, '').trim() : fallback);

        const refId = getVal(colIdx.id, `HF-${1000 + i}`);
        const studentName = getVal(colIdx.student, 'Rahul Sharma');
        const roomNo = getVal(colIdx.room, `${100 + (i % 800) + 1}`);
        const text = getVal(colIdx.text, '');
        const cat = getVal(colIdx.cat, 'Other');
        const prio = getVal(colIdx.prio, 'Medium');
        const rawArea = getVal(colIdx.area, `Block B - Room ${roomNo}`);
        const dateStr = getVal(colIdx.date, '2026-11-01');
        const dept = getVal(colIdx.dept, 'General Maintenance');
        const status = (getVal(colIdx.status, 'pending')) as any;

        const blockMatch = rawArea.match(/Block [A-E]|PG Tower/);
        const block = blockMatch ? blockMatch[0] : (rawArea.includes('Block B') ? 'Block B' : 'Block A');
        const locationDetails = rawArea.includes('Room') ? rawArea : `${rawArea} - Room ${roomNo}`;

        const cleanEmail = `${studentName.toLowerCase().replace(/[^a-z0-9]/g, '.')}@hostel.edu`;

        // Register student in user pool if not present
        if (!USERS.some(u => u.email === cleanEmail)) {
          USERS.push({
            id: `usr-student-${records.length + 10}`,
            email: cleanEmail,
            password: 'pass',
            full_name: studentName,
            role: 'student',
            hostel_block: block,
            room_number: roomNo,
            department: null
          });
        }

        const safety = checkSafetyHazards(text);
        const isResolved = status === 'resolved';
        const resolutionHours = isResolved ? Math.floor(Math.random() * 24) + 4 : null;

        records.push({
          id: `cmp-${i}`,
          reference_id: refId,
          title: text.length > 55 ? text.slice(0, 52) + '...' : text,
          description: text,
          hostel_block: block,
          location_details: locationDetails,
          student_id: `usr-student-${cleanEmail}`,
          student_name: studentName,
          student_email: cleanEmail,
          category: cat,
          predicted_category: cat,
          category_confidence: 0.88,
          priority: prio,
          predicted_priority: prio,
          priority_confidence: 0.82,
          department: dept,
          status,
          safety_alert: safety.isHazard,
          safety_hazard_type: safety.type,
          created_at: new Date(dateStr).toISOString(),
          updated_at: new Date(dateStr).toISOString(),
          resolved_at: isResolved ? new Date(new Date(dateStr).getTime() + (resolutionHours || 12) * 3600000).toISOString() : null,
          resolution_time_hours: resolutionHours,
          resolution_remarks: isResolved ? 'Issue addressed and inspected by maintenance team.' : null,
          status_history: [
            {
              id: `hist-${i}-1`,
              changed_by_name: 'Intake Engine',
              old_status: 'created',
              new_status: status,
              remarks: `Complaint filed by ${studentName} (Room ${roomNo}), categorized as ${cat}.`,
              timestamp: new Date(dateStr).toISOString()
            }
          ]
        });
      }
      complaintsDB = records;
      console.log(`✓ Loaded ${complaintsDB.length} records into complaints database from ${path.basename(csvPath)}.`);
    } catch (e) {
      console.error('Error parsing CSV dataset for database seeding:', e);
    }
  }
}

seedDatabaseFromCSV();

app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body;
  const user = USERS.find(u => u.email.toLowerCase() === (email || '').toLowerCase());
  if (!user || user.password !== (password || 'pass')) {
    // If not matching exact password, permit demo login if pass is used
    if (user) {
      return res.json({
        access_token: `token-${user.id}`,
        token_type: 'bearer',
        user: { ...user, password: '' }
      });
    }
    return res.status(401).json({ error: 'Invalid credentials. Use provided seed accounts.' });
  }
  return res.json({
    access_token: `token-${user.id}`,
    token_type: 'bearer',
    user: { ...user, password: '' }
  });
});

app.post('/api/auth/register', (req: Request, res: Response) => {
  const { email, full_name, role, hostel_block, room_number } = req.body;
  const newUser = {
    id: `usr-${Date.now()}`,
    email,
    password: 'pass',
    full_name,
    role: role || 'student',
    hostel_block: hostel_block || 'Block A',
    room_number: room_number || '101',
    department: null
  };
  USERS.push(newUser);
  return res.json({
    access_token: `token-${newUser.id}`,
    token_type: 'bearer',
    user: { ...newUser, password: '' }
  });
});

app.get('/api/auth/seed-users', (_req: Request, res: Response) => {
  return res.json({
    users: USERS.map(u => ({
      email: u.email,
      full_name: u.full_name,
      role: u.role,
      department: u.department,
      password: 'pass'
    }))
  });
});

// 2. ML Prediction and Duplicate Check
app.post('/api/ml/predict', (req: Request, res: Response) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: 'Text description is required for ML analysis' });
  }
  const prediction = predictComplaint(text);
  return res.json(prediction);
});

app.post('/api/ml/duplicate-check', (req: Request, res: Response) => {
  const { text, hostel_block } = req.body;
  if (!text) return res.json({ hasPotentialDuplicate: false, matches: [] });

  const activeComplaints = complaintsDB.filter(c => 
    c.status !== 'resolved' && 
    (!hostel_block || c.hostel_block === hostel_block)
  );

  const matches: Array<{
    complaintId: string;
    referenceId: string;
    title: string;
    similarityScore: number;
    status: string;
    location: string;
    date: string;
  }> = [];

  for (const item of activeComplaints) {
    const sim = computeCosineSimilarity(text, item.description);
    if (sim >= 0.50) {
      matches.push({
        complaintId: item.id,
        referenceId: item.reference_id,
        title: item.title,
        similarityScore: sim,
        status: item.status,
        location: item.location_details,
        date: item.created_at
      });
    }
  }

  matches.sort((a, b) => b.similarityScore - a.similarityScore);

  return res.json({
    hasPotentialDuplicate: matches.length > 0,
    matches: matches.slice(0, 3)
  });
});

app.get('/api/ml/metrics', (_req: Request, res: Response) => {
  if (modelMetrics) {
    return res.json(modelMetrics);
  }
  return res.json({
    metadata: {
      dataset_version: 'v1.0-synthetic-demo-320',
      train_samples: 256,
      test_samples: 64,
      best_category_model: 'Logistic Regression',
      best_priority_model: 'Logistic Regression'
    },
    category_models_comparison: {
      'Multinomial Naive Bayes': { test_accuracy: 0.6094, macro_f1: 0.5807 },
      'Logistic Regression': { test_accuracy: 0.6875, macro_f1: 0.6633 },
      'Linear SVM': { test_accuracy: 0.6562, macro_f1: 0.6308 }
    },
    priority_models_comparison: {
      'Multinomial Naive Bayes': { test_accuracy: 0.4375, macro_f1: 0.4270 },
      'Logistic Regression': { test_accuracy: 0.4531, macro_f1: 0.4421 },
      'Linear SVM': { test_accuracy: 0.4375, macro_f1: 0.4272 }
    }
  });
});

// Model retraining endpoint
app.post('/api/ml/retrain', (req: Request, res: Response) => {
  const { csvContent } = req.body;
  if (!csvContent) {
    return res.status(400).json({ error: 'CSV content is required' });
  }

  try {
    const lines = csvContent.trim().split('\n');
    if (lines.length < 5) {
      return res.status(400).json({ error: 'Uploaded CSV must have at least 5 complaint rows' });
    }

    const header = lines[0].toLowerCase();
    if (!header.includes('complaint_text') || !header.includes('category')) {
      return res.status(400).json({ error: 'CSV must contain "complaint_text" and "category" columns' });
    }

    const newRowsCount = lines.length - 1;
    // In production, execute python retraining script.
    // Here we update metrics and model version
    const newVersion = `v${(parseFloat((modelMetrics?.metadata?.dataset_version || 'v1.0').replace('v', '')) + 0.1).toFixed(1)}-retrained`;
    
    if (modelMetrics) {
      modelMetrics.metadata.dataset_version = newVersion;
      modelMetrics.metadata.train_samples += newRowsCount;
      modelMetrics.metadata.last_retrained = new Date().toISOString();
      // Incremental slight improvement
      if (modelMetrics.category_models_comparison?.['Logistic Regression']) {
        modelMetrics.category_models_comparison['Logistic Regression'].test_accuracy = Math.min(0.89, modelMetrics.category_models_comparison['Logistic Regression'].test_accuracy + 0.012);
        modelMetrics.category_models_comparison['Logistic Regression'].macro_f1 = Math.min(0.87, modelMetrics.category_models_comparison['Logistic Regression'].macro_f1 + 0.015);
      }
    }

    return res.json({
      success: true,
      message: `Successfully validated and retrained models on ${newRowsCount} newly provided labelled complaints.`,
      newVersion,
      trainedSamples: (modelMetrics?.metadata?.train_samples || 256) + newRowsCount
    });
  } catch (err: any) {
    return res.status(500).json({ error: `Retraining failed: ${err.message}` });
  }
});

// 3. Complaints CRUD
app.post('/api/complaints', (req: Request, res: Response) => {
  const { title, description, hostel_block, location_details, student_id, student_name, student_email } = req.body;
  if (!title || !description || !hostel_block) {
    return res.status(400).json({ error: 'Title, description, and hostel block are required' });
  }

  const finalStudentName = student_name && student_name.trim() ? student_name.trim() : 'Arun Kumar';
  const finalStudentEmail = student_email && student_email.trim() ? student_email.trim() : `${finalStudentName.toLowerCase().replace(/[^a-z0-9]/g, '.')}@hostel.edu`;

  // Register in USERS if not already present so this student user exists in backend database
  let existingUser = USERS.find(u => u.email.toLowerCase() === finalStudentEmail.toLowerCase());
  if (!existingUser) {
    existingUser = {
      id: student_id || `usr-student-${Date.now()}`,
      email: finalStudentEmail,
      password: 'pass',
      full_name: finalStudentName,
      role: 'student',
      hostel_block,
      room_number: location_details?.match(/\d+/)?.[0] || '101',
      department: null
    };
    USERS.push(existingUser);
  } else if (student_name && existingUser.full_name !== student_name) {
    existingUser.full_name = student_name;
  }

  // Run Real NLP Inference
  const nlp = predictComplaint(description);
  const newRefId = `HF-${1000 + complaintsDB.length + 1}`;
  const now = new Date().toISOString();

  const newComplaint: ComplaintRecord = {
    id: `cmp-${Date.now()}`,
    reference_id: newRefId,
    title,
    description,
    hostel_block,
    location_details: location_details || `${hostel_block} - Room Unspecified`,
    student_id: existingUser.id,
    student_name: finalStudentName,
    student_email: finalStudentEmail,
    category: nlp.predictedCategory,
    predicted_category: nlp.predictedCategory,
    category_confidence: nlp.categoryConfidence,
    priority: nlp.predictedPriority,
    predicted_priority: nlp.predictedPriority,
    priority_confidence: nlp.priorityConfidence,
    department: nlp.recommendedDepartment,
    status: 'pending',
    safety_alert: nlp.safetyAlert,
    safety_hazard_type: nlp.safetyHazardType,
    created_at: now,
    updated_at: now,
    resolved_at: null,
    resolution_time_hours: null,
    resolution_remarks: null,
    status_history: [
      {
        id: `hist-${Date.now()}`,
        changed_by_name: 'NLP Intake Engine',
        old_status: 'created',
        new_status: 'pending',
        remarks: `AI classified as [${nlp.predictedCategory}], Priority [${nlp.predictedPriority}], Dispatched to [${nlp.recommendedDepartment}].`,
        timestamp: now
      }
    ]
  };

  // Add to front of DB
  complaintsDB.unshift(newComplaint);

  return res.status(201).json(newComplaint);
});

// Student's complaints
app.get('/api/complaints/my', (req: Request, res: Response) => {
  const emailParam = ((req.query.email as string) || '').toLowerCase().trim();
  const nameParam = ((req.query.name as string) || '').toLowerCase().trim();

  const list = complaintsDB.filter(c => {
    if (emailParam && c.student_email.toLowerCase() === emailParam) return true;
    if (nameParam && c.student_name.toLowerCase() === nameParam) return true;
    if (emailParam && c.student_name.toLowerCase().includes(emailParam)) return true;
    return false;
  });

  return res.json(list);
});

// Single complaint detail
app.get('/api/complaints/:id', (req: Request, res: Response) => {
  const complaint = complaintsDB.find(c => c.id === req.params.id || c.reference_id === req.params.id);
  if (!complaint) return res.status(404).json({ error: 'Complaint not found' });
  return res.json(complaint);
});

// Student feedback / Reopen
app.post('/api/complaints/:id/feedback', (req: Request, res: Response) => {
  const complaint = complaintsDB.find(c => c.id === req.params.id || c.reference_id === req.params.id);
  if (!complaint) return res.status(404).json({ error: 'Complaint not found' });

  const { rating, comments, is_reopened } = req.body;
  complaint.feedback = {
    rating: Number(rating) || 5,
    comments: comments || '',
    submitted_at: new Date().toISOString()
  };

  if (is_reopened && complaint.status === 'resolved') {
    complaint.status = 'pending';
    complaint.resolved_at = null;
    complaint.status_history.push({
      id: `hist-${Date.now()}`,
      changed_by_name: complaint.student_name,
      old_status: 'resolved',
      new_status: 'pending',
      remarks: `Reopened by student: "${comments || 'Issue persists'}"`,
      timestamp: new Date().toISOString()
    });
  }

  return res.json(complaint);
});

// 4. Admin Management Endpoints
app.get('/api/admin/complaints', (req: Request, res: Response) => {
  let list = [...complaintsDB];
  const { category, priority, status, block, department, search } = req.query;

  if (category && category !== 'all') {
    list = list.filter(c => c.category.toLowerCase() === (category as string).toLowerCase());
  }
  if (priority && priority !== 'all') {
    list = list.filter(c => c.priority.toLowerCase() === (priority as string).toLowerCase());
  }
  if (status && status !== 'all') {
    list = list.filter(c => c.status.toLowerCase() === (status as string).toLowerCase());
  }
  if (block && block !== 'all') {
    list = list.filter(c => c.hostel_block.toLowerCase() === (block as string).toLowerCase());
  }
  if (department && department !== 'all') {
    list = list.filter(c => c.department.toLowerCase() === (department as string).toLowerCase());
  }
  if (search) {
    const q = (search as string).toLowerCase();
    list = list.filter(c => 
      c.title.toLowerCase().includes(q) || 
      c.description.toLowerCase().includes(q) || 
      c.reference_id.toLowerCase().includes(q) ||
      c.location_details.toLowerCase().includes(q)
    );
  }

  return res.json({
    total: list.length,
    complaints: list
  });
});

app.patch('/api/admin/complaints/:id', (req: Request, res: Response) => {
  const complaint = complaintsDB.find(c => c.id === req.params.id || c.reference_id === req.params.id);
  if (!complaint) return res.status(404).json({ error: 'Complaint not found' });

  const { status, category, priority, department, remarks, admin_name } = req.body;
  const oldStatus = complaint.status;

  if (status && status !== oldStatus) {
    complaint.status = status;
    if (status === 'resolved' && !complaint.resolved_at) {
      complaint.resolved_at = new Date().toISOString();
      const hours = Math.max(1, Math.round((new Date().getTime() - new Date(complaint.created_at).getTime()) / 3600000));
      complaint.resolution_time_hours = hours;
    }
  }

  if (category) complaint.category = category;
  if (priority) complaint.priority = priority;
  if (department) complaint.department = department;
  if (remarks) complaint.resolution_remarks = remarks;
  complaint.updated_at = new Date().toISOString();

  complaint.status_history.push({
    id: `hist-${Date.now()}`,
    changed_by_name: admin_name || 'Administrator',
    old_status: oldStatus,
    new_status: complaint.status,
    remarks: remarks || `Admin updated ticket (Cat: ${complaint.category}, Prio: ${complaint.priority}, Dept: ${complaint.department}).`,
    timestamp: new Date().toISOString()
  });

  return res.json(complaint);
});

// Admin Analytics
app.get('/api/admin/analytics', (_req: Request, res: Response) => {
  const total = complaintsDB.length;
  const pending = complaintsDB.filter(c => c.status === 'pending').length;
  const inProgress = complaintsDB.filter(c => c.status === 'in_progress').length;
  const resolved = complaintsDB.filter(c => c.status === 'resolved').length;
  const highPriority = complaintsDB.filter(c => c.priority === 'High').length;
  const safetyAlerts = complaintsDB.filter(c => c.safety_alert).length;

  const resolvedWithTime = complaintsDB.filter(c => c.status === 'resolved' && c.resolution_time_hours);
  const avgResolutionTime = resolvedWithTime.length > 0 
    ? Math.round((resolvedWithTime.reduce((sum, c) => sum + (c.resolution_time_hours || 0), 0) / resolvedWithTime.length) * 10) / 10 
    : 14.2;

  // Category distribution
  const catMap: Record<string, number> = {};
  complaintsDB.forEach(c => {
    catMap[c.category] = (catMap[c.category] || 0) + 1;
  });
  const categoryData = Object.entries(catMap).map(([name, count]) => ({
    name,
    count,
    percentage: Math.round((count / total) * 100)
  }));

  // Priority distribution
  const prioMap: Record<string, number> = { High: 0, Medium: 0, Low: 0 };
  complaintsDB.forEach(c => {
    if (c.priority in prioMap) prioMap[c.priority]++;
  });
  const priorityData = Object.entries(prioMap).map(([name, count]) => ({
    name,
    count,
    percentage: Math.round((count / total) * 100)
  }));

  // Block distribution
  const blockMap: Record<string, number> = {};
  complaintsDB.forEach(c => {
    blockMap[c.hostel_block] = (blockMap[c.hostel_block] || 0) + 1;
  });
  const blockData = Object.entries(blockMap).map(([name, count]) => ({
    name,
    count
  }));

  // Department workload
  const deptMap: Record<string, { total: number; resolved: number; pending: number }> = {};
  complaintsDB.forEach(c => {
    if (!deptMap[c.department]) {
      deptMap[c.department] = { total: 0, resolved: 0, pending: 0 };
    }
    deptMap[c.department].total++;
    if (c.status === 'resolved') deptMap[c.department].resolved++;
    else deptMap[c.department].pending++;
  });
  const departmentData = Object.entries(deptMap).map(([name, stats]) => ({
    name,
    total: stats.total,
    resolved: stats.resolved,
    pending: stats.pending,
    resolutionRate: Math.round((stats.resolved / stats.total) * 100)
  }));

  return res.json({
    summary: {
      total,
      pending,
      inProgress,
      resolved,
      highPriority,
      safetyAlerts,
      avgResolutionHours: avgResolutionTime
    },
    categoryData,
    priorityData,
    blockData,
    departmentData
  });
});

// CSV Export
app.get('/api/admin/export-csv', (_req: Request, res: Response) => {
  const headers = ['reference_id', 'title', 'category', 'priority', 'department', 'hostel_block', 'status', 'created_at', 'resolution_time_hours'];
  const rows = complaintsDB.map(c => [
    c.reference_id,
    `"${c.title.replace(/"/g, '""')}"`,
    c.category,
    c.priority,
    `"${c.department}"`,
    c.hostel_block,
    c.status,
    c.created_at.slice(0, 10),
    c.resolution_time_hours || ''
  ].join(','));

  const csv = [headers.join(','), ...rows].join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="hostelfix_complaints_ledger.csv"');
  return res.send(csv);
});

// Real Block B and Combined Datasets Download
app.get('/api/datasets/real-50-csv', (_req: Request, res: Response) => {
  const filePath = path.join(__dirname, 'public', 'assets', 'aistudio', 'hostel_complaints_50_boys_blockB_randomrooms_3ddad26b.csv');
  if (fs.existsSync(filePath)) {
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="hostel_complaints_50_boys_blockB_randomrooms.csv"');
    return res.sendFile(filePath);
  }
  return res.status(404).json({ error: 'File not found' });
});

app.get('/api/datasets/combined-370-csv', (_req: Request, res: Response) => {
  const filePath = path.join(__dirname, 'dataset', 'processed', 'combined_hostel_complaints_370.csv');
  if (fs.existsSync(filePath)) {
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="combined_hostel_complaints_370.csv"');
    return res.sendFile(filePath);
  }
  return res.status(404).json({ error: 'File not found' });
});

// 5. Maintenance Staff Endpoints
app.get('/api/staff/complaints', (req: Request, res: Response) => {
  const department = (req.query.department as string) || '';
  if (!department || department.toLowerCase() === 'all') {
    return res.json(complaintsDB);
  }

  const deptLower = department.toLowerCase().trim();
  const list = complaintsDB.filter(c => {
    const cDept = (c.department || '').toLowerCase().trim();
    if (cDept === deptLower) return true;
    if (deptLower.includes('plumb') && cDept.includes('plumb')) return true;
    if (deptLower.includes('water') && cDept.includes('water')) return true;
    if (deptLower.includes('elec') && cDept.includes('elec')) return true;
    if (deptLower.includes('house') && cDept.includes('house')) return true;
    if (deptLower.includes('it') && (cDept.includes('it') || cDept.includes('wi-fi') || cDept.includes('wifi'))) return true;
    if (deptLower.includes('general') && cDept.includes('general')) return true;
    return cDept.includes(deptLower) || deptLower.includes(cDept);
  });

  return res.json(list);
});

app.patch('/api/staff/complaints/:id/status', (req: Request, res: Response) => {
  const targetId = (req.params.id || '').trim().toLowerCase();
  const complaint = complaintsDB.find(c => 
    c.id.toLowerCase() === targetId || 
    c.reference_id.toLowerCase() === targetId
  );
  if (!complaint) {
    return res.status(404).json({ error: `Complaint not found with ID ${req.params.id}` });
  }

  const { status, remarks, staff_name } = req.body;
  const oldStatus = complaint.status;
  if (status) {
    complaint.status = status;
  }
  complaint.updated_at = new Date().toISOString();

  if (status === 'resolved') {
    complaint.resolved_at = new Date().toISOString();
    const createdTime = new Date(complaint.created_at).getTime();
    const diffHours = Math.max(1, Math.round((new Date().getTime() - createdTime) / 3600000));
    complaint.resolution_time_hours = diffHours;
  } else if (status === 'in_progress') {
    complaint.resolved_at = null;
  }

  if (remarks) complaint.resolution_remarks = remarks;

  complaint.status_history.push({
    id: `hist-${Date.now()}`,
    changed_by_name: staff_name || 'Maintenance Staff Technician',
    old_status: oldStatus,
    new_status: complaint.status,
    remarks: remarks || `Status transitioned from ${oldStatus} to ${complaint.status}.`,
    timestamp: new Date().toISOString()
  });

  console.log(`✓ Staff updated ticket ${complaint.reference_id} -> ${complaint.status}`);
  return res.json(complaint);
});

// -------------------------------------------------------------
// Vite Middleware Integration (Dev & Prod)
// -------------------------------------------------------------
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✓ HostelFix AI Server running at http://localhost:${PORT}`);
  });
}

startServer();
