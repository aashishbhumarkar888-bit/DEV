# NivaranIQ 181 — CM Helpline MP Grievance Root-Cause Intelligence

## 1. Chosen Vertical
**P1 — Grievance Root-Cause Intelligence & Repeat-Complaint Prevention** for **Madhya Pradesh CM Helpline 181**, targeting the **Public Health Engineering (PHE / Water Supply)** department across **5 pilot districts**: Bhopal, Indore, Gwalior, Jabalpur, and Ujjain.

---

## 2. Approach and Logic
Conventional helpline portals optimize for ticket-level closure counts, which creates **Hollow Closures**—grievances marked "Resolved" on paper that reopen or recur in the same ward within 14 days because the underlying infrastructure failure was never fixed.

NivaranIQ 181 shifts operations from ticket-chasing to **preventive root-cause engineering**:
- **Root-Cause Clusters vs. Ticket NLP**: Groups individual Hindi (Devanagari), Hinglish, and English complaints using bilingual synonym normalization, ward/district proximity, and semantic similarity into actionable **Root-Cause Clusters** (e.g., *Aging Distribution Valve Failure — Ward 12, Bhopal*).
- **Hollow-Closure Detection**: Contrasts raw portal closure rates (~89%) against verified non-repeat resolution rates (~62%) to surface the **Hollow-Closure Gap (~27%)** and rank at-risk wards.
- **Bilingual Pipeline**: Normalizes Devanagari, Hinglish transliteration, and English water-supply terminology (`गंदा पानी`, `ganda paani`, `pipeline leak`, `पंप ट्रिप`, `airlock`, `tanker`) into a unified taxonomy.
- **Zero-PII & Advisory-Only Guardrails**: Every incoming grievance and officer query passes through a deterministic Zero-PII redactor (`[REDACTED_PHONE]`, `[REDACTED_NAME]`, `[REDACTED_ID]`, `[REDACTED_EMAIL]`, `[REDACTED_ADDRESS]`) **before** storage or Gemini synthesis. Automated punitive scoring or adverse actions against citizens or officers are strictly disabled (`0` automated adverse actions).

---

## 3. How the Solution Works

```
+----------------------------+       +-----------------------------------+
|  React 18 + Vite + Tailwind|       |   Express 5 + Zod + Rate Limiter  |
|  - Command Center & MP Map | ----> |   - POST /api/analyze-complaint   |
|  - Hollow-Closure Audit    | HTTP  |   - POST /api/copilot             |
|  - Trend Alerts & Recharts | <---- |   - GET  /api/health              |
|  - Live Zero-PII Inspector | JSON  +-----------------+-----------------+
+----------------------------+                         |
                                                       v
                                          +------------+------------+
                                          |   Zero-PII Gatekeeper   |
                                          |  (redactPII strips PII) |
                                          +------------+------------+
                                                       | (Redacted only)
                                                       v
                                          +------------+------------+
                                          | @google/genai (10s cap) |
                                          | gemini-3.5-flash-lite   |
                                          | + Deterministic Fallback|
                                          +-------------------------+
```

### AI Synthesis & Deterministic Fallback Flow
- All `@google/genai` calls execute strictly server-side using `process.env.GEMINI_API_KEY` and structured JSON output (`responseMimeType: "application/json"`), wrapped in a 10-second timeout.
- If `GEMINI_API_KEY` is unconfigured, rate-limited (`429`), or times out, the server transparently invokes a **deterministic bilingual synthesis fallback** (`engineMode: "deterministic-fallback"`) so officers never experience crashes or empty screens.
- Out-of-scope departments, individual filing/status requests, rejected diagnoses, and application errors surface a user-clicked official CM Helpline 181 handoff; the workspace never redirects automatically or forwards complaint text in a URL.
- A workspace error boundary offers reload, official portal, and Call 181 recovery options.

### Local Run & Verification Commands
```bash
# Install dependencies
npm install

# Run Vitest unit test suite (PII redaction, clustering, hollow-closure math, KPI engine)
npm test

# Type-check & lint
npm run typecheck
npm run lint

# Start full-stack dev server (Express + Vite middleware on port 3000)
npm run dev

# Build static bundle & run production server
npm run build
npm start
```

### Cloud Run Deployment
```bash
gcloud run deploy nivaraniq-181 \
  --source . \
  --port 8080 \
  --set-env-vars GEMINI_MODEL=gemini-3.5-flash-lite \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest
```

---

## 4. Assumptions Made
- **De-Identified Synthetic MP Data**: Pending formal departmental MOU and live CM Helpline 181 API access, the platform operates on 64 realistic, pre-redacted bilingual synthetic PHE grievances mapped across 6 root-cause clusters in Bhopal, Indore, Gwalior, Jabalpur, and Ujjain.
- **1-Department / 5-District Shadow-Mode Pilot**: Designed for an 8–12 week shadow-mode validation alongside existing CM Helpline 181 workflows before expanding to additional departments.
- **Human-in-the-Loop Governance**: All root-cause diagnoses, preventive action plans, and Copilot advisories require explicit PHE officer review (`Accept` / `Edit` / `Reject`), and every decision is captured in the exportable immutable audit log.
