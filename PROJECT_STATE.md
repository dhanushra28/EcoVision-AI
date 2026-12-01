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
- **Backend:** Python (`3.12.9` local `.venv`), FastAPI (`0.165.0`), Uvicorn (`0.55.0`), Pydantic (`2.14.4`), PyTorch CPU (`2.15.0`), Torchvision (`0.29.2`), Pillow (`12.3.0`), python-multipart (`0.0.34`)
- **Frontend:** React (`^18.3.1`), Vite (`7.3.8`), JavaScript, Tailwind CSS (`^3.4.17`), Recharts, Lucide React (`^0.468.0`)
- **Demonstration:** Gradio (`5.50.0` in standalone `gradio_demo/.venv`)
- **Deployment Targets:** Vercel (frontend), Render or suitable free Python hosting platform (backend)

---

## 3. GitHub Repository & Artifact Locations
- **GitHub Repository:** <https://github.com/dhanushra28/EcoVision-AI>
- **Branch & Initial Verified Commit:** `main` @ `2c17e24185fb9cb3587d0acd59f8482f794fc6d8` (`47` tracked project files; Milestones 3–4 changes & `PROJECT_STATE.md` updates ready locally for commit)
- **Local Exported Model Artifacts (gitignored via `ml/models/*`):** `ml/models/ecovision_export/`
  - `best_model.pth` (`17,046,729` bytes)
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
      schemas/
        __init__.py
        health.py
        predict.py
    requirements.txt
    .env.example
  frontend/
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
  README.md
  PROJECT_STATE.md
  .gitignore
```

---

## 5. Completed Milestones
- **Milestone 0 — Project Initialization:**
  - Inspected local environment (`Git 2.52.0`, `Python 3.12.9`, `Node.js v24.13.0`, `npm 11.6.2`).
  - Initialized Git repository on `main`, created `.gitignore`, `README.md`, `PROJECT_STATE.md`, FastAPI health backend, and React + Tailwind CSS v3 frontend shell.
- **Milestone 1 — Dataset Research:**
  - Verified original **TrashNet** (`https://github.com/garythung/trashnet`) directly against `LICENSE` (`MIT License`), `README.md`, and `data/one-indexed-files.txt` (2,527 images across 6 classes).
  - Verified **RealWaste** (UCI ID 908, `CC BY 4.0`, 4,752 images) as top `Organic` v2 candidate.
  - Documented research and planning in `docs/DATASET_RESEARCH.md` and `docs/DATASET_PLAN.md`.
- **Milestone 2 — PyTorch Training Pipeline, GitHub Push & Kaggle Model Training (Completed):**
  - Implemented modular `ml/src/` pipeline (`preprocessing.py`, `split_data.py`, `dataset.py`, `model.py`, `train.py`, `evaluate.py`, `predict.py`) and 18-section Kaggle notebook `ml/notebooks/ecovision_training.ipynb`.
  - Pushed initial commit `2c17e24185fb9cb3587d0acd59f8482f794fc6d8` (`47` files) to `https://github.com/dhanushra28/EcoVision-AI` on `main`.
  - Executed training in Kaggle on CUDA GPU across 20 epochs (`8` `Stage1_Head` + `12` `Stage2_FineTune`), selecting best checkpoint at **Epoch 20** (`val_macro_f1 = 0.9268`, `val_acc = 0.9259`, `val_loss = 0.2306`).
  - Verified 6 exported artifacts + `split_manifest.json` locally in `ml/models/ecovision_export/` with matching class order (`cardboard`, `glass`, `metal`, `paper`, `plastic`, `trash`).
- **Milestone 3 — FastAPI Inference Integration (Completed & Verified):**
  - Updated `backend/requirements.txt` and installed `torch==2.15.0`, `torchvision==0.29.2`, `pillow==12.3.0`, and `python-multipart==0.0.34` into `backend/.venv`.
  - Implemented `backend/app/services/inference.py` (`WasteInferenceService`) loading `best_model.pth` with `weights_only=True`, matching `224 × 224` deterministic resize and ImageNet normalization.
  - Exposed `POST /api/predict` (`backend/app/routes/predict.py`), integrated live `model_loaded` state into `GET /api/health`, and verified JPEG/PNG inference plus HTTP `400`/`413`/`415`/`503` error handling against live Uvicorn.
