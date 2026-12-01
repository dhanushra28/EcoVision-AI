# EcoVision AI — Dataset Research Report

> **Milestone:** Milestone 1 — Dataset Research  
> **Scope:** Primary-source verification of TrashNet, suitability evaluation for our initial 6-class MobileNetV3 model, and evaluation of openly licensed organic waste dataset alternatives.  
> **Policy:** No datasets were downloaded and no models were trained during this research phase. Verified primary-source facts are explicitly separated from unverified or third-party claims.

---

## 1. Original TrashNet Dataset Verification

### 1.1 Source & Attribution (Verified from Official Repository)
- **Official Repository:** <https://github.com/garythung/trashnet>
- **Official Dataset Mirror Linked in Repo `README.md`:** <https://huggingface.co/datasets/garythung/trashnet>
- **Authors:** Gary Thung and Mindy Yang (Stanford CS 229, Autumn 2016–2017)
- **Associated Technical Report:** *Classification of Trash for Recyclability Status* (<https://cs229.stanford.edu/proj2016/report/ThungYang-ClassificationOfTrashForRecyclabilityStatus-report.pdf>)
- **Requested Attribution (from `README.md`):** *"If you are using the dataset, please give a citation of this repository."*

### 1.2 License Verification (Verified from Actual `LICENSE` File)
Checked directly against `https://github.com/garythung/trashnet/blob/master/LICENSE`:
- **SPDX License:** **MIT License**
- **Copyright Holder:** `Copyright (c) 2017 Gary Thung`
- **Verified Permissions:** Permission is granted, free of charge, to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software and associated documentation files, subject to including the copyright notice and permission notice in all copies or substantial portions. Provided "AS IS" without warranty.
- **License Assessment:** Clean, permissive, and compatible with open-source portfolios, academic research, Kaggle training, and commercial deployment—provided Gary Thung's MIT copyright/permission notice and repository citation are preserved in our attribution/docs.

### 1.3 Verified Categories & Image Counts
Verified identically across both `garythung/trashnet/README.md` and the repository's full index file (`data/one-indexed-files.txt`, 2,527 lines):

| Class ID (`one-indexed-files.txt`) | Original TrashNet Class | Image Count | Share of Dataset |
| :---: | :--- | :---: | :---: |
| 1 | `glass` | 501 | 19.83% |
| 2 | `paper` | 594 | 23.51% |
| 3 | `cardboard` | 403 | 15.95% |
| 4 | `plastic` | 482 | 19.07% |
| 5 | `metal` | 410 | 16.22% |
| 6 | `trash` | 137 | 5.42% |
| **—** | **Total** | **2,527** | **100.00%** |

> **Note on third-party mirrors:** Some Kaggle reposts (e.g., `asdasdasasdas/garbage-classification`) list 2,467 images with slightly lower per-class counts. The official `garythung/trashnet` repository contains **2,527 images**. Always pull from the official GitHub/Hugging Face source rather than undocumented Kaggle mirrors.

### 1.4 Dataset Collection & Technical Properties (Verified from `README.md` & `data/`)
- **Capture Setup:** Individual waste items photographed on a **white posterboard** under sunlight and/or indoor room lighting using Apple iPhone 7 Plus, iPhone 5S, and iPhone SE.
- **Resolution & Size:** `data/dataset-resized.zip` (~42.8 MB) provides all 2,527 images resized to **512 × 384** pixels. (Original high-res images are ~3.5 GB via Google Drive link noted in the repo.)
- **Existing Split Files in `data/`:** Includes `one-indexed-files.txt`, `zero-indexed-files.txt`, and `one-indexed-files-notrash_{train,val,test}.txt` (note that the `notrash` split files exclude the `trash` class, so we should generate our own stratified 6-class split).

---

## 2. Suitability Evaluation for Our First Model

**Proposed Initial Classes:** `Cardboard`, `Glass`, `Metal`, `Paper`, `Plastic`, `Trash / Other`

### 2.1 Strengths
1. **Exact 1:1 Class Alignment:** TrashNet's 6 classes (`cardboard`, `glass`, `metal`, `paper`, `plastic`, `trash`) map directly onto our proposed initial 6 classes without relabeling or merging incompatible sources.
2. **Verified MIT License:** Eliminates legal ambiguity and allows clean attribution without share-alike or non-commercial constraints.
3. **Ideal Scale for MobileNetV3 Baseline:** At 2,527 images (~42.8 MB resized), MobileNetV3 transfer learning trains rapidly on Kaggle's free GPU tier, enabling fast iteration on splits, augmentations, and calibration.
4. **Original Photography Provenance:** Images were captured directly by the authors (not web-scraped), avoiding third-party stock-photo copyright risks.

### 2.2 Limitations & Risks
1. **Severe Class Imbalance (`trash` = 137 images vs `paper` = 594 images):**
   - Ratio is **4.34:1**. On a standard 70/15/15 split, `trash` would only have ~20 validation and ~21 test images, making `Trash / Other` precision/recall noisy and prone to majority-class bias.
   - **Mitigation:** Stratified splitting, class-weighted cross-entropy loss, targeted augmentation for minority classes, and reporting macro-F1 alongside per-class metrics.
2. **Domain Shift (White Posterboard Bias):**
   - TrashNet images have clean, uniform white backgrounds and single centered objects. Real-world user photos (kitchen counters, bins, grass, cluttered tables, shadows) may cause accuracy drops.
   - **Mitigation:** Apply strong MobileNetV3 training augmentations (RandomResizedCrop, ColorJitter, RandomRotation, RandomHorizontalFlip, perspective/blur) and explicitly disclose this limitation in model cards/UI.
3. **No `Organic` Class in TrashNet:**
   - TrashNet's 6th class is `trash` (non-recyclable general waste such as wrappers/foam/miscellaneous items), not food or organic waste.
   - **Alignment Note:** Milestone 0 placeholder configs (`backend/app/config.py`, `frontend/src/data/categories.js`, `README.md`) currently list `Organic`. Once we lock our v1 model class schema in Milestone 2, those labels will be updated to match the actual trained model's `class_names.json` (zero mismatch between model outputs and UI labels).

**Conclusion:** TrashNet is **highly suitable for our initial baseline model (v1)** with the proposed 6 classes (`Cardboard`, `Glass`, `Metal`, `Paper`, `Plastic`, `Trash / Other`), provided we address the `trash` imbalance and posterboard domain shift.

---

## 3. Research on Openly Licensed Organic Waste Datasets (Future `Organic` Expansion)

If we later decide to replace `Trash / Other` with `Organic` (or build a v2 model trained on more realistic backgrounds), here is the verification status of candidate datasets:

### 3.1 Primary-Source Verified Candidate: **RealWaste (UCI Machine Learning Repository)**
- **Source URL:** <https://archive.ics.uci.edu/dataset/908/realwaste> (DOI: `10.24432/C5SS4G`)
- **Authors / Citation:** Sam Single, Saeid Iranmanesh, and Raad Raad (2023), *"RealWaste: A Novel Real-Life Data Set for Landfill Waste Classification Using Deep Learning"*, *Information*.
- **License (Verified on UCI Dataset Page):** **Creative Commons Attribution 4.0 International (CC BY 4.0)** — *"allows for the sharing and adaptation of the datasets for any purpose, provided that the appropriate credit is given."*
  - *(Caution: Some secondary search summaries/derived pages mention CC BY-NC-SA 4.0; verify the downloaded archive's bundled license text before any commercial use, though the official UCI record states CC BY 4.0.)*
- **Verified Classes & Counts (4,752 total images, `524 × 524` resolution, captured at Whyte's Gully Waste and Resource Recovery facility):**
  - `Cardboard`: 461
  - `Food Organics`: **411**
  - `Glass`: 420
  - `Metal`: 790
  - `Miscellaneous Trash`: 495
  - `Paper`: 500
  - `Plastic`: 921
  - `Textile Trash`: 318
  - `Vegetation`: **436**
- **Assessment for `Organic` Expansion:** **Best openly licensed candidate.** It provides **847 organic images** (`411 Food Organics + 436 Vegetation`) captured in real-world waste-reception conditions, plus all 5 recyclable classes (`Cardboard`, `Glass`, `Metal`, `Paper`, `Plastic`). It can support a v2 model with `Organic` or serve as real-background domain adaptation data.

### 3.2 Other Candidate Datasets (Verified Limitations / Unverified Provenance)

| Dataset | Source | License Status (Verified vs Unverified) | Organic Coverage | Recommendation |
| :--- | :--- | :--- | :--- | :--- |
| **TACO** | <https://github.com/pedropro/TACO> | **Verified MIT License** (`Copyright (c) 2019 Pedro F. Proença`) in repo `LICENSE` | Small `Food waste` / bio subset among 28 categories (1,500 outdoor scenes) | **Not ideal for v1 classification:** Designed for object detection/segmentation in street scenes; requires bounding-box cropping and has sparse organic samples. |
| **TrashBox** | <https://github.com/nikhilvenkatkumsetty/TrashBox> | **Unverified / No `LICENSE` file** in GitHub repo (only `CITATION.cff` requesting IEEE paper citation; ignore third-party mirrors claiming CC BY 4.0) | **None** (7 classes: Medical, E-Waste, Plastic, Paper, Metal, Glass, Cardboard) | **Do not use:** Missing primary license file and lacks Organic class. |
| **Waste Classification Data** (`techsash`) | Kaggle (`techsash/waste-classification-data`) | **Unverified image provenance:** Listed on Kaggle / `waste-datasets-review` as **CC BY-SA 4.0**, **but** images were web-scraped from Google Search | Binary (`Organic` vs `Recyclable`, ~25k total images) | **Caution / Avoid for v1:** Web-scraped images carry unclear upstream copyrights despite CC BY-SA 4.0 tag, plus ShareAlike obligations. |
| **Garbage Classification 12-Class** (`mostafaabla`) | Kaggle (`mostafaabla/garbage-classification`) | **Unverified image provenance:** Listed under **ODbL** with web-scraped images; individual image rights remain with original owners | `biological` class (~985–1,500+ images reported on mirrors; exact primary file not downloaded) | **Caution / Avoid:** Mixed web-scraped provenance and unclear downstream licensing. |

---

## 4. Attribution & Compliance Checklist
- **If using TrashNet (v1):**
  - Include Gary Thung's MIT copyright and permission notice in `docs/` and model documentation.
  - Cite `garythung/trashnet` (Gary Thung & Mindy Yang, Stanford CS 229).
- **If adding RealWaste (v2 / Organic expansion):**
  - Credit Single, S., Iranmanesh, S., & Raad, R. (2023), UCI Machine Learning Repository (`DOI: 10.24432/C5SS4G`) under CC BY 4.0, and inspect the downloaded zip's bundled license file upon download.
