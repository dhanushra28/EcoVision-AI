# EcoVision AI — Project State

## 1. Project Objective & Current Production Boundary
Build **EcoVision AI**, a production-minded full-stack machine learning web application classifying waste images with genuine trained PyTorch models (zero simulated predictions).
- **Active Production Model (V1, Preserved Untouched):** MobileNetV3-Large trained on TrashNet (`ml/models/ecovision_export/best_model.pth`, SHA-256 `d002873f43a9c6af0db3eb23529a085f659cd121cef5811ba49ae3f62ab03e62`), supporting **6 live AI classes**: `cardboard`, `glass`, `metal`, `paper`, `plastic`, `trash`.
- **Integrated 11-Category Platform Schema & V2 Pipeline:** All 11 categories (`cardboard`, `glass`, `metal`, `paper`, `plastic`, `trash`, `organic`, `e_waste`, `textile`, `battery`, `rubber`) are integrated cleanly across frontend, backend taxonomy, reports, and V2 training code, with the 5 new categories transparently badged **`Awaiting V2 Model`** until Kaggle GPU training and verification complete.
- **Deployment Rule:** GitHub Release, Render, and Vercel deployments remain paused until V2 passes full evaluation gates.

---

## 2. Confirmed Technology Stack
- **Machine Learning:** Python 3.11 (target), PyTorch, Torchvision (`mobilenet_v3_large` v1 classifier; `fasterrcnn_mobilenet_v3_large_fpn` Stage A + `mobilenet_v3_large` / `efficientnet_b2` / `convnext_tiny` Stage B for v2), Pillow, NumPy
- **Model Training:** Kaggle Notebooks (CUDA GPU T4/P100 — turnkey notebook ready at `ml/notebooks/ecovision_v2_training.ipynb`)
- **Backend:** Python (`3.11.11` target in `backend/runtime.txt`; `3.12.9` local `.venv`), FastAPI (`0.165.0`), Uvicorn (`0.55.0`), Pydantic (`2.14.4`), PyTorch CPU (`2.15.0`), Torchvision (`0.29.2`), Pillow (`12.3.0`), python-multipart (`0.0.34`)
- **Frontend:** React (`^18.3.1`), Vite (`7.3.8`), React Router DOM (`react-router-dom`), Tailwind CSS (`^3.4.17`, permanent Emerald Forest dark theme), Recharts, Lucide React (`^0.468.0`), jsPDF (`jspdf`, lazy-loaded)
- **Demonstration:** Gradio (`5.50.0` in standalone `gradio_demo/.venv`)

---

## 3. GitHub Repository & Preserved V1 Model Artifacts
- **GitHub Repository:** <https://github.com/dhanushra28/EcoVision-AI>
- **Branch:** `main` (v1 commits `2c17e24`, `5f2b004`, `b1119bc`; dark-mode UI, 11-category app integration, audit/research docs, and `ml/src/v2/` pipeline in local working tree)
- **Local Exported V1 Model Artifacts (Preserved Untouched, gitignored via `ml/models/*`):** `ml/models/ecovision_export/`
  - `best_model.pth` (`17,046,729` bytes, SHA-256: `d002873f43a9c6af0db3eb23529a085f659cd121cef5811ba49ae3f62ab03e62`)
  - `class_names.json` (`426` bytes, SHA-256: `b8d5672dfa3f722a092b9135c884471165379af970b4c92ae2d705b0b40569a4`)
  - `model_config.json` (`238` bytes, SHA-256: `02e478926da16d4835f3a8b0f2271fed244999cfe2fb728b05b0d0b334c9f96a`)
  - `evaluation_metrics.json`, `confusion_matrix.png`, `training_history.json`, `split_manifest.json`
