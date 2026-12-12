# Alzheimer's MRI Stage Classifier

An end-to-end deep learning web application for 4-class brain MRI dementia-stage classification using a fine-tuned **EfficientNetB0** model (`TensorFlow/Keras`), served via a **Python FastAPI** backend and a **React + Vite + Tailwind CSS** frontend.

> **Medical Disclaimer & Experimental Use Notice:** This project is strictly an academic deep-learning research prototype. It is **NOT** a clinically validated medical device or diagnostic tool and must **never** be used for medical diagnosis, screening, or clinical decision-making.

---

## Project Objective

The objective of this project is to classify 2D brain MRI slices into four cognitive/dementia stages while enforcing strict data-leakage safeguards during model training and serving exact preprocessing parity during web inference.

### Four Classification Categories

| Index | Class Name | Description |
| :---: | :--- | :--- |
| `0` | `NonDemented` | Brain MRI slice showing no dementia-stage classification pattern |
| `1` | `VeryMildDemented` | Very mild cognitive impairment-associated MRI pattern |
| `2` | `MildDemented` | Mild dementia-stage MRI pattern |
| `3` | `ModerateDemented` | Moderate dementia-stage MRI pattern |

---

## Dataset Description

The models were trained and evaluated on the Alzheimer's Brain MRI dataset (`OriginalDataset` + `AugmentedAlzheimerDataset`), audited directly in the training pipeline (`results/dataset_audit_report.json`):

- **Total Raw Files Audited:** `40,384` (`0` corrupted files)
- **`OriginalDataset`:** `6,400` grayscale (`L` mode) `176×208` scans
  - `NonDemented`: `3,200` (`50.0%`)
  - `VeryMildDemented`: `2,240` (`35.0%`)
  - `MildDemented`: `896` (`14.0%`)
  - `ModerateDemented`: `64` (`1.0%`)
- **`AugmentedAlzheimerDataset`:** `33,984` RGB images (`180×180` and `200×190`)
- **Leakage-Safe Splitting Policy:**
  - `AugmentedAlzheimerDataset` (`3.59%` unambiguous `pHash` parent linkage coverage, below the `95.0%` threshold) was **excluded** from training, validation, and testing to prevent silent train-to-test leakage. Instead, controlled on-the-fly augmentation was applied exclusively to the training pipeline.
  - All `6,400` deduplicated `OriginalDataset` scans were grouped into `163` visual similarity clusters using 64-bit perceptual hashing (`pHash`, Hamming distance ≤ 6) and Union-Find, then split via 7-fold `StratifiedGroupKFold`:
    - **Train:** `6,168` images (`3,090` NonDemented / `2,171` VeryMild / `853` Mild / `54` Moderate)
    - **Validation:** `116` images (`48` / `38` / `25` / `5`)
    - **Test:** `116` images (`62` / `31` / `18` / `5`)

---

## Model Architectures Compared

Three CNN architectures were trained and evaluated on the exact same untouched `OriginalDataset` test split (`224×224` RGB inputs):

