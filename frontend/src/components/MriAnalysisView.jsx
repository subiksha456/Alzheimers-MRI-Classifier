import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileImage,
  HeartHandshake,
  Info,
  Loader2,
  Maximize2,
  RotateCcw,
  ScanSearch,
  UploadCloud,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { CATEGORIES, CATEGORY_MAP } from "../config/categories.js";

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".bmp", ".tif", ".tiff"];
const ZOOM_MIN = 1;
const ZOOM_MAX = 2.5;
const ZOOM_STEP = 0.25;

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function validateSelectedFile(file) {
  if (!file) {
    return "Please choose a brain MRI image to continue.";
  }
  const lowerName = file.name.toLowerCase();
  const hasSupportedExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  if (!hasSupportedExt) {
    return "This file format is not supported. Please upload a JPG, JPEG, PNG, BMP, or TIFF image.";
  }
  if (file.size === 0) {
    return "The selected file appears to be empty. Please choose a valid image.";
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "This image is too large. Please upload a file smaller than 15 MB.";
  }
  return null;
}

function toUserFriendlyError(status, detail) {
  if (status === 413) {
    return "This image is too large. Please upload a file smaller than 15 MB.";
  }
  if (status === 400) {
    return "We could not read this image. Please upload a valid JPG, JPEG, PNG, BMP, or TIFF brain MRI image.";
  }
  if (status === 503 || !status) {
    return "The analysis service is currently unavailable. Please verify the service status and try again.";
  }
  if (typeof detail === "string" && detail.trim() && !/tensorflow|keras|fastapi|uvicorn|model/i.test(detail)) {
    return detail;
  }
  return "Something went wrong while analyzing the image. Please try again.";
}

