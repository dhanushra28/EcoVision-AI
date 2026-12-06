# EcoVision AI V1 deployment guide

## What this package is
The existing React/Vite site and FastAPI backend with the V1 MobileNetV3-Large six-class model.
Built from the uploaded full-stack ZIP; changes made on the owner's computer after that export are not in it.
No V2 weights exist. `ml/src/v2/__init__.py` and `taxonomy.py` are included only because the backend imports
the 11 category names from them; the interface shows five categories as awaiting V2.

**Not yet verified: backend start, model load, real prediction, Vite production build, browser integration.**
Complete section 1 before publishing.

## Requirements
Python 3.11 (Render uses 3.11.11); Node 20.19+ or 22.12+.

## 1. Local verification (PowerShell, from the extracted EcoVision-AI folder)
```powershell
python tools\verify_package.py                      # run first, before anything else
python -m venv backend\.venv
.\backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
.\backend\.venv\Scripts\python.exe tools\smoke_test.py "C:\path\to\waste_photo.jpg"
cd frontend
npm ci
npm run build
cd ..
```
Use your own ordinary photo, never an image from the evaluation holdout.
Then check the UI: window 1 `cd backend; .\.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000`,
window 2 `cd frontend; npm run dev`, open http://localhost:5173, scan one image and a small batch,
and visit Analytics, History, Knowledge and Research. Stop here if anything fails.

## 2. Model delivery
Weights are git-ignored. The backend downloads them at start-up.
Run `python tools\make_model_archive.py`, then create a GitHub release `v1.0.0` and attach the
`deploy_artifacts\ecovision_export.zip` it creates.
A public repository release makes the V1 weights public: get the owner's approval first.
`render.yaml` already holds the expected SHA-256 of `best_model.pth`:
`d002873f43a9c6af0db3eb23529a085f659cd121cef5811ba49ae3f62ab03e62`
For a private location instead, use any HTTPS URL and set `MODEL_AUTH_TOKEN` (sent as a Bearer header).

## 3. Render (backend)
New > Blueprint > the repository (`render.yaml`, native Python runtime, free plan).
Keep it native, not Docker: the backend reads `../ml`, outside its `backend` root directory.
Because of that root directory, changes under `ml/` alone do not auto-deploy.

| Variable | Value |
|---|---|
| MODEL_ARCHIVE_URL | `https://github.com/dhanushra28/EcoVision-AI/releases/download/v1.0.0/ecovision_export.zip` |
| MODEL_DOWNLOAD_URL, MODEL_AUTH_TOKEN | leave empty |
| CORS_ORIGINS | the exact Vercel origin, no trailing slash (set after section 4, then redeploy) |

## 4. Vercel (frontend)
Import the repository, Root Directory `frontend`, preset Vite.
Set `VITE_API_BASE_URL` to the Render URL, no trailing slash, before building.
Without it the site calls `http://localhost:8000`. Changing it requires a redeploy.

## 5. Verify the public site
```powershell
python tools\verify_live.py https://API.onrender.com https://APP.vercel.app "C:\path\to\waste_photo.jpg"
```
Also check by eye, in the browser console and in Render logs.

## Limitations
- Render free: 512 MB RAM (memory use with PyTorch not measured), sleeps after 15 idle minutes,
  about a minute to wake, local files lost (model re-downloads). Do not buy a paid plan without approval.
- The 17 MB model is far smaller than the installed PyTorch libraries; disk was not measured either.
- Dependencies are version ranges, not pins; a newer release could behave differently.
- `vite` is installed through the lockfile as a peer of `@vitejs/plugin-react`, not listed directly.
- Scan history is stored in each browser; there is no database.
- V1 real-world accuracy is weak (12% on a small documented diagnostic sample of shared classes;
  89.18% is on TrashNet test data). Do not advertise it as reliable on everyday scenes.
- Check Vercel's plan terms before any commercial use.