1. **Custom CNN (From Scratch):** 4 convolutional blocks (`32 → 64 → 128 → 256` filters) with BatchNorm, ReLU, MaxPooling, progressive Dropout, GlobalAveragePooling2D, and Dense(`128`) head. Inputs rescaled to `[0.0, 1.0]`.
2. **ResNet50 (Transfer Learning):** ImageNet-pretrained backbone with a regularized GAP + Dense(`256`) head; two-stage training (head warmup at `lr = 1e-3`, followed by fine-tuning top 30 layers with `BatchNormalization` frozen at `lr = 1e-5`) using `resnet50.preprocess_input`.
3. **EfficientNetB0 (Transfer Learning — Packaged Inference Model):** ImageNet-pretrained backbone with the same two-stage protocol and `efficientnet.preprocess_input` (`[0, 255]` float32 RGB inputs fed into EfficientNetB0's internal `Rescaling` and `Normalization` layers).

---

## Experimental Results

Results measured on the **untouched 116-image Test Set** (`results/model_comparison.csv` and `results/evaluation_metrics.json`):

| Model | Val Macro F1 | Test Accuracy | Test Macro Precision | Test Macro Recall | Test Macro F1 | Test OvR ROC-AUC | Latency (ms/img) | Size (MB) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **EfficientNetB0** *(Deployed)* | 0.4327 | **66.38%** | **0.6909** | **0.6774** | **0.6799** | **0.8306** | 109.45 | 20.03 |
| **Custom CNN** *(Selected on Val)* | **0.5631** | 53.45% | 0.5710 | 0.5438 | 0.5049 | 0.8246 | **20.03** | **13.96** |
| **ResNet50** | 0.5267 | 55.17% | 0.6167 | 0.4411 | 0.4575 | 0.8125 | 74.29 | 206.73 |

### Visual Evaluation Artifacts (`results/`)

- `results/confusion_matrices.png` — Side-by-side test-set confusion matrices
- `results/roc_curves.png` — Multi-class One-vs-Rest ROC curves
- `results/training_curves.png` — Training and validation accuracy/loss curves
- `results/computational_comparison.png` — Training time, inference latency, and model size charts
- `results/prediction_demo_examples.png` — Sample test predictions with probability bars

---

## Technology Stack

- **Machine Learning / Inference:** TensorFlow / Keras (`efficientnetb0_best.keras`), NumPy, Pillow
- **Backend API:** Python, FastAPI, Uvicorn, Pydantic
- **Frontend UI:** React 18, Vite, Tailwind CSS, Lucide Icons

---

## Project Structure

```text
Alzheimers-MRI-Classifier/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py           # Paths, class names, IMG_SIZE, validation limits
│   │   ├── main.py             # FastAPI routes (/health, /metrics, /predict)
│   │   ├── model_service.py    # Keras EfficientNetB0 loader & inference runner
│   │   └── preprocessing.py    # Validation + exact training preprocessing parity
│   ├── tests/
│   │   └── test_preprocessing_and_api.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── models/
│   └── efficientnetb0_best.keras
├── results/
│   ├── computational_comparison.png
│   ├── confusion_matrices.png
│   ├── dataset_audit_report.json
│   ├── evaluation_metrics.json
│   ├── model_comparison.csv
│   ├── prediction_demo_examples.png
│   ├── roc_curves.png
│   └── training_curves.png
├── .gitignore
└── README.md
```

---

## Installation and Execution Instructions

### 1. Backend Setup (FastAPI + TensorFlow)

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:
- **Windows (PowerShell):** `.venv\Scripts\Activate.ps1`
- **macOS / Linux:** `source .venv/bin/activate`

Install dependencies and start the API server:

```bash
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- Health check: `GET http://127.0.0.1:8000/health`
- Evaluation metrics: `GET http://127.0.0.1:8000/metrics`
- Prediction endpoint: `POST http://127.0.0.1:8000/predict` (`multipart/form-data` with field `file`)

### 2. Frontend Setup (React + Vite + Tailwind CSS)

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests to `http://127.0.0.1:8000`.

### 3. Running Backend Tests

```bash
cd backend
pytest -v
```

---

## Limitations & Medical Disclaimer

1. **No Patient-Independent Evaluation:** The source dataset does not include patient or subject identifiers. Perceptual-hash (`pHash`) grouping only approximates 2D slice similarity and cannot guarantee subject-level separation; therefore, patient-independent generalization is **not** claimed.
2. **Class Imbalance & Small Test Split:** `ModerateDemented` contains only `64` original images (`5` in validation and `5` in test), and the leakage-safe test split totals `116` images.
3. **2D Slice Scope:** Inference operates on single 2D MRI image slices (`224×224` RGB), not 3D volumetric DICOM/NIfTI neuroimaging studies.
4. **Medical Disclaimer:** This software is provided strictly for educational and research demonstration purposes. It is **not** approved by any regulatory body and must **not** be used for clinical diagnosis, prognosis, or patient care.
