# EcoVision AI — Project State

## 1. Project Objective
Build **EcoVision AI**, a production-minded full-stack machine learning web application that classifies uploaded waste images using a real trained PyTorch MobileNetV3 transfer-learning model (no simulated predictions).
- **Initial Model (v1) Classes (TrashNet-aligned):** `Cardboard`, `Glass`, `Metal`, `Paper`, `Plastic`, `Trash / Other` (`cardboard`, `glass`, `metal`, `paper`, `plastic`, `trash`)
- **Planned v2 Expansion:** Add `Organic` (and real-world landfill/household imagery) using **RealWaste** (`Food Organics` + `Vegetation`).

---

## 2. Confirmed Technology Stack
- **Machine Learning:** Python 3.11 (target), PyTorch, Torchvision (`mobilenet_v3_large` transfer learning), OpenCV, Pillow, Scikit-learn, Matplotlib, Seaborn
- **Model Training:** Kaggle Notebooks (free GPU compute)
  - **v1 Primary Dataset:** Original **TrashNet** (`garythung/trashnet`, verified **MIT License**, 2,527 images)
  - **v2 Organic Expansion Candidate:** **RealWaste** (UCI ID 908, verified **CC BY 4.0** on UCI ML Repository)
- **Backend:** Python, FastAPI, Uvicorn, Pydantic
- **Frontend:** React, Vite, JavaScript, Tailwind CSS, Recharts, Lucide React
- **Demonstration:** Gradio
- **Deployment Targets:** Vercel (frontend), Render or suitable free Python hosting platform (backend)

---

## 3. Folder Structure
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
  backend/
    app/
      routes/
      services/
      schemas/
  frontend/
  gradio_demo/
  docs/
    DATASET_RESEARCH.md
    DATASET_PLAN.md
  README.md
  PROJECT_STATE.md
  .gitignore
```

---

## 4. Completed Milestones
- **Milestone 0 — Project Initialization:**
  - Inspected local environment (`Git 2.52.0`, `Python 3.12.9`, `Node.js v24.13.0`, `npm 11.6.2`).
  - Initialized Git repository on `main`, created `.gitignore`, `README.md`, `PROJECT_STATE.md`, FastAPI health backend, and React + Tailwind CSS v3 frontend shell.
- **Milestone 1 — Dataset Research:**
  - Verified original **TrashNet** (`https://github.com/garythung/trashnet`) directly against `LICENSE` (`MIT License`), `README.md`, and `data/one-indexed-files.txt` (2,527 images across 6 classes).
  - Verified **RealWaste** (UCI ID 908, `CC BY 4.0`, 4,752 images) as top `Organic` v2 candidate.
  - Documented research and planning in `docs/DATASET_RESEARCH.md` and `docs/DATASET_PLAN.md`.
- **Milestone 2 — PyTorch Training Pipeline (Code & Notebook Created, Not Yet Run on Kaggle):**
  - Implemented modular `ml/src/` pipeline: `preprocessing.py`, `split_data.py`, `dataset.py`, `model.py`, `train.py`, `evaluate.py`, `predict.py`.
  - Implemented image validation, SHA-256 duplicate detection & exclusion logging, deterministic `70/15/15` stratified splits (`seed=42`) with zero-leakage assertions, `224 × 224` ImageNet-normalized transforms, training-split class-weighted `CrossEntropyLoss`, two-stage `mobilenet_v3_large` training (`Stage1_Head` + `Stage2_FineTune`), `ReduceLROnPlateau`, early stopping, and CPU/CUDA auto-detection.
  - Created 18-section Kaggle notebook `ml/notebooks/ecovision_training.ipynb` supporting both git clone (Internet ON) and manual `/kaggle/input` dataset attachment, exporting all 6 artifacts to `/kaggle/working/ecovision_export/`.
  - Validated Python syntax (`py_compile`) across all 9 modules under `ml/` and AST syntax across all 17 code cells in `ecovision_training.ipynb`.

---

## 5. Current Development Status
- **Active Phase:** Milestone 2 pipeline implementation is complete; **awaiting execution in Kaggle Notebooks** to produce real trained weights and evaluation metrics.
- **Model Status:** `model_loaded: false`. No model has been trained yet (strictly no fake training metrics or local training).
- **Backend / Frontend Sync Note:** Milestone 0 backend (`backend/app/config.py`) and frontend (`frontend/src/data/categories.js`) remain untouched per Milestone 2 restrictions (they still list `Organic` as the 6th placeholder class and will be aligned to `Trash / Other` once `best_model.pth` / `class_names.json` are exported from Kaggle).
- **Pending Stack Packages locally:** `torch`, `torchvision`, `scikit-learn`, `seaborn`, `gradio` (ML/demo), and `recharts` (frontend Milestone 3+).

---

## 6. Pending Tasks
- **Immediate Next Step — Execute Training in Kaggle:**
  - Run `ml/notebooks/ecovision_training.ipynb` on Kaggle (GPU T4/P100 recommended).
  - Download `/kaggle/working/ecovision_export/` artifacts (`best_model.pth`, `class_names.json`, `model_config.json`, `evaluation_metrics.json`, `confusion_matrix.png`, `training_history.json`).
  - Place weights/configs into `ml/models/ecovision_export/` (gitignored) and commit only lightweight non-binary reports/plots (`evaluation_metrics.json`, `confusion_matrix.png`) to `docs/` if desired.
- **Milestone 3 (Backend Inference Integration):**
  - Integrate `ml/src/predict.py` / inference service into `backend/app/services/`, expose `POST /api/predict`, and align `backend/app/config.py` with `Trash / Other`.
- **Milestone 4 (Frontend Classification UI & Gradio Demo):**
  - Install `recharts` in `frontend/`, align `categories.js` to `class_names.json`, build upload + probability visualization UI, and build standalone `gradio_demo/`.
- **Milestone 5 (Deployment):**
  - Deploy backend to Render and frontend to Vercel.

---

## 7. Important Technical Decisions
1. **Two-Stage `mobilenet_v3_large` Transfer Learning:** Stage 1 trains only the 6-class classifier head (`lr=1e-3`, 8 epochs); Stage 2 fine-tunes the last 6 `features` blocks (`backbone_lr=5e-5`, `head_lr=2e-4`, 12 epochs) with `ReduceLROnPlateau` and early stopping (`patience=5`).
2. **SHA-256 Deduplication Before Stratified Splitting:** Prevents identical images from leaking across train/val/test splits while logging every excluded duplicate or invalid file transparently.
3. **Checkpoint Selection by Validation Macro-F1:** Chosen because TrashNet's `trash` class represents only 5.42% (137/2,527) of samples; class-weighted `CrossEntropyLoss` is computed strictly on the training split.
4. **Self-Contained Export Bundle:** All 6 required artifacts (`best_model.pth`, `class_names.json`, `model_config.json`, `evaluation_metrics.json`, `confusion_matrix.png`, `training_history.json`) are exported together to `/kaggle/working/ecovision_export/`.

---

## 8. Exact Next Steps for Continuing
1. Push the repository to GitHub (or upload `ml/src/` + `ml/notebooks/ecovision_training.ipynb` to Kaggle).
2. Run `ml/notebooks/ecovision_training.ipynb` end-to-end in Kaggle with GPU enabled.
3. Verify `evaluation_metrics.json` and `confusion_matrix.png` (specifically `trash` / `Trash / Other` recall and Macro-F1), download `ecovision_export/`, and save into `ml/models/ecovision_export/` locally.
4. Start the next milestone to wire `best_model.pth` into FastAPI (`POST /api/predict`) and update backend/frontend category labels.
