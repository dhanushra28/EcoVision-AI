# EcoVision AI — Deployment Guide (Render + Vercel)

This document describes how to deploy **EcoVision AI** without committing large binary weights (`best_model.pth`) or secrets into Git.

---

## 1. Secure Model Artifact Provisioning

Because `ml/models/*` and `*.pth` are ignored in `.gitignore`, production hosts retrieve the trained checkpoint via HTTPS at startup using `backend/app/services/model_provisioning.py`.

### Verified Artifact Checksum
- **File:** `best_model.pth` (`17,046,729` bytes)
- **SHA-256:** `d002873f43a9c6af0db3eb23529a085f659cd121cef5811ba49ae3f62ab03e62`

### Recommended Hosting Option (GitHub Release Asset)
1. Open your GitHub repository (`https://github.com/dhanushra28/EcoVision-AI`) → **Releases → Draft a new release** (e.g., tag `v1.0.0`).
2. Attach `best_model.pth` (or `ecovision_export.zip`) from your local `ml/models/ecovision_export/` directory and publish the release.
3. Copy the direct asset download URL:
   - Single checkpoint: `https://github.com/dhanushra28/EcoVision-AI/releases/download/v1.0.0/best_model.pth`
   - Or full archive: `https://github.com/dhanushra28/EcoVision-AI/releases/download/v1.0.0/ecovision_export.zip`

> **Security Safeguards Built Into `model_provisioning.py`:**
> - Requires `https://` URLs by default.
> - Verifies downloaded weights against `MODEL_SHA256` before replacing the target file.
> - Guards archive extraction against zip path traversal (`Zip Slip`).
> - Supports optional private storage via `MODEL_AUTH_TOKEN` (set only as an encrypted Render env var; never committed to Git).

---

## 2. Backend Deployment on Render

The repository includes `render.yaml` and `backend/runtime.txt` (`python-3.11.11`).

### Option A: Render Blueprint (`render.yaml`)
1. Sign in to [Render](https://render.com) → **New + → Blueprint** and connect `https://github.com/dhanushra28/EcoVision-AI`.
2. Render detects `render.yaml` (`ecovision-ai-api`, `rootDir: backend`, free plan, CPU-only PyTorch wheels).
3. Fill in the `sync: false` environment variables:
   - `MODEL_DOWNLOAD_URL` (or `MODEL_ARCHIVE_URL`): your GitHub Release / Hugging Face HTTPS URL
   - `MODEL_SHA256`: `d002873f43a9c6af0db3eb23529a085f659cd121cef5811ba49ae3f62ab03e62` (already prefilled in `render.yaml` for `best_model.pth`)
   - `CORS_ORIGINS`: your Vercel production URL (e.g., `https://ecovision-ai.vercel.app`)
   - `MODEL_AUTH_TOKEN`: leave blank unless downloading from a private repository
4. Deploy and wait for `GET /api/health` to return `"model_loaded": true`.

### Option B: Manual Render Web Service
- **Root Directory:** `backend`
- **Build Command:**
  `pip install --upgrade pip && pip install --index-url https://download.pytorch.org/whl/cpu "torch>=2.2.0,<3.0.0" "torchvision>=0.17.0,<1.0.0" && pip install -r requirements.txt`
- **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Health Check Path:** `/api/health`

---

## 3. Frontend Deployment on Vercel

The repository includes `frontend/vercel.json`.

1. Sign in to [Vercel](https://vercel.com) → **Add New → Project** and import `https://github.com/dhanushra28/EcoVision-AI`.
2. Set **Root Directory** to `frontend`.
3. Confirm Framework Preset is **Vite** (`npm run build`, output `dist`).
4. Add Environment Variable:
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com` (no trailing slash)
5. Deploy, then copy the live Vercel URL (`https://<your-app>.vercel.app`) into Render's `CORS_ORIGINS` env var and trigger a quick Render restart/redeploy if updated.

---

## 4. Post-Deployment Verification Checklist

1. `GET https://<render-url>/api/health` returns `200` with `"model_loaded": true` and all 6 categories.
2. Open `https://<vercel-url>` and confirm the **Backend Health & Readiness** card shows **Connected** and **MobileNetV3 Ready**.
3. Upload a real waste image in the web UI and verify real prediction + Recharts probability chart render without CORS or network errors.
