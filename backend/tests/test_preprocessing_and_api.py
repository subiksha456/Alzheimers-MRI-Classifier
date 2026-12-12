"""Tests for MRI image validation, preprocessing parity, and API error handling."""

from __future__ import annotations

from io import BytesIO
from pathlib import Path
import sys

import numpy as np
from fastapi import HTTPException, UploadFile
from PIL import Image
import pytest

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.config import CLASS_NAMES, IMG_SIZE  # noqa: E402
from app.main import get_evaluation_metrics, health_check, model_service, predict_mri  # noqa: E402
from app.model_service import ModelNotReadyError  # noqa: E402
from app.preprocessing import ImageValidationError, validate_and_preprocess_image  # noqa: E402


def _make_png_bytes(mode: str = "L", size: tuple[int, int] = (176, 208)) -> bytes:
    arr = np.full((size[1], size[0]), 128, dtype=np.uint8)
    if mode == "RGB":
        arr = np.stack([arr, arr, arr], axis=-1)
    img = Image.fromarray(arr, mode=mode)
    buf = BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_grayscale_mri_preprocesses_to_rgb_224_float32() -> None:
    raw = _make_png_bytes(mode="L", size=(176, 208))
    res = validate_and_preprocess_image(raw, filename="scan.png", content_type="image/png")

    assert res.original_width == 176
    assert res.original_height == 208
    assert res.original_mode == "L"
    assert res.batch_tensor.shape == (1, IMG_SIZE[0], IMG_SIZE[1], 3)
    assert res.batch_tensor.dtype == np.float32
    assert np.isclose(res.batch_tensor.min(), 128.0)
    assert np.isclose(res.batch_tensor.max(), 128.0)


def test_rejects_empty_and_corrupted_uploads() -> None:
    with pytest.raises(ImageValidationError, match="empty"):
        validate_and_preprocess_image(b"", filename="empty.png", content_type="image/png")

    with pytest.raises(ImageValidationError, match="Invalid or corrupted"):
        validate_and_preprocess_image(b"not-an-image", filename="bad.png", content_type="image/png")


def test_rejects_unsupported_extension() -> None:
    raw = _make_png_bytes()
    with pytest.raises(ImageValidationError, match="Unsupported file extension"):
        validate_and_preprocess_image(raw, filename="scan.pdf", content_type="application/pdf")


def test_health_and_metrics_endpoints() -> None:
    health_body = health_check()
    assert health_body["classes"] == CLASS_NAMES
    assert health_body["input_size"] == [224, 224]
    assert "NOT a medical diagnostic" in health_body["disclaimer"]

    metrics_body = get_evaluation_metrics()
    assert "EfficientNetB0" in metrics_body["evaluation_metrics"]["test_metrics"]


def test_predict_returns_503_when_model_unloaded_without_fake_predictions(monkeypatch) -> None:
    monkeypatch.setattr(model_service, "model", None)
    monkeypatch.setattr(model_service, "load_error", "TensorFlow unavailable in test env")

    raw = _make_png_bytes()
    preprocessed = validate_and_preprocess_image(raw, filename="test_mri.png", content_type="image/png")

    with pytest.raises(ModelNotReadyError, match="TensorFlow unavailable"):
        model_service.predict(preprocessed, filename="test_mri.png")

    upload = UploadFile(file=BytesIO(raw), filename="test_mri.png")
    coro = predict_mri(file=upload)
    with pytest.raises(HTTPException) as exc_info:
        coro.send(None)
    coro.close()

    assert exc_info.value.status_code == 503
    assert "TensorFlow unavailable" in exc_info.value.detail


def test_unrelated_images_flagged_as_insufficient_data(monkeypatch) -> None:
    class _DummyModel:
        def predict(self, batch, verbose=0):  # noqa: ARG002
            raise AssertionError("Model should not run on non-MRI images")

    monkeypatch.setattr(model_service, "model", _DummyModel())
    monkeypatch.setattr(model_service, "load_error", None)

    # 1. Colorful photo (e.g., yellow flower on blue sky)
    color_arr = np.zeros((208, 176, 3), dtype=np.uint8)
    color_arr[:, :, 2] = 220
    color_arr[40:160, 40:140] = [245, 210, 20]
    buf = BytesIO()
    Image.fromarray(color_arr, mode="RGB").save(buf, format="PNG")
    prep_color = validate_and_preprocess_image(buf.getvalue(), filename="flower.png", content_type="image/png")
    assert prep_color.is_plausible_mri is False

    res_color = model_service.predict(prep_color, filename="flower.png")
    assert res_color["status"] == "insufficient_data"
    assert res_color["is_valid_mri"] is False
    assert res_color["predicted_class"] == "InsufficientData"
    assert res_color["display_label"] == "None / Insufficient Data"
    assert res_color["probabilities"] is None

    # 2. Uniform / blank grayscale image
    prep_blank = validate_and_preprocess_image(_make_png_bytes(mode="L"), filename="blank.png", content_type="image/png")
    assert prep_blank.is_plausible_mri is False


def test_mri_like_slice_passes_plausibility() -> None:
    y, x = np.ogrid[:208, :176]
    brain = ((x - 88) / 55) ** 2 + ((y - 104) / 75) ** 2 <= 1
    ventricles = ((x - 88) / 14) ** 2 + ((y - 104) / 22) ** 2 <= 1
    arr = np.zeros((208, 176), dtype=np.uint8)
    arr[brain] = 165
    arr[ventricles] = 35
    buf = BytesIO()
    Image.fromarray(arr, mode="L").save(buf, format="PNG")

    prep = validate_and_preprocess_image(buf.getvalue(), filename="brain_slice.png", content_type="image/png")
    assert prep.is_plausible_mri is True
    assert prep.insufficiency_reason is None


def test_tinted_mri_screenshot_passes_plausibility() -> None:
    y, x = np.ogrid[:208, :176]
    brain = ((x - 88) / 55) ** 2 + ((y - 104) / 75) ** 2 <= 1
    ventricles = ((x - 88) / 14) ** 2 + ((y - 104) / 22) ** 2 <= 1
    gray = np.zeros((208, 176), dtype=np.uint8)
    gray[brain] = 165
    gray[ventricles] = 35
    # Simulate a slight cool display tint common in OS screenshots
    rgb = np.stack(
        [
            np.clip(gray.astype(np.int16), 0, 255),
            np.clip(gray.astype(np.int16) + 14, 0, 255),
            np.clip(gray.astype(np.int16) + 15, 0, 255),
        ],
        axis=-1,
    ).astype(np.uint8)
    buf = BytesIO()
    Image.fromarray(rgb, mode="RGB").save(buf, format="PNG")

    prep = validate_and_preprocess_image(buf.getvalue(), filename="mri_screenshot.png", content_type="image/png")
    assert prep.is_plausible_mri is True
    assert prep.insufficiency_reason is None
