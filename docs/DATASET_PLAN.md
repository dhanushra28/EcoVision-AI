# EcoVision AI — Dataset Plan

> **Milestone:** Milestone 1 — Dataset Planning  
> **Selected v1 Training Dataset:** Original TrashNet (`garythung/trashnet`, MIT License)  
> **Target Model:** PyTorch MobileNetV3 Transfer Learning (trained on Kaggle Notebooks)

---

## 1. Initial Model (v1) Class Schema Decision

For our first trained model (v1), we will train directly on the **original TrashNet 6-class structure** (`2,527` images):

| Index | Dataset Folder | EcoVision v1 Label | Image Count | Notes |
| :---: | :--- | :--- | :---: | :--- |
| 0 | `cardboard` | **Cardboard** | 403 | Recyclable corrugated fiber |
| 1 | `glass` | **Glass** | 501 | Clear/colored bottles & jars |
| 2 | `metal` | **Metal** | 410 | Aluminum & steel cans/objects |
| 3 | `paper` | **Paper** | 594 | Dry paper products |
| 4 | `plastic` | **Plastic** | 482 | Bottles, containers, bags |
| 5 | `trash` | **Trash / Other** | 137 | Non-recyclable / residual items |

### Why TrashNet v1 First?
- **Cleanest Licensing:** Verified MIT License directly from `garythung/trashnet/LICENSE` with original author-photographed images (zero web-scraping copyright ambiguity).
- **Fast Baseline Iteration:** 2,527 images (`512 × 384` in `dataset-resized.zip`, ~42.8 MB) allow reproducible Kaggle GPU experiments in minutes.
- **Exact Label Integrity:** Every class maps 1:1 to a genuine ground-truth TrashNet folder without synthetic mixing.

> **Important Schema Sync Note (Deferred to Milestone 2/3):**  
> In Milestone 0, placeholder lists in `backend/app/config.py`, `frontend/src/data/categories.js`, and `README.md` listed `Organic` as the 6th class. Per Milestone 1 restrictions, backend and frontend files were **not** modified here. When integrating the trained v1 model in Milestone 2/3, we will update backend `WASTE_CATEGORIES` and frontend `categories.js` dynamically/explicitly to match the trained model's exported `class_names.json` (`Trash / Other`).

---

## 2. Data Acquisition & Storage Plan (For Next Execution Phase)

1. **Source:** Download `dataset-resized.zip` directly from the official `garythung/trashnet` GitHub repository (`data/dataset-resized.zip`) or its official Hugging Face dataset (`garythung/trashnet`) inside the Kaggle Notebook / local `ml/dataset/` cache.
2. **Git Hygiene:** Keep all downloaded archives and extracted images strictly inside `ml/dataset/` (already ignored in `.gitignore`). Never commit image files to Git.
3. **Integrity Checks (Pre-Training Script / Notebook Cell):**
   - Verify total file count equals `2,527` across the 6 folders (`403, 501, 410, 594, 482, 137`).
   - Verify all images decode cleanly in RGB (`Pillow` / `OpenCV`) with no corrupted files.
   - Check for exact duplicate image hashes (MD5/SHA256) before splitting to prevent train/val/test data leakage.

---

## 3. Splitting & Imbalance Strategy

### 3.1 Stratified Train / Validation / Test Split
Do **not** use `one-indexed-files-notrash_*.txt` (which omits `trash`). Instead, generate a deterministic, reproducible **stratified 70% / 15% / 15% split** (fixed random seed, e.g., `42`, saved as a split manifest CSV/JSON in `ml/src/` or `docs/`):
- **Train (~70%):** ~1,768 images (`trash` ≈ 96)
- **Validation (~15%):** ~379 images (`trash` ≈ 20)
- **Test (~15%):** ~380 images (`trash` ≈ 21)

### 3.2 Handling `Trash / Other` Class Imbalance (137 vs 594 images)
1. **Class-Weighted Cross-Entropy Loss:** Compute inverse-frequency weights on the training split only (`weight_c = N_train / (K * N_c)`), optionally smoothed (`sqrt`) if needed to prevent over-predicting `Trash / Other`.
2. **Data Augmentation (Training Set Only):**
   - `RandomResizedCrop(224, scale=(0.75, 1.0))`
   - `RandomHorizontalFlip(p=0.5)` and `RandomVerticalFlip(p=0.2)`
   - `RandomRotation(degrees=20)`
   - `ColorJitter(brightness=0.25, contrast=0.25, saturation=0.2, hue=0.05)` (crucial to reduce white-posterboard lighting/color overfitting)
   - ImageNet normalization (`mean=[0.485, 0.456, 0.406]`, `std=[0.229, 0.224, 0.225]`) matching Torchvision `MobileNet_V3_Large_Weights` / `MobileNet_V3_Small_Weights`.
