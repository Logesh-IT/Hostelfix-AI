# HostelFix AI Deployment Guide

## 1. Hosting Architecture Options

### Option A: Unified Container / Cloud Run (Default in AI Studio)
- Frontend Vite SPA and Backend Express/Node API are bundled together and served via `server.ts` on port 3000.
- Production build: `npm run build && node server.js`.

### Option B: Decoupled Production Deployment
- **Frontend:** Vercel, Netlify, or AWS S3 + CloudFront (React SPA).
- **Backend:** Render, Railway, Fly.io, or AWS ECS running Python FastAPI with Uvicorn:
  ```bash
  uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --workers 4
  ```
- **Database:** Managed MySQL (PlanetScale, AWS RDS MySQL, Aiven, or Google Cloud SQL).

---

## 2. Environment Variables Configuration

Create a `.env` file from `.env.example`:
```env
# Application
PORT=3000
NODE_ENV=production

# Database (For standalone FastAPI + MySQL)
DATABASE_URL=mysql+pymysql://admin:StrongPassword123!@mysql-host:3306/hostelfix_db

# JWT & Security
SECRET_KEY=generate-a-strong-random-64-character-hex-key
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# Client URLs (For CORS)
FRONTEND_URL=https://hostelfix.youruniversity.edu
BACKEND_URL=https://api.hostelfix.youruniversity.edu
```

---

## 3. Database Migrations (Alembic for MySQL)
1. Initialize migrations:
   ```bash
   alembic init alembic
   ```
2. Generate migration script:
   ```bash
   alembic revision --autogenerate -m "Initial HostelFix Schema"
   ```
3. Apply migrations to MySQL database:
   ```bash
   alembic upgrade head
   ```

---

## 4. Model Training & Artifact Deployment
Before booting the production backend, verify that trained model files exist:
- `ml_training/models/category_model.joblib`
- `ml_training/models/priority_model.joblib`
- `ml_training/models/model_metrics.json`
- `ml_training/models/model_weights.json`

To retrain and refresh models:
```bash
python3 ml_training/evaluate.py
```