- **Milestone 4 — Frontend Classification UI & Standalone Gradio Demo (Completed & Verified):**
  - Installed `recharts` in `frontend/` (`170` total audited packages, `0` vulnerabilities).
  - Aligned `frontend/src/data/categories.js` (`cardboard`, `glass`, `metal`, `paper`, `plastic`, `trash` → `Trash / Other`) and `MilestoneRoadmap.jsx` / `Header.jsx` / `BackendStatusCard.jsx` / `CategoryGrid.jsx` with the trained v1 model.
  - Implemented `frontend/src/components/WasteClassifierWorkspace.jsx` supporting drag-and-drop, file selection, MIME/size validation, image preview, loading spinner, API error handling, real `POST /api/predict` integration, predicted category sorting guidance, all-six probability list, and a responsive Recharts horizontal bar chart.
  - Built standalone Gradio demo (`gradio_demo/app.py`, `gradio_demo/requirements.txt`, `gradio_demo/README.md`) loading `best_model.pth` (`weights_only=True`) with identical `224 × 224` ImageNet preprocessing (`GradioWastePredictor`), `gr.Blocks` soft green theme, and 6-class `gr.Label` output.

### Verified Milestone 4 Test Results
- **Frontend Production Build (`npm --prefix frontend run build`):** Passed cleanly in `12.30s` (`vite v7.3.8`, `2,197` modules transformed; generated `dist/index.html`, CSS, and JS bundles).
- **Gradio Inference & Server Smoke Test (`gradio_demo/.venv` with `gradio==5.50.0`):**
  - `predict(None)` returned empty scores and prompt message cleanly.
  - `predict(sample_1.jpg)` returned `Cardboard: 0.9999994039535522` and all 6 sorted class probabilities summing to `1.0` (exact match with FastAPI `/api/predict`).
  - `predict(sample_2.png)` returned `Cardboard: 0.9994995594024658` and all 6 sorted class probabilities summing to `1.0` (exact match with FastAPI `/api/predict`).
  - `gr.Blocks` server launched cleanly and returned HTTP `200` on `http://127.0.0.1:7861/`.

---

## 6. Current Development Status
- **Active Phase:** Milestone 4 is **completed and verified**. Next pending phase is **Milestone 5 — Production Deployment (Vercel + Render)** (not yet started).
- **Local Commits Pending Push:** Milestones 3 and 4 backend/frontend/Gradio/doc changes exist locally and are ready to commit and push to GitHub before Milestone 5 deployment.
- **Deployment Note (Render / Model Artifact Provisioning):** Since `ml/models/*` and `*.pth` are gitignored, Render deployment in Milestone 5 will require a model artifact provisioning strategy (e.g., downloading `best_model.pth` from Hugging Face Hub / GitHub Release at build or startup, or attaching a persistent disk) and using CPU-only PyTorch wheels (`--extra-index-url https://download.pytorch.org/whl/cpu`) to stay within free-tier memory/disk limits.

---

## 7. Pending Tasks
- **Milestone 5 (Next Task — Production Deployment):**
  - Commit and push Milestone 3 & 4 changes (`backend/`, `frontend/`, `gradio_demo/`, `PROJECT_STATE.md`) to GitHub (`https://github.com/dhanushra28/EcoVision-AI`).
  - Add production deployment configuration (`vercel.json` / build env for frontend; Render `requirements.txt` / startup model fetch / `CORS_ORIGINS` for backend).
  - Deploy FastAPI backend to Render (or compatible Python host) and React frontend to Vercel, then verify live end-to-end `/api/health` and `/api/predict`.

---

## 8. Important Technical Decisions
1. **Frontend Bundle & No-Mock Guarantee:** `WasteClassifierWorkspace.jsx` connects strictly to `POST /api/predict` (`VITE_API_BASE_URL`) and displays explicit API/network errors without any fallback or simulated predictions.
2. **Standalone Gradio Environment:** `gradio_demo/` maintains its own `requirements.txt` and `.venv` (gitignored via `.venv/`) so `backend/requirements.txt` remains lean for FastAPI API hosting on Render.
3. **Preprocessing Parity:** `backend/app/services/inference.py`, `gradio_demo/app.py`, and `ml/src/predict.py` all share identical `weights_only=True` checkpoint loading, EXIF orientation handling, `224 × 224` resize, and ImageNet normalization (`mean=[0.485, 0.456, 0.406]`, `std=[0.229, 0.224, 0.225]`).

---

## 9. Exact Next Steps for Continuing (Milestone 5)
1. Review and commit Milestone 3 & 4 changes (`git status`, `git add`, `git commit`, `git push origin main`).
2. Decide how `best_model.pth` (~16.26 MB) will be fetched in Render production (e.g., GitHub Release or Hugging Face Model Hub URL via `MODEL_DOWNLOAD_URL` on startup) without committing binaries to Git.
3. Deploy the FastAPI backend to Render and configure `CORS_ORIGINS` with your Vercel domain.
4. Deploy `frontend/` to Vercel with `VITE_API_BASE_URL` pointing to the Render API and verify live production classification end-to-end.