function CategoryComparisonChart({ probabilities, predictedClass }) {
  const width = 460;
  const height = 172;
  const labelWidth = 132;
  const barMaxWidth = 250;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Stage Comparison Chart
        </p>
        <span className="text-[11px] font-medium text-slate-400">Estimated Match (%)</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Comparison chart of model output probabilities across the four dataset categories"
        className="h-auto w-full"
      >
        {/* Reference grid lines at 0%, 25%, 50%, 75%, 100% */}
        {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
          const x = labelWidth + tick * barMaxWidth;
          return (
            <g key={tick}>
              <line x1={x} y1={8} x2={x} y2={144} stroke="#E2E8F0" strokeDasharray="3 3" strokeWidth="1" />
              <text
                x={x}
                y={160}
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="10"
                fontFamily="Inter, sans-serif"
              >
                {Math.round(tick * 100)}%
              </text>
            </g>
          );
        })}

        {CATEGORIES.map((category, idx) => {
          const raw = probabilities?.[category.key] ?? 0;
          const pct = Math.max(0, Math.min(100, raw * 100));
          const barW = Math.max(pct > 0 ? 3 : 0, (pct / 100) * barMaxWidth);
          const y = 16 + idx * 32;
          const isTop = predictedClass === category.key;

          return (
            <g key={category.key}>
              <text
                x={0}
                y={y + 14}
                fill={isTop ? "#0F172A" : "#475569"}
                fontSize="11.5"
                fontWeight={isTop ? "700" : "500"}
                fontFamily="Plus Jakarta Sans, Inter, sans-serif"
              >
                {category.label}
              </text>
              <rect
                x={labelWidth}
                y={y + 2}
                width={barMaxWidth}
                height={16}
                rx={8}
                fill="#E2E8F0"
                fillOpacity="0.65"
              />
              <rect
                x={labelWidth}
                y={y + 2}
                width={barW}
                height={16}
                rx={8}
                fill={category.hexColor}
                fillOpacity={isTop ? "1" : "0.7"}
              />
              <text
                x={labelWidth + barMaxWidth + 10}
                y={y + 14}
                fill={isTop ? "#0F172A" : "#64748B"}
                fontSize="11.5"
                fontWeight={isTop ? "700" : "600"}
                fontFamily="Inter, sans-serif"
              >
                {pct.toFixed(1)}%
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function MriAnalysisView({
  apiBaseUrl,
  activeResult,
  onPredictionComplete,
  onOpenCareGuidance,
}) {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [imageDims, setImageDims] = useState(null);
  const [isImageValid, setIsImageValid] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(activeResult || null);
  const [resultPreviewUrl, setResultPreviewUrl] = useState("");
  const [animateBars, setAnimateBars] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!result) {
      setAnimateBars(false);
      return;
    }
    setAnimateBars(false);
    const frame = requestAnimationFrame(() => setAnimateBars(true));
    return () => cancelAnimationFrame(frame);
  }, [result]);

  const resetAll = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl("");
    setResultPreviewUrl("");
    setImageDims(null);
    setIsImageValid(false);
    setZoomLevel(1);
    setResult(null);
    setErrorMessage("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFileSelection = (file) => {
    setErrorMessage("");
    setResult(null);
    setResultPreviewUrl("");
    setImageDims(null);
    setZoomLevel(1);

    const validationError = validateSelectedFile(file);
    if (validationError) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setSelectedFile(null);
      setPreviewUrl("");
      setIsImageValid(false);
      setErrorMessage(validationError);
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const nextUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(nextUrl);
    setIsImageValid(true);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) handleFileSelection(file);
  };

  const handleAnalyze = async () => {
    if (!selectedFile || !isImageValid || isAnalyzing) return;

    setIsAnalyzing(true);
    setErrorMessage("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(`${apiBaseUrl}/predict`, {
        method: "POST",
        body: formData,
      });

      const payload = await response.json().catch(() => null);
      const isInsufficientPayload =
        payload &&
        (payload.is_valid_mri === false ||
          payload.status === "insufficient_data" ||
          payload.predicted_class === "InsufficientData");

      if (!response.ok || !payload || (!payload.probabilities && !isInsufficientPayload)) {
        throw {
          status: response.status,
          detail: payload?.detail,
        };
      }

      setResult(payload);
      setResultPreviewUrl(previewUrl);
      await onPredictionComplete(payload, selectedFile);
    } catch (err) {
      setResult(null);
      setErrorMessage(toUserFriendlyError(err?.status, err?.detail));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const isInsufficientData = Boolean(
    result &&
      (result.is_valid_mri === false ||
        result.status === "insufficient_data" ||
        result.predicted_class === "InsufficientData")
  );
  const predictedMeta = result && !isInsufficientData ? CATEGORY_MAP[result.predicted_class] : null;
  const predictedLabel = isInsufficientData
    ? result?.display_label || "None / Insufficient Data"
    : predictedMeta?.label || result?.predicted_class || "";
  const predictedPct =
    result && !isInsufficientData && typeof result.confidence === "number"
      ? (result.confidence * 100).toFixed(1)
      : null;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Brain MRI Screening
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            MRI Analysis
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload a brain MRI image, inspect it with zoom controls, and view stage likelihoods.
          </p>
        </div>

        {selectedFile && (
          <button
            type="button"
            onClick={resetAll}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Analysis
          </button>
        )}
      </div>

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Upload & Zoomable Viewer */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm xl:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">Upload &amp; Inspect MRI Slice</h2>
            {selectedFile && (
              <button
                type="button"
                onClick={resetAll}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
              >
                <X className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.bmp,.tif,.tiff,image/jpeg,image/png,image/bmp,image/tiff"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileSelection(file);
            }}
          />

          {!selectedFile ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex min-h-[320px] flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                isDragging
                  ? "border-teal-500 bg-teal-50/70"
                  : "border-slate-300 bg-slate-50/70 hover:border-cyan-400 hover:bg-sky-50/50"
              }`}
            >
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-200 bg-white text-teal-600 shadow-sm">
                <UploadCloud className="h-7 w-7" />
              </div>
              <p className="text-base font-semibold text-slate-900">
                Drag &amp; drop brain MRI image here
              </p>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-500">
                Supports single-slice JPG, JPEG, PNG, BMP, or TIFF files up to 15 MB.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B172A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
              >
                <FileImage className="h-4 w-4 text-teal-400" />
                Choose MRI File
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Zoom Controls Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <span className="text-xs font-semibold text-slate-600">
                  Viewer Zoom: <span className="text-slate-900">{Math.round(zoomLevel * 100)}%</span>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Zoom out"
                    disabled={zoomLevel <= ZOOM_MIN}
                    onClick={() => setZoomLevel((z) => Math.max(ZOOM_MIN, +(z - ZOOM_STEP).toFixed(2)))}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Zoom in"
                    disabled={zoomLevel >= ZOOM_MAX}
                    onClick={() => setZoomLevel((z) => Math.min(ZOOM_MAX, +(z + ZOOM_STEP).toFixed(2)))}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Reset zoom"
                    disabled={zoomLevel === 1}
                    onClick={() => setZoomLevel(1)}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-40"
                  >
                    <Maximize2 className="inline h-3.5 w-3.5 mr-1" />
                    Reset
                  </button>
                </div>
              </div>

              {/* MRI Preview Frame with Scan Animation */}
              <div className="relative h-72 w-full overflow-auto rounded-2xl border border-slate-800 bg-slate-950 shadow-inner">
                <div className="flex min-h-full min-w-full items-center justify-center p-3">
                  <img
                    src={previewUrl}
                    alt="Selected brain MRI preview"
                    onLoad={(e) => {
                      const img = e.currentTarget;
                      if (img.naturalWidth && img.naturalHeight) {
                        setImageDims({ width: img.naturalWidth, height: img.naturalHeight });
                      }
                    }}
                    onError={() => {
                      setIsImageValid(false);
                      setErrorMessage(
                        "This file could not be displayed as an image. Please choose a valid JPG, JPEG, PNG, BMP, or TIFF file."
                      );
                    }}
                    style={{ transform: `scale(${zoomLevel})` }}
                    className="max-h-64 max-w-full origin-center object-contain transition-transform duration-200 ease-out"
                  />
                </div>

                {isAnalyzing && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/35 backdrop-blur-[1px]"
                  >
                    <div className="animate-scan-line h-1 w-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_16px_rgba(34,211,238,0.9)]" />
                  </div>
                )}
              </div>

              {/* File Information Card */}
              <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 text-xs">
                <div className="col-span-3 sm:col-span-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    File Name
                  </p>
                  <p className="mt-0.5 truncate font-semibold text-slate-800" title={selectedFile.name}>
                    {selectedFile.name}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    File Size
                  </p>
                  <p className="mt-0.5 font-semibold text-slate-800">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Resolution
                  </p>
                  <p className="mt-0.5 font-semibold text-slate-800">
                    {imageDims ? `${imageDims.width} × ${imageDims.height}` : "Reading..."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => fileInputRef.current?.click()}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Replace Image
              </button>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="mt-5">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!selectedFile || !isImageValid || isAnalyzing}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing MRI Slice...
                </>
              ) : (
                <>
                  <ScanSearch className="h-4 w-4" />
                  Analyze Image
                </>
              )}
            </button>
          </div>
        </section>

        {/* Right: Results & Probability Visualization */}
        <section
          aria-live="polite"
          className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm xl:col-span-7"
        >
          {isAnalyzing ? (
            <div className="flex min-h-[380px] flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-200 bg-teal-50 text-teal-600">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-slate-900">Analyzing Image</h2>
              <p className="mt-1.5 max-w-sm text-sm text-slate-500">
                Checking your MRI image and preparing the stage breakdown...
              </p>
            </div>
          ) : !result ? (
            <div className="flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-200 bg-white text-sky-600 shadow-sm">
                <ScanSearch className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-slate-900">Ready to Analyze</h2>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-500">
                Select a brain MRI image on the left and click <strong>Analyze Image</strong> to
                view the result, stage breakdown, and personalized care guidance.
              </p>
            </div>
          ) : isInsufficientData ? (
            <div className="space-y-5">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-5 w-5 text-amber-600" />
                <h2 className="text-lg font-bold text-slate-900">Analysis Result</h2>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                  Input Screening Status
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {predictedLabel}
                  </p>
                  <span className="inline-flex items-center rounded-full border border-amber-300 bg-white px-3 py-1 text-xs font-semibold text-amber-900">
                    Unrelated or Non-MRI Input
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/50 p-4 text-sm leading-relaxed text-amber-950">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <p>
                  {result.reason ||
                    "Insufficient brain MRI data detected. Please upload a valid grayscale 2D brain MRI scan for dementia-stage classification."}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-teal-600" />
                  <h2 className="text-lg font-bold text-slate-900">Analysis Result</h2>
                </div>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
                  Experimental AI Result
                </span>
              </div>

              {/* Large Classification Card with Thumbnail + Clear Score Separation */}
              <div className="flex flex-col gap-5 rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/80 via-white to-teal-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  {(resultPreviewUrl || previewUrl) && (
                    <img
                      src={resultPreviewUrl || previewUrl}
                      alt="Analyzed MRI"
                      className="h-20 w-20 shrink-0 rounded-xl border border-slate-200 bg-slate-950 object-contain shadow-sm"
                    />
                  )}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Primary Classification
                    </p>
                    <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                      {predictedLabel}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {result.image_info?.filename || selectedFile?.name || "Uploaded MRI"}
                      {result.image_info?.original_width
                        ? ` · ${result.image_info.original_width}×${result.image_info.original_height}`
                        : ""}
                    </p>
                  </div>
                </div>

                {predictedPct !== null && (
                  <div className="rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-left shadow-xs sm:text-right">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Estimated Match
                    </p>
                    <p className="mt-0.5 text-2xl font-bold tabular-nums text-teal-700">
                      {predictedPct}%
                    </p>
                    <p className="text-[11px] text-slate-500">Experimental AI score</p>
                  </div>
                )}
              </div>

              {/* Four Animated Probability Bars */}
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-800">
                    Stage Breakdown
                  </h3>
                  <span className="text-xs text-slate-500">Not a medical diagnosis</span>
                </div>
                <div className="space-y-2.5">
                  {CATEGORIES.map((category) => {
                    const rawProb = result.probabilities?.[category.key] ?? 0;
                    const clampedPct = Math.max(0, Math.min(100, rawProb * 100));
                    const isTopCategory = result.predicted_class === category.key;

                    return (
                      <div
                        key={category.key}
                        className={`rounded-xl border p-3 transition-colors ${
                          isTopCategory
                            ? "border-teal-200 bg-teal-50/40"
                            : "border-slate-200/80 bg-slate-50/50"
                        }`}
                      >
                        <div className="mb-1.5 flex items-center justify-between text-sm">
                          <span
                            className={
                              isTopCategory
                                ? "font-semibold text-slate-900"
                                : "font-medium text-slate-700"
                            }
                          >
                            {category.label}
                          </span>
                          <span className="font-semibold tabular-nums text-slate-800">
                            {clampedPct.toFixed(1)}%
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ease-out ${category.barColor}`}
                            style={{ width: animateBars ? `${clampedPct}%` : "0%" }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Optional Comparison Chart */}
              <CategoryComparisonChart
                probabilities={result.probabilities}
                predictedClass={result.predicted_class}
              />

              {/* Output Explanation */}
              <div className="flex items-start gap-3 rounded-xl border border-sky-200/80 bg-sky-50/60 p-4 text-xs leading-relaxed text-slate-700 sm:text-sm">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
                <p>
                  <strong className="font-semibold text-slate-900">How to read this result:</strong>{" "}
                  These percentages show how closely the uploaded image resembles each stage in our
                  experimental AI tool. They are <strong>not</strong> a clinically calibrated
                  probability or a medical diagnosis—please consult a doctor for medical evaluation.
                </p>
              </div>

              {/* Navigate to Educational Care Guidance */}
              <button
                type="button"
                onClick={onOpenCareGuidance}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B172A] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
              >
                <HeartHandshake className="h-4 w-4 text-teal-400" />
                View Care &amp; Wellness Guidance for {predictedLabel}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
