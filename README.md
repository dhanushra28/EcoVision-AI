> **V1 deployment package.** Start with `DEPLOYMENT_GUIDE.md`. V2 training code, datasets, `gradio_demo/` and most of `docs/` are intentionally not included, so some links below point to files in the full project.

# EcoVision AI

**EcoVision AI** is a full-stack machine learning web application for intelligent waste classification, recycling education, local scan analytics, and exportable PDF/CSV reporting.

- **Active Live Model (V1, Preserved):** MobileNetV3-Large (`ml/models/ecovision_export/best_model.pth`) classifying uploaded or camera-captured images across **6 core TrashNet streams**: `cardboard`, `glass`, `metal`, `paper`, `plastic`, `trash` (`89.18%` held-out test accuracy on TrashNet; see [docs/MODEL_ACCURACY_DIAGNOSTIC.md](docs/MODEL_ACCURACY_DIAGNOSTIC.md) for real-world scope & limitations).
- **Integrated 11-Category Platform & V2 Pipeline:** All 11 categories (`cardboard`, `glass`, `metal`, `paper`, `plastic`, `trash`, `organic`, `e_waste`, `textile`, `battery`, `rubber`) are integrated across the UI, Knowledge Centre, Impact Calculator, backend taxonomy (`ml/src/v2/taxonomy.py`), and V2 training pipeline (`ml/src/v2/`). Categories `6–10` remain honestly badged **`Awaiting V2 Model`** until verified V2 Stage A + Stage B weights are trained and integrated.
- **ML Integration Handoff Guide:** See [docs/CLAUDE_ML_INTEGRATION_GUIDE.md](docs/CLAUDE_ML_INTEGRATION_GUIDE.md) and [PROJECT_STATE.md](PROJECT_STATE.md) for full architecture, schemas, preprocessing contracts, and V2 integration rules.

All live predictions come strictly from real PyTorch inference—never simulated or mocked outputs.

---

## Technology Stack

- **Machine Learning:** Python 3.11+, PyTorch, Torchvision (`mobilenet_v3_large` V1 classifier; two-stage `fasterrcnn_mobilenet_v3_large_fpn` + 11-class crop classifier for V2), Pillow, NumPy, Scikit-learn, Matplotlib
- **Backend:** Python, FastAPI, Uvicorn, Pydantic
- **Frontend:** React 18, Vite 7, React Router DOM, Tailwind CSS 3 (permanent Emerald Forest dark theme), Recharts, Lucide React, jsPDF
- **Demonstration:** Gradio (`gradio_demo/`)
- **Optional Cloud Configs (Paused Pending V2):** Vercel (`frontend/vercel.json`), Render (`render.yaml`)

---

## Project Structure

```text
EcoVision-AI/
  ml/
    notebooks/      # Kaggle training notebooks (V1 & V2)
    dataset/
      v2_eval_holdout/  # Preserved 150-scene / 714-box independent holdout manifest
      v2_prepared/      # Leakage-free V2 Stage A & Stage B split manifests
    src/            # V1 training/eval + diagnose_pipeline.py + v2/ two-stage pipeline
    models/
      ecovision_export/ # Preserved V1 MobileNetV3-Large checkpoint & evaluation artifacts
      v2/               # Reserved target folder for trained V2 checkpoints
    tests/          # V2 pipeline & leakage tests (test_v2_pipeline.py)
  backend/
    app/
      routes/       # FastAPI routes (GET /api/health, POST /api/predict)
      services/     # WasteInferenceService & secure HTTPS model provisioning
      schemas/      # Pydantic request/response schemas
      config.py     # Settings & taxonomy sync from ml/src/v2/taxonomy.py
      main.py       # FastAPI entry point
    requirements.txt
    runtime.txt
    .env.example
  frontend/         # React + Vite + Tailwind CSS Emerald Forest dark dashboard
    .env.example
    package.json
  gradio_demo/      # Standalone Gradio demonstration app
  docs/             # Architecture, dataset audits, UI audit, Claude ML integration guide
  README.md
  PROJECT_STATE.md
  render.yaml
  .gitignore
```

---

## Setup & Running Locally (After Extracting ZIP or Cloning)

### Prerequisites
- **Python 3.11+** (tested with 3.11 / 3.12)
- **Node.js 18+** and `npm`
- **V1 Model Artifacts** present in `ml/models/ecovision_export/` (`best_model.pth`, `class_names.json`, `model_config.json`) — included in the Claude-ready full-stack export ZIP.

### 1. Start the Backend (FastAPI)

From the project root (`EcoVision-AI/`):

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

*(Linux/macOS: `source .venv/bin/activate` before `pip install` and `uvicorn`.)*

Verify backend readiness & V1 model status:
- Health endpoint: `GET http://localhost:8000/api/health`
- Interactive OpenAPI docs: `http://localhost:8000/docs`

### 2. Start the Frontend (React + Vite)

In a separate terminal from the project root:

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

*(Linux/macOS: `cp .env.example .env`.)*

Open `http://localhost:5173` in your browser. Verify production bundling anytime with `npm run build`.

### 3. Run ML Tests & Gradio Demo (Optional)

```powershell
# From project root (using backend venv or Python env with torch/torchvision installed)
python -m unittest discover -s ml/tests -v

# Standalone Gradio demo
cd gradio_demo
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

---

## Dataset Attribution

- **Original TrashNet Dataset (V1):** Gary Thung and Mindy Yang (Stanford CS 229), <https://github.com/garythung/trashnet>, **MIT License** (`Copyright (c) 2017 Gary Thung`).
- **V2 Verified Sources:** See [docs/EXPANDED_DATASET_RESEARCH.md](docs/EXPANDED_DATASET_RESEARCH.md) and [docs/V2_DATASET_PREPARATION.md](docs/V2_DATASET_PREPARATION.md) for license verification and attributions (`RealWaste`, `TACO`, `GIZ E-Waste`, `XBAT+ RGB`, `Open Images V7 CC-BY`, `Wikimedia Batteries`).
