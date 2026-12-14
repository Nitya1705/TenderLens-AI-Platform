# TenderLens AI

**TenderLens AI** is an AI-powered tender analysis and bid decision-support platform designed to help business owners, contractors, and procurement teams turn dense tender PDFs into clear, actionable Go/No-Go intelligence.

Built with **FastAPI**, **PostgreSQL** (with automatic local SQLite fallback for instant development), **Google Gemini AI**, and **React + Tailwind CSS** featuring **4 interactive themes**.

---

## Core Capabilities

TenderLens AI directly answers the 7 critical questions every bidder faces:
1. **What work is being offered?** — Plain-English executive brief + formal scope highlights
2. **What is the estimated project value?** — Extracted contract value, currency, and project duration
3. **How much EMD (Earnest Money Deposit) is required?** — Exact EMD amount, payment modes, and MSME/Startup exemption notes
4. **What is the last date to submit the bid?** — Submission deadline, pre-bid meeting date, and bid validity
5. **What are the eligibility requirements?** — Turnover, experience, and certification checks with an **Interactive Qualification Simulator**
6. **Which documents must be submitted?** — Cover-1/Cover-2 document checklist with live **Submission Readiness Progress**
7. **What could make the bid risky or disqualify the bidder?** — Severity-ranked **Risk Radar** (`High`, `Medium`, `Low`) with clause references and pre-bid mitigations

### Additional Interactive Features
- **4 Live Workspace Themes**: Switch instantaneously between *Midnight Command* (Dark), *Executive Slate* (Light), *Civic Emerald* (GovTech), and *Amber Blueprint* (Infrastructure).
- **Ask TenderLens AI Copilot**: Grounded Q&A chat over uploaded tender PDFs with page citations (`[Page N]`) and suggested quick questions.
- **Bid Opportunity Comparison Matrix**: Compare multiple tenders side-by-side ranked by AI Go/No-Go score.
- **1-Click Sample Tenders**: Explore three realistic procurement tenders immediately without needing a PDF on hand.
- **Export Decision Brief**: Download a structured Markdown bid brief for team review.
- **In-App Gemini API Settings**: Configure or test your Google Gemini API key directly in the UI or via `.env`.

---

## Project Structure

```text
TenderLens AI/
├── .env.example
├── .gitignore
├── README.md
├── start.ps1
├── backend/
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── core/config.py
│   │   ├── db/database.py
│   │   ├── db/models.py
│   │   ├── schemas/tender.py
│   │   ├── services/pdf_extractor.py
│   │   ├── services/gemini_analyzer.py
│   │   ├── services/sample_tenders.py
│   │   └── api/routes.py
│   └── tests/test_api.py
└── frontend/
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx
        ├── index.css
        ├── lib/themes.ts
        ├── lib/api.ts
        └── components/
```

---

## Setup & Running Locally

### 1. Configure Environment
Copy `.env.example` to `.env` and fill in your PostgreSQL credentials and Google Gemini API key:
```bash
cp .env.example .env
```
> If PostgreSQL is not running or credentials aren't configured yet, the backend automatically falls back to a local SQLite database (`backend/tenderlens_dev.db`) so you can run and test immediately. Similarly, if `GEMINI_API_KEY` is omitted, an offline heuristic extractor handles PDF parsing until you connect Gemini in `.env` or via the in-app **Settings** modal.

### 2. Start the FastAPI Backend
```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```
API docs are available at `http://127.0.0.1:8000/docs`.

### 3. Start the React Frontend
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Running Tests

```powershell
python -m pytest backend/tests/test_api.py -v
```
