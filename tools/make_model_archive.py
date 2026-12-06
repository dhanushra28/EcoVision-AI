"""Create deploy_artifacts/ecovision_export.zip from the included V1 model (read-only on the model).

    python tools/make_model_archive.py
"""
import hashlib, zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
source = root / "ml" / "models" / "ecovision_export"
EXPECTED = "d002873f43a9c6af0db3eb23529a085f659cd121cef5811ba49ae3f62ab03e62"
if hashlib.sha256((source / "best_model.pth").read_bytes()).hexdigest() != EXPECTED:
    raise SystemExit("STOP: best_model.pth is not the expected V1 model.")
target = root / "deploy_artifacts" / "ecovision_export.zip"
target.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED) as archive:
    for name in ("best_model.pth", "class_names.json", "model_config.json"):
        archive.write(source / name, name)
print("Created", target)