- **V1 Held-Out Test Baseline (`379` samples):** Accuracy `89.18%`, Macro Precision `89.00%`, Macro Recall `88.01%`, Macro F1 `88.37%`, Weighted F1 `89.18%`, Mean Confidence `95.11%`.
- **V2 Target Artifact Directory (Isolated, gitignored):** `ml/models/v2/` (`stage_a/`, `stage_b/`, `eval/`)

---

## 4. Completed Work in Current Milestone

### Part 1 — Application Integration Audit (`docs/V2_APPLICATION_INTEGRATION_AUDIT.md`)
- Audited all 6-category definitions, hardcoded UI copy, prediction flows, batch queue, Recharts graphs, CSV/PDF reports, and Gradio demo.

### Parts 2 & 3 — 11-Category Integration with Honest V1 Boundaries
- **Backend Source-of-Truth Sync:** Updated `backend/app/config.py`, `backend/app/schemas/health.py`, `backend/app/routes/health.py`, and `backend/app/schemas/predict.py` to import the canonical 11-class schema directly from `ml/src/v2/taxonomy.py`, keeping `/api/health` (`supported_categories`, `supported_category_ids`, `model_version="v1"`) strictly accurate to the loaded V1 model while exposing `all_categories` and `pending_category_ids`.
- **Shared Frontend Registry & All App Surfaces:** Expanded `frontend/src/data/categories.js` (canonical indices `0–10` + `getCategorySupportStatus()`), `frontend/src/data/impactFactors.js` (11 EPA/WEEE/HHW-referenced factors), `frontend/src/components/CategoryIllustration.jsx` (11 Lucide icons), `HomePage.jsx`, `ScannerPage.jsx`, `PredictionResultCard.jsx`, `KnowledgeCentrePage.jsx`, `HistoryPage.jsx`, `AnalyticsPage.jsx`, `Navbar.jsx`, `ImpactCalculator.jsx`, `MLResearchPage.jsx`, `onboardingSteps.js`, `exportReports.js`, and `gradio_demo/app.py`.
- Preserved permanent Emerald Forest dark mode and verified production build (`npm --prefix frontend run build` clean).

### Part 4 — Resolved V2 Training Blockers (`docs/V2_DATASET_PREPARATION.md`)
- Added `wikimedia_batteries` (`124` standalone household battery JPEG photos verified strictly under `CC0`, `Public domain`, and `CC BY 2.0–4.0` via MediaWiki `extmetadata`; sample images visually inspected) and expanded `open_images_v7_ccby` (`1,880` CC-BY scenes boosting `rubber` `Tire` to `1,061` boxes and `textile` clothing classes to `1,399` boxes).
- Rebuilt leakage-free manifests (`ml/dataset/v2_prepared/`) while **preserving the 150-scene / 714-box independent evaluation holdout** (`ml/dataset/v2_eval_holdout/holdout_manifest.json`):
  - **Stage A (`4,214` images / `9,241` boxes):** `train=3,159 / 6,987`, `val=633 / 1,387`, `test=422 / 867`.
  - **Stage B (`15,829` entries = `11,102 train / 2,372 val / 2,355 test` across all 11 classes, `0` classes `< 100`):** `cardboard (1,039)`, `glass (1,071)`, `metal (1,759)`, `paper (1,294)`, `plastic (3,155)`, `trash (978)`, `organic (1,143)`, `e_waste (2,588)`, `textile (1,687)`, `battery (124)`, `rubber (991)`.

