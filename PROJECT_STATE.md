# EcoVision AI — Project State

## 1. Project Objective
Build **EcoVision AI**, a production-minded full-stack machine learning web application that classifies uploaded waste images using a real trained PyTorch MobileNetV3 transfer-learning model (no simulated predictions).
- **Trained Model (v1) Classes (TrashNet-aligned):** `cardboard`, `glass`, `metal`, `paper`, `plastic`, `trash` (display labels: `Cardboard`, `Glass`, `Metal`, `Paper`, `Plastic`, `Trash / Other`)
- **Planned v2 Expansion:** Add `Organic` (and real-world landfill/household imagery) using **RealWaste** (`Food Organics` + `Vegetation`).

---

## 2. Confirmed Technology Stack
- **Machine Learning:** Python 3.11 (target), PyTorch, Torchvision (`mobilenet_v3_large` transfer learning), OpenCV, Pillow, Scikit-learn, Matplotlib, Seaborn
- **Model Training:** Kaggle Notebooks (CUDA GPU)
  - **v1 Primary Dataset:** Original **TrashNet** (`garythung/trashnet`, verified **MIT License**, 2,527 raw images; 2,521 after excluding 3 cross-class duplicate pairs)
  - **v2 Organic Expansion Candidate:** **RealWaste** (UCI ID 908, verified **CC BY 4.0** on UCI ML Repository)
- **Backend:** Python (`3.11.11` target in `backend/runtime.txt`; `3.12.9` local `.venv`), FastAPI (`0.165.0`), Uvicorn (`0.55.0`), Pydantic (`2.14.4`), PyTorch CPU (`2.15.0`), Torchvision (`0.29.2`), Pillow (`12.3.0`), python-multipart (`0.0.34`)
- **Frontend:** React (`^18.3.1`), Vite (`7.3.8`), JavaScript, Tailwind CSS (`^3.4.17`), Recharts, Lucide React (`^0.468.0`)
- **Demonstration:** Gradio (`5.50.0` in standalone `gradio_demo/.venv`)
- **Deployment Targets:** Vercel (`frontend/vercel.json`) and Render (`render.yaml`)

---

## 3. GitHub Repository & Artifact Locations
- **GitHub Repository:** <https://github.com/dhanushra28/EcoVision-AI>
- **Branch:** `main`
  - Initial commit (Milestones 0–2): `2c17e24185fb9cb3587d0acd59f8482f794fc6d8`
  - Milestones 3–4 commit: `5f2b004` (`24` files pushed to `origin/main`)
- **Local Exported Model Artifacts (gitignored via `ml/models/*`):** `ml/models/ecovision_export/`
  - `best_model.pth` (`17,046,729` bytes, SHA-256: `d002873f43a9c6af0db3eb23529a085f659cd121cef5811ba49ae3f62ab03e62`)
  - `class_names.json` (`426` bytes)
  - `model_config.json` (`238` bytes)
  - `evaluation_metrics.json` (`2,657` bytes)
  - `confusion_matrix.png` (`144,329` bytes)
  - `training_history.json` (`4,034` bytes)
  - `split_manifest.json` (`728,445` bytes)

---

## 4. Folder Structure
```text
EcoVision-AI/
  ml/
    __init__.py
    notebooks/
      ecovision_training.ipynb
    dataset/
    src/
      __init__.py
      preprocessing.py
      split_data.py
      dataset.py
      model.py
      train.py
      evaluate.py
      predict.py
    models/
      ecovision_export/   (gitignored local model artifacts)
  backend/
    app/
      config.py
      main.py
      routes/
        __init__.py
        health.py
        predict.py
      services/
        __init__.py
        inference.py
        model_provisioning.py
      schemas/
        __init__.py
        health.py
        predict.py
    requirements.txt
    runtime.txt
    .env.example
  frontend/
    vercel.json
    src/
      App.jsx
      data/
        categories.js
      components/
        BackendStatusCard.jsx
        CategoryGrid.jsx
        Header.jsx
        MilestoneRoadmap.jsx
        WasteClassifierWorkspace.jsx
  gradio_demo/
    app.py
    requirements.txt
    README.md
  docs/
    DATASET_RESEARCH.md
    DATASET_PLAN.md
    DEPLOYMENT.md
  render.yaml
  README.md
  PROJECT_STATE.md
  .gitignore
```

---

