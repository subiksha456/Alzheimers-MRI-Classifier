"""Configuration constants for the Alzheimer's MRI Classifier backend."""

from __future__ import annotations

import os
import tempfile
from pathlib import Path

# Ensure TensorFlow/Keras has a readable/writable KERAS_HOME even in restricted environments
if "KERAS_HOME" not in os.environ:
    default_keras_json = Path.home() / ".keras" / "keras.json"
    try:
        if default_keras_json.exists():
            default_keras_json.read_text(encoding="utf-8")
    except OSError:
        os.environ["KERAS_HOME"] = str(Path(tempfile.gettempdir()) / "alzheimers_keras_home")

BASE_DIR = Path(__file__).resolve().parents[2]
MODEL_PATH = Path(
    os.getenv("MODEL_PATH", str(BASE_DIR / "models" / "efficientnetb0_best.keras"))
)
RESULTS_DIR = Path(os.getenv("RESULTS_DIR", str(BASE_DIR / "results")))

# Exact class order from the training notebook (Section 2 & Section 4)
CLASS_NAMES: list[str] = [
    "NonDemented",
    "VeryMildDemented",
    "MildDemented",
    "ModerateDemented",
]

# Exact input dimensions from the training notebook (Section 4: IMG_SIZE = (224, 224))
IMG_SIZE: tuple[int, int] = (224, 224)

# Accepted image extensions & MIME types (matching notebook VALID_IMAGE_EXTS)
VALID_IMAGE_EXTS: set[str] = {".jpg", ".jpeg", ".png", ".bmp", ".tif", ".tiff"}
VALID_MIME_TYPES: set[str] = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/bmp",
    "image/x-ms-bmp",
    "image/tiff",
    "application/octet-stream",
}

MAX_FILE_SIZE_BYTES: int = 15 * 1024 * 1024  # 15 MB

MODEL_NAME = "EfficientNetB0"

DISCLAIMER = (
    "Experimental academic prototype only. This application is NOT a medical "
    "diagnostic tool and must NOT be used for clinical decision-making."
)

DEFAULT_CORS_ORIGINS: list[str] = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]


def get_cors_origins() -> list[str]:
    """Return allowed CORS origins from CORS_ORIGINS env var or defaults."""
    raw = os.getenv("CORS_ORIGINS", "")
    if raw.strip():
        return [origin.strip() for origin in raw.split(",") if origin.strip()]
    return DEFAULT_CORS_ORIGINS


def get_cors_origin_regex() -> str | None:
    """Return optional CORS origin regex from CORS_ORIGIN_REGEX env var."""
    raw = os.getenv("CORS_ORIGIN_REGEX", "").strip()
    return raw or None