3. **Evaluation Metrics:**
   - **Macro-F1 Score** (primary model selection metric alongside validation accuracy, because `Trash / Other` is only 5.4% of samples)
   - Per-class Precision, Recall, F1 (`sklearn.metrics.classification_report`)
   - Normalized & raw Confusion Matrix (`matplotlib` + `seaborn`) saved to `docs/`

---

## 5. Implemented Training Pipeline & Export Procedure (Milestone 2)

The data preparation, training, evaluation, and export pipeline is implemented under `ml/src/` and orchestrated in `ml/notebooks/ecovision_training.ipynb`:

| Module | Responsibility |
| :--- | :--- |
| `ml/src/preprocessing.py` | Image validation (`validate_image_file`), EXIF-safe RGB loading, `224 × 224` deterministic eval transforms, and training augmentations with ImageNet normalization |
| `ml/src/split_data.py` | Directory audit, SHA-256 duplicate detection, exclusion logging, deterministic `70/15/15` stratified splitting (`seed=42`), and zero-leakage assertions |
| `ml/src/dataset.py` | `TrashNetDataset`, training-only inverse-frequency class weights (`compute_class_weights`), and reproducible `DataLoader` builders |
| `ml/src/model.py` | Torchvision `mobilenet_v3_large` (`MobileNet_V3_Large_Weights.DEFAULT`), 6-class head replacement, stage-wise freeze/unfreeze, CPU/CUDA auto-selection, checkpoint I/O |
| `ml/src/train.py` | Two-stage training (`Stage1_Head`: 8 epochs @ `lr=1e-3`; `Stage2_FineTune`: 12 epochs, last 6 blocks @ `backbone_lr=5e-5`, `head_lr=2e-4`), `ReduceLROnPlateau`, early stopping (`patience=5`), artifact exporter |
| `ml/src/evaluate.py` | Test-set evaluation, classification report, Macro-F1, overall accuracy, training curves, and two-panel `confusion_matrix.png` |
| `ml/src/predict.py` | `WasteClassifier` single-image inference class matching training normalization |

### Kaggle Export Artifacts (`/kaggle/working/ecovision_export/`)
1. `best_model.pth` — Model weights + architecture/class/normalization metadata
2. `class_names.json` — Ordered class list and display labels
3. `model_config.json` — Architecture and preprocessing configuration
4. `evaluation_metrics.json` — Held-out test accuracy, Macro-F1, per-class metrics, confusion matrix
5. `confusion_matrix.png` — Raw counts and row-normalized recall heatmaps
6. `training_history.json` — Per-epoch training/validation loss, accuracy, Macro-F1, and learning rate

All model weights (`*.pth`) and datasets remain excluded from Git via `.gitignore`.

---

## 4. Future Expansion Plan: Supporting `Organic` (v2 Roadmap)

Once v1 is trained, integrated, and deployed end-to-end:
1. **Target Dataset for `Organic` & Real-World Generalization:** **RealWaste** (<https://archive.ics.uci.edu/dataset/908/realwaste>, UCI ID 908, **CC BY 4.0**, 4,752 real landfill images).
2. **Proposed v2 Mapping:**
   - Merge `Food Organics` (411) + `Vegetation` (436) → **`Organic` (847 images)**.
   - Combine RealWaste's `Cardboard` (461), `Glass` (420), `Metal` (790), `Paper` (500), `Plastic` (921) with TrashNet's corresponding classes (preserving source tracking so train/val/test splits remain leak-free).
   - Either keep `Trash / Other` (`TrashNet trash` + `RealWaste Miscellaneous Trash` + `Textile Trash`) as a 7th class OR transition to the 6-class `Organic` schema depending on product requirements.
3. **License Compliance:** Preserve both MIT attribution (TrashNet) and CC BY 4.0 attribution (RealWaste) in `README.md` and `docs/`.
