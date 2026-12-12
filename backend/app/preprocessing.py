"""Image validation and preprocessing matching the training notebook pipeline."""

from __future__ import annotations

from dataclasses import dataclass
from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps, UnidentifiedImageError

from .config import IMG_SIZE, MAX_FILE_SIZE_BYTES, VALID_IMAGE_EXTS, VALID_MIME_TYPES


class ImageValidationError(ValueError):
    """Raised when an uploaded file fails image format, size, or integrity checks."""

    def __init__(self, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.status_code = status_code


@dataclass(frozen=True)
class PreprocessedMRI:
    """Validated and preprocessed MRI tensor plus original image metadata."""

    batch_tensor: np.ndarray
    original_width: int
    original_height: int
    original_mode: str


def apply_efficientnet_preprocess(batch_array: np.ndarray) -> np.ndarray:
    """Apply the exact EfficientNet preprocessing used during training.

    In the training notebook (Section 4 & Section 10):
      - Images are converted to 3-channel RGB, resized with bilinear interpolation to (224, 224),
        and converted to float32 in [0, 255].
      - `tf.keras.applications.efficientnet.preprocess_input` is applied to float32 [0, 255]
        because Keras EfficientNetB0 contains internal Rescaling & Normalization layers.
    """
    arr = np.asarray(batch_array, dtype=np.float32)
    try:
        import tensorflow as tf

        return np.asarray(
            tf.keras.applications.efficientnet.preprocess_input(arr),
            dtype=np.float32,
        )
    except ImportError:
        # Keras/TF efficientnet.preprocess_input is an identity pass on [0, 255] float32 RGB
        # because EfficientNetB0 includes internal Rescaling and Normalization layers.
        return arr


def validate_and_preprocess_image(
    file_bytes: bytes,
    filename: str | None = None,
    content_type: str | None = None,
) -> PreprocessedMRI:
    """Validate an uploaded MRI image and transform it to the model's exact input format."""
    if not file_bytes:
        raise ImageValidationError("Uploaded file is empty.", status_code=400)

    if len(file_bytes) > MAX_FILE_SIZE_BYTES:
        max_mb = MAX_FILE_SIZE_BYTES // (1024 * 1024)
        raise ImageValidationError(
            f"File exceeds the maximum allowed size of {max_mb} MB.",
            status_code=413,
        )

    if filename:
        ext = Path(filename).suffix.lower()
        if ext and ext not in VALID_IMAGE_EXTS:
            allowed = ", ".join(sorted(VALID_IMAGE_EXTS))
            raise ImageValidationError(
                f"Unsupported file extension '{ext}'. Allowed formats: {allowed}.",
                status_code=400,
            )

    if content_type and content_type.lower() not in VALID_MIME_TYPES:
        raise ImageValidationError(
            f"Unsupported content type '{content_type}'. Please upload a valid MRI image file.",
            status_code=400,
        )

    # First pass: verify file integrity without keeping the verified handle open
    try:
        with Image.open(BytesIO(file_bytes)) as img_check:
            img_check.verify()
    except (UnidentifiedImageError, OSError, SyntaxError, ValueError) as exc:
        raise ImageValidationError(
            "Invalid or corrupted image file. Please upload a valid brain MRI scan (JPG, PNG, BMP, or TIFF).",
            status_code=400,
        ) from exc

    # Second pass: decode, convert to RGB, and resize to (224, 224) with BILINEAR
    try:
        with Image.open(BytesIO(file_bytes)) as img:
            if getattr(img, "is_animated", False) and getattr(img, "n_frames", 1) > 1:
                raise ImageValidationError(
                    "Animated multi-frame images are not supported. Upload a single 2D MRI slice.",
                    status_code=400,
                )

            img = ImageOps.exif_transpose(img)
            original_width, original_height = img.size
            original_mode = img.mode

            if original_width < 16 or original_height < 16:
                raise ImageValidationError(
                    f"Image resolution ({original_width}x{original_height}) is too small for MRI analysis.",
                    status_code=400,
                )

            # Matches Section 10: img.convert("RGB").resize(IMG_SIZE, Image.Resampling.BILINEAR)
            rgb_img = img.convert("RGB").resize(IMG_SIZE, Image.Resampling.BILINEAR)
            img_array = np.asarray(rgb_img, dtype=np.float32)
    except ImageValidationError:
        raise
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise ImageValidationError(
            "Unable to decode uploaded image.",
            status_code=400,
        ) from exc

    batch = np.expand_dims(img_array, axis=0)
    preprocessed_batch = apply_efficientnet_preprocess(batch)

    return PreprocessedMRI(
        batch_tensor=preprocessed_batch,
        original_width=original_width,
        original_height=original_height,
        original_mode=original_mode,
    )