### Part 5 — End-to-End Inference Accuracy Diagnostic (`docs/MODEL_ACCURACY_DIAGNOSTIC.md`, `ml/src/diagnose_pipeline.py`)
- Traced full runtime prediction path (`ScannerPage.jsx` -> `api.js` -> `POST /api/predict` -> `WasteInferenceService` -> `ml/models/ecovision_export/best_model.pth`) and confirmed exact training/inference preprocessing parity, `(6, 1280)` 6-class output head, exact class-index alignment, and zero V2 Stage A/B weights (`ml/models/v2/` contains only `.gitkeep`).
- Executed reproducible diagnostic on **85 unseen images** (`docs/model_diagnostic_report.json`):
  - **Part A (`30` unseen TrashNet held-out test images):** **`86.67%` (`26/30`)**, proving zero inference code/mapping/preprocessing bugs.
  - **Part B (`55` unseen real-world & multi-object images):** **`5.45%` (`3/55`)** overall; even on the 25 real-world images of the 5 shared recyclable classes (`plastic`, `paper`, `cardboard`, `glass`, `metal`), accuracy drops to **`12.0%` (`3/25`)** with `Resize((224,224))` (`16.0%` with `CenterCrop(224)`), and `0/5` on cluttered multi-object scenes due to TrashNet studio-background domain shift and absence of trained Stage A object localization + Stage B 11-class weights.
- Preserved V1 untouched without heuristic hacks or frontend workarounds; verified `ml/tests/test_v2_pipeline.py` passes (`6/6`).

### Part 6 — Complete UI Audit, Claude ML Handoff Guide & Full-Stack ZIP Export
- Audited and documented the complete existing UI in `docs/UI_VISUAL_AUDIT.md` without modifying design, colors, routes, or existing V1 inference behavior.
- Created `docs/CLAUDE_ML_INTEGRATION_GUIDE.md` defining the clean integration boundary (V1 backward-compatibility, canonical 11-class schema `0–10`, `PadToSquare` & calibrated V2 Stage A/B contracts, proposed `/api/v2/predict` schema, safe feature flags, and instant rollback to V1).
- Updated `README.md` with accurate post-extraction setup instructions covering backend `.venv`, frontend Vite setup, tests, and Gradio demo.
- Built and verified **`EcoVision_AI_Full_Stack_Claude_Ready.zip`** under project root (`EcoVision-AI/` archive prefix):
  - **Included:** Root config/docs (`.gitignore`, `README.md`, `PROJECT_STATE.md`, `render.yaml`), complete `frontend/` (`src/`, `public/ml-artifacts/`, `.env.example`, configs, `package.json`, `package-lock.json`), complete `backend/` (`app/`, `requirements.txt`, `runtime.txt`, `.env.example`), `ml/` source/notebooks/tests (`ml/src/`, `ml/notebooks/`, `ml/tests/`), preserved V1 model artifacts (`ml/models/ecovision_export/`), isolated V2 model placeholder (`ml/models/v2/.gitkeep`), curated V2 manifests (`ml/dataset/v2_eval_holdout/`, `ml/dataset/v2_prepared/`), `gradio_demo/` source, and full `docs/`.
  - **Excluded:** `.git/`, `ml/dataset/v2_raw/` (`~6.5 GB` raw images/archives), `backend/.venv/`, `gradio_demo/.venv/`, `frontend/node_modules/`, `frontend/dist/`, `__pycache__/`, `*.pyc`, and any secret/credential files (`.env`, `kaggle.json`, `*.key`, `*.pem`).
- **Validation & Remaining Limitations:** Verified V2 unit suite (`ml/tests/test_v2_pipeline.py`: `6/6` OK), backend health & inference route smoke check (`get_health` + `predict_waste_image` with real `best_model.pth`), and frontend production build (`npm --prefix frontend run build`). Remaining limitations: no dedicated `backend/tests/` pytest suite (`httpx` is not in `backend/requirements.txt`), no V2 trained checkpoints exist yet (`ml/models/v2/` contains only `.gitkeep`), and `v2_raw` images must be downloaded separately when training V2.

---

## 5. Exact Next Pending Task (ML Model Development & Integration — Claude Handoff)
1. **Execute Kaggle GPU V2 Training & Evaluation (`ml/notebooks/ecovision_v2_training.ipynb`):**
   - Local environment runs CPU-only PyTorch (`2.15.0+cpu`), so full two-stage V2 training must execute on Kaggle GPU (`Accelerator: GPU T4 x2 or P100`, `Internet: ON`).
   - Run notebook top-to-bottom to train Stage A (`fasterrcnn_mobilenet_v3_large_fpn`), Stage B (11-class calibrated classifier), and end-to-end holdout evaluation (`evaluate_v2_e2e.py`).
   - Export `/kaggle/working/ecovision_v2_export.zip` and verify real Stage A mAP, Stage B 11-class Macro-F1 & confusion matrix, and real-world cluttered/multi-object metrics before integrating V2 weights into backend inference.
