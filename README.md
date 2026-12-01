# EcoVision AI

**EcoVision AI** is a full-stack machine learning web application that classifies uploaded waste images into six categories to support accurate recycling and organic sorting:

1. **Plastic**
2. **Paper**
3. **Glass**
4. **Metal**
5. **Cardboard**
6. **Organic**

All predictions in the final system will come strictly from a real trained PyTorch MobileNetV3 transfer-learning model—never simulated or mocked outputs.

---

## Technology Stack

- **Machine Learning:** Python (target 3.11), PyTorch, Torchvision (MobileNetV3 transfer learning), OpenCV, Scikit-learn, Matplotlib, Seaborn
- **Model Training:** Kaggle Notebooks (free GPU compute) on TrashNet or another verified openly licensed dataset
- **Backend:** Python, FastAPI, Uvicorn, Pydantic
- **Frontend:** React, Vite, JavaScript, Tailwind CSS, Recharts, Lucide React
- **Demonstration:** Gradio
- **Deployment Targets:** Vercel (frontend), Render or compatible free Python host (backend)

---

## Project Structure

```text
EcoVision-AI/
  ml/
    notebooks/      # Kaggle / training notebooks
    dataset/        # Local dataset cache (ignored by Git)
    src/            # Preprocessing, dataset loaders, training & export scripts
    models/         # Saved model checkpoints (ignored by Git)
  backend/
    app/
      routes/       # FastAPI route handlers (health, future predict)
      services/     # Inference & preprocessing services (Milestone 2+)
      schemas/      # Pydantic request/response schemas
      config.py     # Environment-driven configuration
      main.py       # FastAPI entry point
    requirements.txt
    .env.example
  frontend/         # React + Vite + Tailwind CSS dashboard
  gradio_demo/      # Standalone Gradio demonstration app (Milestone 3+)
  docs/             # Architecture notes, dataset license verification, reports
  README.md
  PROJECT_STATE.md
  .gitignore
```

---

## Running Backend and Frontend Independently (Milestone 0)

### 1. Backend (FastAPI)

Create/activate the virtual environment inside `backend/`, install dependencies, and start Uvicorn:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Verify the health-check endpoint:

- `GET http://localhost:8000/api/health`
- Interactive API docs: `http://localhost:8000/docs`

### 2. Frontend (React + Vite + Tailwind CSS)

In a separate terminal:

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. The **Backend Health & Readiness** card will automatically check `http://localhost:8000/api/health` and display connection status, API version, and model readiness.

---

## Training Pipeline & Kaggle Execution (Milestone 2)

The v1 MobileNetV3-Large PyTorch training pipeline lives under `ml/src/` and `ml/notebooks/ecovision_training.ipynb`.

### v1 Target Classes (Original TrashNet)
`cardboard`, `glass`, `metal`, `paper`, `plastic`, `trash` (displayed as `Cardboard`, `Glass`, `Metal`, `Paper`, `Plastic`, `Trash / Other`).

### Key Training Hyperparameters (`ml/src/train.py` — `TrainingConfig`)
- **Backbone:** `torchvision.models.mobilenet_v3_large` (`MobileNet_V3_Large_Weights.DEFAULT`)
- **Input Size & Normalization:** `224 × 224`, ImageNet mean `(0.485, 0.456, 0.406)`, std `(0.229, 0.224, 0.225)`
- **Data Split:** Deterministic stratified `70% / 15% / 15%` (`seed=42`) after image validation & SHA-256 duplicate removal
- **Imbalance Handling:** Training-split inverse-frequency class-weighted `CrossEntropyLoss`
- **Stage 1 (Frozen Backbone):** `8` epochs, `AdamW(lr=1e-3, weight_decay=1e-4)`
- **Stage 2 (Fine-Tuning last 6 backbone blocks):** `12` epochs, `backbone_lr=5e-5`, `head_lr=2e-4`
- **Regularization & Scheduling:** `dropout=0.2`, `ReduceLROnPlateau(factor=0.5, patience=2)`, `early_stopping_patience=5`, checkpoint selected by validation Macro-F1

### Running on Kaggle Notebooks
1. Upload `ml/notebooks/ecovision_training.ipynb` to Kaggle (or import from GitHub).
2. Enable **Accelerator → GPU T4 x2 / P100** (falls back to CPU automatically if unavailable).
3. Either turn **Internet ON** (the notebook clones `garythung/trashnet` and extracts `dataset-resized.zip`) or attach TrashNet + `EcoVision-AI` manually under `/kaggle/input/`.
4. Click **Save Version → Save & Run All**.
5. Download the six exported files from **Output → `/kaggle/working/ecovision_export/`** (`best_model.pth`, `class_names.json`, `model_config.json`, `evaluation_metrics.json`, `confusion_matrix.png`, `training_history.json`) and place them locally in `ml/models/ecovision_export/` (gitignored).

### Dataset Attribution
- **Original TrashNet Dataset:** Gary Thung and Mindy Yang (Stanford CS 229), <https://github.com/garythung/trashnet>, **MIT License** (`Copyright (c) 2017 Gary Thung`).

---

## Milestones

- **Milestone 0:** Project initialization, Git setup, folder structure, FastAPI health service, React + Tailwind minimal dashboard shell.
- **Milestone 1:** Dataset research, primary-source license verification (`MIT` for TrashNet, `CC BY 4.0` for RealWaste), and split/augmentation plan.
- **Milestone 2 (Current — Pipeline Ready, Pending Kaggle Run):** PyTorch MobileNetV3-Large training pipeline (`ml/src/`) and Kaggle notebook (`ml/notebooks/ecovision_training.ipynb`).
- **Milestone 3:** Execute Kaggle training, export model artifacts, integrate FastAPI `/api/predict` inference service, and align frontend/backend class labels.
- **Milestone 4:** Full upload workflow, Recharts confidence visualization, Gradio demo, and production deployment to Vercel + Render.
