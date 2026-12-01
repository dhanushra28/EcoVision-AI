# EcoVision AI — Standalone Gradio Demo

Standalone Gradio demonstration powered by the exported MobileNetV3-Large checkpoint in `../ml/models/ecovision_export/`.

## Run Locally

```powershell
cd gradio_demo
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Open `http://127.0.0.1:7860` in your browser.
