"""TensorFlow/Keras model loading and inference service."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import numpy as np

from .config import CLASS_NAMES, DISCLAIMER, IMG_SIZE, MODEL_NAME, MODEL_PATH
from .preprocessing import PreprocessedMRI


class ModelNotReadyError(RuntimeError):
    """Raised when inference is requested before a valid Keras model is loaded."""


class MRIModelService:
    """Manages lifecycle and prediction execution for the trained EfficientNetB0 model."""

    def __init__(self, model_path: Path = MODEL_PATH) -> None:
        self.model_path = Path(model_path)
        self.model: Any | None = None
        self.load_error: str | None = None
        self.tf_version: str | None = None
        self.keras_version: str | None = None

    @property
    def is_loaded(self) -> bool:
        return self.model is not None

    def load(self) -> bool:
        """Load the trained .keras model from disk without modifying or retraining it."""
        self.model = None
        self.load_error = None

        if not self.model_path.exists():
            self.load_error = f"Trained model file not found at '{self.model_path}'."
            return False

        try:
            import tensorflow as tf

            self.tf_version = getattr(tf, "__version__", None)
            self.keras_version = getattr(tf.keras, "__version__", None)
            self.model = tf.keras.models.load_model(str(self.model_path), compile=False)
            return True
        except Exception as exc:  # noqa: BLE001
            self.load_error = f"Failed to load Keras model: {exc}"
            self.model = None
            return False

    def _build_insufficient_response(
        self,
        preprocessed: PreprocessedMRI,
        filename: str,
        reason: str,
    ) -> dict[str, Any]:
        """Return an explicit insufficient-data response without guessing a stage."""
        return {
            "status": "insufficient_data",
            "is_valid_mri": False,
            "predicted_class": "InsufficientData",
            "display_label": "None / Insufficient Data",
            "confidence": None,
            "probabilities": None,
            "reason": reason,
            "class_order": CLASS_NAMES,
            "model_name": MODEL_NAME,
            "image_info": {
                "filename": filename,
                "original_width": preprocessed.original_width,
                "original_height": preprocessed.original_height,
                "original_mode": preprocessed.original_mode,
                "preprocessed_size": [IMG_SIZE[0], IMG_SIZE[1], 3],
            },
            "disclaimer": DISCLAIMER,
        }

    def predict(self, preprocessed: PreprocessedMRI, filename: str) -> dict[str, Any]:
        """Run 4-class inference on a preprocessed MRI tensor."""
        if not self.is_loaded:
            reason = self.load_error or "Model has not been loaded."
            raise ModelNotReadyError(reason)

        if not preprocessed.is_plausible_mri:
            return self._build_insufficient_response(
                preprocessed=preprocessed,
                filename=filename,
                reason=preprocessed.insufficiency_reason
                or "The uploaded image does not appear to be a valid 2D brain MRI scan.",
            )

        raw_probs = self.model.predict(preprocessed.batch_tensor, verbose=0)[0]
        probs = np.asarray(raw_probs, dtype=np.float64)

        if probs.shape != (len(CLASS_NAMES),):
            raise RuntimeError(
                f"Unexpected model output shape {probs.shape}; expected ({len(CLASS_NAMES)},)."
            )

        # Normalize only if floating-point drift causes sum slightly != 1.0
        prob_sum = float(np.sum(probs))
        if prob_sum > 0 and not np.isclose(prob_sum, 1.0, atol=1e-4):
            probs = probs / prob_sum

        pred_idx = int(np.argmax(probs))
        predicted_class = CLASS_NAMES[pred_idx]
        confidence = float(probs[pred_idx])

        if confidence < 0.28:
            return self._build_insufficient_response(
                preprocessed=preprocessed,
                filename=filename,
                reason="Insufficient diagnostic signal: model probabilities are near-uniform across all stages.",
            )

        prob_dict = {
            cls_name: round(float(probs[idx]), 6)
            for idx, cls_name in enumerate(CLASS_NAMES)
        }

        return {
            "status": "ok",
            "is_valid_mri": True,
            "predicted_class": predicted_class,
            "confidence": round(confidence, 6),
            "probabilities": prob_dict,
            "class_order": CLASS_NAMES,
            "model_name": MODEL_NAME,
            "image_info": {
                "filename": filename,
                "original_width": preprocessed.original_width,
                "original_height": preprocessed.original_height,
                "original_mode": preprocessed.original_mode,
                "preprocessed_size": [IMG_SIZE[0], IMG_SIZE[1], 3],
            },
            "disclaimer": DISCLAIMER,
        }
