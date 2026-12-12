"""FastAPI application for Alzheimer's MRI Stage Classification."""

from __future__ import annotations

import json
import logging
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from .config import (
    CLASS_NAMES,
    DISCLAIMER,
    IMG_SIZE,
    MODEL_NAME,
    RESULTS_DIR,
    get_cors_origin_regex,
    get_cors_origins,
)
from .model_service import ModelNotReadyError, MRIModelService
from .preprocessing import ImageValidationError, validate_and_preprocess_image

logger = logging.getLogger("alzheimers_api")
logging.basicConfig(level=logging.INFO)

model_service = MRIModelService()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Attempt to load the trained EfficientNetB0 model on startup."""
    loaded = model_service.load()
    if loaded:
        logger.info("Loaded %s model from %s", MODEL_NAME, model_service.model_path)
    else:
        logger.warning("Model not loaded on startup: %s", model_service.load_error)
    yield


app = FastAPI(
    title="Alzheimer's MRI Stage Classification API",
    description=(
        "Experimental deep-learning inference API using EfficientNetB0 to classify "
        "2D brain MRI slices into four dementia stages. NOT for medical diagnosis."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_origins(),
    allow_origin_regex=get_cors_origin_regex(),
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/")
def root_info() -> dict[str, Any]:
    """Return basic service status and endpoint pointers."""
    return {
        "service": "Alzheimer's MRI Stage Classification API",
        "status": "ok" if model_service.is_loaded else "degraded",
        "health": "/health",
        "docs": "/docs",
    }


@app.get("/health")
def health_check() -> dict[str, Any]:
    """Return service health, model readiness, and preprocessing metadata."""
    return {
        "status": "ok" if model_service.is_loaded else "degraded",
        "model_loaded": model_service.is_loaded,
        "model_name": MODEL_NAME,
        "model_path": str(model_service.model_path),
        "load_error": model_service.load_error,
        "tensorflow_version": model_service.tf_version,
        "input_size": list(IMG_SIZE),
        "classes": CLASS_NAMES,
        "disclaimer": DISCLAIMER,
    }


@app.get("/metrics")
def get_evaluation_metrics() -> dict[str, Any]:
    """Serve saved experimental evaluation metrics and dataset audit summary."""
    eval_path = RESULTS_DIR / "evaluation_metrics.json"
    audit_path = RESULTS_DIR / "dataset_audit_report.json"

    if not eval_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Evaluation metrics file not found in results directory.",
        )

    with eval_path.open("r", encoding="utf-8") as f:
        evaluation_metrics = json.load(f)

    dataset_audit = None
    if audit_path.exists():
        with audit_path.open("r", encoding="utf-8") as f:
            dataset_audit = json.load(f)

    return {
        "evaluation_metrics": evaluation_metrics,
        "dataset_audit": dataset_audit,
        "disclaimer": DISCLAIMER,
    }


@app.post("/predict")
async def predict_mri(file: UploadFile = File(...)) -> dict[str, Any]:
    """Validate an uploaded MRI image and return 4-class stage probabilities."""
    if not model_service.is_loaded:
        raise HTTPException(
            status_code=503,
            detail=model_service.load_error or "Inference model is currently unavailable.",
        )

    file_bytes = await file.read()

    try:
        preprocessed = validate_and_preprocess_image(
            file_bytes=file_bytes,
            filename=file.filename,
            content_type=file.content_type,
        )
    except ImageValidationError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc

    try:
        return model_service.predict(
            preprocessed=preprocessed,
            filename=file.filename or "uploaded_mri",
        )
    except ModelNotReadyError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:  # noqa: BLE001
        logger.exception("Inference failure for file '%s'", file.filename)
        raise HTTPException(
            status_code=500,
            detail=f"Model inference failed: {exc}",
        ) from exc
