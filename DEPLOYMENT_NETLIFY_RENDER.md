# HostelFix AI deployment (Netlify + Render)

## Important architecture note
Netlify hosts the Vite/React frontend. The Express API in `server.ts` must run as a persistent Node web service (Render is configured in `render.yaml`). Netlify does not run this Express server simply by publishing `dist`.

## 1. Deploy the API on Render
1. Push this complete project folder to a GitHub repository.
2. In Render, create a **Blueprint** and select the repository (it reads `render.yaml`).
3. Set `FRONTEND_ORIGIN` to your exact Netlify site origin, for example `https://your-site-name.netlify.app` (no trailing slash).
4. Deploy. Copy the Render service URL, e.g. `https://hostelfix-ai-api.onrender.com`.

## 2. Deploy the frontend on Netlify
1. Import the same GitHub repository into Netlify.
2. Build command: `npm run build`
3. Publish directory: `dist`
4. In Netlify Site configuration > Environment variables, add:
   - Key: `VITE_API_BASE_URL`
   - Value: your Render service URL, e.g. `https://hostelfix-ai-api.onrender.com`
5. Trigger a fresh deploy after setting the variable.

## 3. Verify
- Open `https://YOUR-RENDER-URL/` and confirm the API responds with the HostelFix AI server status.
- Open the Netlify website and test login, complaints, ML prediction, analytics, and CSV export.
- In browser DevTools > Network, API requests should go to the Render URL, not `/.netlify/functions` or the Netlify domain's `/api` path.

## Data persistence limitation
The existing Express app stores complaint records in an in-memory array and seeds demo rows from CSV at process startup. This is not a durable production database: records submitted by users can be lost when the Render service restarts or redeploys, and multiple service instances will not share records. A real persistent database (for example PostgreSQL) and migration of the API's data-access layer are required before using real hostel complaints. This ZIP does not silently claim the unused SQLAlchemy/FastAPI scaffold is a working connected database.

## Local development
- `npm install`
- `npm run dev`
- Open the local URL printed by the server (normally http://localhost:3000).
- Leave `VITE_API_BASE_URL` unset locally so the frontend uses same-origin `/api` requests.
