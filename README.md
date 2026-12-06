# AI Scam Shield — Intelligent Digital Scam Detection & Prevention Platform

AI Scam Shield is a full-stack, explainable cybersecurity web application that detects phishing messages, fraudulent websites, fake job offers, UPI/OTP scams, lottery frauds, and social engineering attempts. Instead of returning a simple "safe/unsafe" label, it explains **why** content is suspicious, highlights specific red flags, estimates risk (0–100), and provides threat-specific safety actions.

## Features

- **AI Scam Analyzer**: Analyze SMS, WhatsApp messages, emails, job offers, shopping deals, and support impersonation attempts with 8 built-in test samples.
- **8-Module Explainable Detection Engine**:
  1. Text Preprocessing & Unicode Normalization
  2. Phishing & Credential Harvesting Detection
  3. Social Engineering & Psychological Manipulation Detection
  4. URL Risk, Shortener & Typosquatting Analysis
  5. Fake Job, Lottery & Investment Offer Detection
  6. Weighted Risk Scoring Engine (0–100: `LOW`, `MODERATE`, `HIGH`, `CRITICAL`)
  7. Explanation, Confidence & Limitations Generator
  8. Threat-Specific Safety Recommendation Engine (including India Cybercrime Helpline `1930` / `cybercrime.gov.in`)
- **Hybrid AI + Local Fallback**: Optionally integrates with Gemini or OpenAI via backend environment variables while working 100% locally without any API key.
- **Website Safety Checker**: Safely parses URLs (HTTPS, IP-based URLs, shorteners, suspicious TLDs, lookalike/typosquatting domains, suspicious parameters) without ever opening or executing target pages.
- **Analysis History & Dashboard**: SQLite-backed persistence with Recharts analytics, search/filter, full report reopening, and record deletion.
- **Educational Cybersecurity Hub**: Guides, real-world scam case studies, and an interactive awareness quiz.

## Tech Stack

- **Frontend**: React `^18.3.1`, Vite `^6.0.5`, TypeScript, Tailwind CSS `^4.0.0`, Lucide React, Recharts
- **Backend**: Python (`3.14.8` verified; `3.12` supported fallback), FastAPI (`0.165.2`), Uvicorn (`0.55.0`), Pydantic (`2.14.4`), SQLite (`sqlite3`), HTTPX (`0.29.0`), `python-dotenv` (`1.2.4`)

## Package Compatibility & Python 3.12 Fallback

- **Python 3.14.8 (Verified)**: [backend/requirements.txt](backend/requirements.txt) uses minimum version bounds (`fastapi>=0.115.6`, `uvicorn[standard]>=0.34.0`, `pydantic>=2.11.0`, `httpx>=0.28.1`, `python-dotenv>=1.0.1`) so `pip` resolves prebuilt `cp314` binary wheels (such as `pydantic-core 2.50.5`) without requiring a local Rust compiler.
- **Python 3.12 Fallback**: If your environment lacks prebuilt wheels for a newer Python release or fails to build `pydantic-core` from source, create the virtual environment with **Python 3.12**:
  ```powershell
  cd backend
  py -3.12 -m venv .venv
  .\.venv\Scripts\python.exe -m pip install -r requirements.txt
  ```
- **Windows PowerShell Note**: If PowerShell blocks `npm.ps1` due to execution policy, use `npm.cmd` (e.g., `npm.cmd install`, `npm.cmd run dev`, `npm.cmd run build`).

## Setup & Running Locally

### 1. Environment Configuration (Optional)

Copy `.env.example` to `.env` if you want to enable optional AI API enhancement or VirusTotal URL reputation checks:

```bash
cp .env.example .env
```

Without `.env`, AI Scam Shield automatically uses its built-in 8-module local detection engine.

### 2. Start the Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\uvicorn.exe main:app --reload --host 127.0.0.1 --port 8000
```

Backend API will be available at `http://127.0.0.1:8000` (Swagger docs at `http://127.0.0.1:8000/docs`).

### 3. Start the Frontend (React + Vite)

In a new terminal:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:5173` in your browser.