## 5. Completed Milestones
- **Milestone 0 — Project Initialization:** Git repository, `.gitignore`, FastAPI health service, and React + Tailwind CSS v3 shell.
- **Milestone 1 — Dataset Research:** Verified original TrashNet (`MIT License`, 2,527 images) and RealWaste (`CC BY 4.0`) in `docs/DATASET_RESEARCH.md` and `docs/DATASET_PLAN.md`.
- **Milestone 2 — PyTorch Training Pipeline, GitHub Push & Kaggle Training:** Implemented `ml/src/` + `ml/notebooks/ecovision_training.ipynb`, trained on Kaggle CUDA (`89.18%` test accuracy, `0.8837` Macro-F1, `0.80` `Trash / Other` recall across `379` test samples).
- **Milestone 3 — FastAPI Inference Integration:** Implemented `backend/app/services/inference.py` (`weights_only=True`, `224 × 224` ImageNet norm), `POST /api/predict`, and live `model_loaded` health readiness.
- **Milestone 4 — Frontend Classification UI & Gradio Demo:** Installed `recharts`, built `WasteClassifierWorkspace.jsx` connected to `POST /api/predict`, and built standalone `gradio_demo/app.py`.
- **Milestone 5 (Part 1 — GitHub Sync & Deployment Configurations Prepared & Verified Locally):**
  - Committed and pushed Milestones 3–4 (`5f2b004`) to `origin/main`.
  - Created Render Blueprint (`render.yaml` with CPU PyTorch build and Python `3.11.11`), `backend/runtime.txt`, and `frontend/vercel.json` (Vite SPA rewrite + security headers).
  - Implemented `backend/app/services/model_provisioning.py` (`ensure_model_artifacts`) supporting HTTPS-only `MODEL_DOWNLOAD_URL` / `MODEL_ARCHIVE_URL`, SHA-256 checksum verification (`MODEL_SHA256`), Zip-Slip-safe extraction, and optional `MODEL_AUTH_TOKEN`.
  - Documented full deployment steps in `docs/DEPLOYMENT.md`.

### Verified Milestone 5 Local Checks
- `frontend/vercel.json`, `backend/runtime.txt` (`python-3.11.11`), and `render.yaml` (via `PyYAML` `yaml.safe_load`) validated cleanly.
- `best_model.pth` SHA-256 confirmed: `d002873f43a9c6af0db3eb23529a085f659cd121cef5811ba49ae3f62ab03e62`.
- `model_provisioning.py` local test suite verified: non-HTTPS rejection, direct `MODEL_DOWNLOAD_URL` + SHA-256 verification, tampered SHA-256 rejection, and `MODEL_ARCHIVE_URL` extraction + `WasteInferenceService` prediction (`Cardboard 0.9999994039535522`).
- Post-edit regression tests passed: `verify_milestone3.py` (all `/api/health`, `/api/predict`, and `400`/`413`/`415`/`503` checks) and `npm --prefix frontend run build` (`vite v7.3.8`, `13.12s`).

---

## 6. Current Development Status
- **Active Phase:** Milestone 5 deployment configurations are **ready and verified locally**; live cloud deployment to **Render** and **Vercel** requires external account authorization and hosting the model weight artifact.
- **Live Cloud Status:** Not yet deployed to Render or Vercel (no live production URLs exist yet).

---

## 7. Pending Tasks (External Account Authorization Required)
1. Upload `best_model.pth` (or `ecovision_export.zip`) as a GitHub Release asset on `https://github.com/dhanushra28/EcoVision-AI` (never commit `.pth` to Git).
2. Authorize and deploy the **Render** web service (`render.yaml`), setting `MODEL_DOWNLOAD_URL` (or `MODEL_ARCHIVE_URL`) and `CORS_ORIGINS`.
3. Authorize and deploy the **Vercel** frontend (`frontend/` root directory), setting `VITE_API_BASE_URL` to the live Render URL.
4. Update Render's `CORS_ORIGINS` with the live Vercel domain and verify live production `/api/health` and `/api/predict` end-to-end.

---

## 8. Important Technical Decisions
1. **CPU-Only PyTorch on Render:** `render.yaml` installs `torch` and `torchvision` from `https://download.pytorch.org/whl/cpu` first so free-tier Render builds avoid multi-GB CUDA wheels.
2. **SHA-256 Verified Runtime Provisioning:** `model_provisioning.py` enforces `https://` URLs and verifies `MODEL_SHA256` against `d002873f43a9c6af0db3eb23529a085f659cd121cef5811ba49ae3f62ab03e62` before loading weights with `weights_only=True`.
3. **Zero Secrets in Git:** `MODEL_DOWNLOAD_URL`, `MODEL_AUTH_TOKEN`, `CORS_ORIGINS`, and `VITE_API_BASE_URL` are configured strictly via host environment variables (`sync: false` in `render.yaml`).

---

## 9. Exact Next Steps for Continuing
1. Create GitHub Release `v1.0.0` in `dhanushra28/EcoVision-AI` and attach `ml/models/ecovision_export/best_model.pth` (or `ecovision_export.zip`).
2. Connect `dhanushra28/EcoVision-AI` in Render using `render.yaml` and set `MODEL_DOWNLOAD_URL` + `CORS_ORIGINS`.
3. Connect `dhanushra28/EcoVision-AI` (`frontend/` root) in Vercel and set `VITE_API_BASE_URL`.
4. Verify live `/api/health` (`model_loaded: true`) and test an image upload on the live Vercel URL.