2. *(Optional Holdout Enhancement)* Add ~15–20 household multi-object photos containing `battery` and `textile` to `holdout_manifest.json` (`currently 2 GT boxes each`) before final E2E acceptance sign-off.

---

## V1 deployment package (2026-12-06) - current status, supersedes earlier "next task" sections
Built from the uploaded full-stack ZIP. Not committed, pushed or deployed. No training. V2 not included beyond
the two taxonomy files the backend imports.

Passed (2026-12-05 package build): package file hashes; model checkpoint archive CRC; model provisioning from an archive built by `tools/make_model_archive.py`
(local HTTP server, hash check, wrong hash rejected); all Python files compile; esbuild bundle of the frontend
source with third-party packages left external.

Passed (2026-12-06 local testing milestone, testing-only):
- `python tools/verify_package.py`: `94 files checked, 0 problems` (prior to updating `PROJECT_STATE.md`).
- Backend `.venv` (`Python 3.12.9`): installed `torch 2.15.0+cpu`, `torchvision 0.29.2+cpu`, `fastapi 0.165.2`, `uvicorn 0.55.0`, `pydantic 2.14.4`, `pillow 12.3.0`, `python-multipart 0.0.34`.
- `tools/smoke_test.py` + live FastAPI verification (`uvicorn app.main:app` on `127.0.0.1:8000` and `:8001`):
  - `GET /` (`200 OK`), `GET /api/health` (`200 OK`, `model_loaded: true`, `model_version: "v1"`, 6 `supported_category_ids`, 11 `all_categories`, 5 `pending_category_ids`).
  - Original V1 `mobilenet_v3_large` (`best_model.pth`, SHA-256 `d002873f43a9c6af0db3eb23529a085f659cd121cef5811ba49ae3f62ab03e62`) loaded unmodified on `cpu`.
  - `POST /api/predict` with real user photo (`plastic dat.jpg`, `image/jpeg`): `200 OK`, `predicted_class: "metal"`, `confidence: 0.6836386322975159` (`plastic: 0.2233`, `trash: 0.0446`, `glass: 0.0434`, `paper: 0.0043`, `cardboard: 0.0008`), `inference_time_ms: 148.11`, softmax sum `1.000000`, all frontend response fields verified.
  - Empty upload rejected (`422 Unprocessable Entity`); CORS verified for `http://localhost:5173` (`GET`/`POST`/`OPTIONS`) and production `CORS_ORIGINS=https://ecovision-ai.vercel.app` (exact origin allowed; trailing-slash and untrusted origins omitted).
- Frontend production build (`frontend/`, Node `v24.13.0`, npm `11.6.2`): `npm ci` (`0 vulnerabilities`) + `npm run build` (`vite v7.3.8`, `2477` modules transformed, built in `14.15s`; default `VITE_API_BASE_URL` fallback `"http://localhost:8000"` verified in `dist/assets/api-*.js`).

Not yet executed: interactive local browser walkthrough (`http://localhost:5173`), GitHub clone/commit/push (`GIT_FILES.txt`), model archive release (`v1.0.0`), Render backend deployment, Vercel frontend deployment, and `tools/verify_live.py`.

Next: run interactive browser UI check (`uvicorn` + `npm run dev` on `http://localhost:5173`), or proceed with `ANTIGRAVITY_DEPLOYMENT_PROMPT.md` steps 4–6 (clone repo, copy `GIT_FILES.txt`, inspect `git status` before commit/push/release approval).
