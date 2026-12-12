import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Brain,
  CheckCircle2,
  Info,
  Loader2,
  RotateCcw,
  UploadCloud,
  X,
} from "lucide-react";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");
const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".bmp", ".tif", ".tiff"];

const CATEGORIES = [
  {
    key: "NonDemented",
    label: "Non-Demented",
    barColor: "bg-teal-600",
    pillStyle: "bg-teal-50 text-teal-800 border-teal-200",
  },
  {
    key: "VeryMildDemented",
    label: "Very Mild Dementia",
    barColor: "bg-sky-600",
    pillStyle: "bg-sky-50 text-sky-800 border-sky-200",
  },
  {
    key: "MildDemented",
    label: "Mild Dementia",
    barColor: "bg-blue-600",
    pillStyle: "bg-blue-50 text-blue-800 border-blue-200",
  },
  {
    key: "ModerateDemented",
    label: "Moderate Dementia",
    barColor: "bg-indigo-600",
    pillStyle: "bg-indigo-50 text-indigo-800 border-indigo-200",
  },
];

const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((item) => [item.key, item]));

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
    return "The analysis service is currently unavailable. Please try again in a moment.";
  }
  if (typeof detail === "string" && detail.trim() && !/tensorflow|keras|fastapi|uvicorn|model/i.test(detail)) {
    return detail;
  }
  return "Something went wrong while analyzing the image. Please try again.";
}

export default function App() {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isImageValid, setIsImageValid] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const resetAll = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl("");
    setIsImageValid(false);
    setResult(null);
    setErrorMessage("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFileSelection = (file) => {
    setErrorMessage("");
    setResult(null);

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

      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: "POST",
        body: formData,
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload || !payload.probabilities) {
        throw {
          status: response.status,
          detail: payload?.detail,
        };
      }

      setResult(payload);
    } catch (err) {
      setResult(null);
      setErrorMessage(toUserFriendlyError(err?.status, err?.detail));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const predictedMeta = result ? CATEGORY_MAP[result.predicted_class] : null;
  const predictedLabel = predictedMeta?.label || result?.predicted_class || "";
  const predictedPct =
    result && typeof result.confidence === "number" ? (result.confidence * 100).toFixed(1) : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50/80 via-slate-50 to-white text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-10 sm:px-6 lg:py-12">
        {/* A. Header */}
        <header className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-200 bg-white text-teal-600 shadow-sm">
            <Brain className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Brain MRI Analysis
          </h1>
          <p className="mx-auto mt-2.5 max-w-xl text-base text-slate-600">
            Upload a brain MRI image to view its experimental classification result.
          </p>
        </header>

        {/* Main Content */}
        <main className="flex-1 space-y-6">
          {/* B. Image Upload Section */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
                Upload Your MRI Image
              </h2>
              {selectedFile && (
                <button
                  type="button"
                  onClick={resetAll}
                  disabled={isAnalyzing}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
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
                className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
                  isDragging
                    ? "border-teal-500 bg-teal-50/70"
                    : "border-slate-300 bg-slate-50/70 hover:border-sky-400 hover:bg-sky-50/40"
                }`}
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-sky-100 text-sky-700">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <p className="text-base font-medium text-slate-800">
                  Drag and drop your brain MRI image here
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Supports JPG, JPEG, PNG, BMP, and TIFF up to 15 MB
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-5 inline-flex items-center justify-center rounded-xl border border-sky-200 bg-white px-5 py-2.5 text-sm font-semibold text-sky-700 shadow-sm transition hover:border-sky-300 hover:bg-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2"
                >
                  Choose Image
                </button>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                <div className="flex flex-col items-center gap-5 sm:flex-row">
                  <div className="flex h-44 w-44 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-inner">
                    <img
                      src={previewUrl}
                      alt="Selected brain MRI preview"
                      onError={() => {
                        setIsImageValid(false);
                        setErrorMessage(
                          "This file could not be displayed as an image. Please choose a valid JPG, JPEG, PNG, BMP, or TIFF file."
                        );
                      }}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                      Selected Image
                    </p>
                    <p className="mt-1 break-all text-base font-semibold text-slate-900">
                      {selectedFile.name}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {formatFileSize(selectedFile.size)}
                    </p>
                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-4 inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                    >
                      Choose Image
                    </button>
                  </div>
                </div>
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

            {/* C. Analyze Button */}
            <div className="mt-6">
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={!selectedFile || !isImageValid || isAnalyzing}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Analyzing Image...
                  </>
                ) : (
                  "Analyze Image"
                )}
              </button>
            </div>
          </section>

          {/* D. Results Section */}
          {result && (
            <section
              aria-live="polite"
              className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="mb-6 flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-teal-600" />
                <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
                  Analysis Result
                </h2>
              </div>

              {/* Predicted Category Card */}
              <div className="rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-50/80 to-teal-50/70 p-5 sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Primary Classification
                </p>
                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
                  <p className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {predictedLabel}
                  </p>
                  {predictedPct !== null && (
                    <span
                      className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${
                        predictedMeta?.pillStyle || "border-teal-200 bg-teal-50 text-teal-800"
                      }`}
                    >
                      {predictedPct}% likelihood
                    </span>
                  )}
                </div>
              </div>

              {/* Four Class Probabilities */}
              <div className="mt-6">
                <h3 className="mb-3.5 text-sm font-semibold text-slate-700">
                  Probability Breakdown
                </h3>
                <div className="space-y-3.5">
                  {CATEGORIES.map((category) => {
                    const rawProb = result.probabilities?.[category.key] ?? 0;
                    const clampedPct = Math.max(0, Math.min(100, rawProb * 100));
                    const isTopCategory = result.predicted_class === category.key;

                    return (
                      <div
                        key={category.key}
                        className={`rounded-xl border p-3.5 transition-colors ${
                          isTopCategory
                            ? "border-teal-200 bg-teal-50/30"
                            : "border-slate-200/80 bg-slate-50/50"
                        }`}
                      >
                        <div className="mb-2 flex items-center justify-between text-sm">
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
                            className={`h-full rounded-full transition-all duration-300 ${category.barColor}`}
                            style={{ width: `${clampedPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Simple Experimental Classification Explanation */}
              <div className="mt-6 flex items-start gap-3 rounded-xl border border-sky-200/70 bg-sky-50/60 p-4 text-sm text-slate-700">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
                <p>
                  This result is an experimental AI classification intended for informational
                  purposes only and is not a confirmed medical assessment.
                </p>
              </div>

              {/* Analyze Another Image */}
              <div className="mt-6">
                <button
                  type="button"
                  onClick={resetAll}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  Analyze Another Image
                </button>
              </div>
            </section>
          )}
        </main>

        {/* Concise Medical Disclaimer Footer */}
        <footer className="mt-8 rounded-xl border border-slate-200 bg-white/80 px-4 py-3.5 text-center text-xs leading-relaxed text-slate-500">
          <strong className="font-semibold text-slate-700">Medical Disclaimer:</strong> For
          experimental use only. This application does not provide medical advice or a clinical
          diagnosis. Always consult a qualified healthcare professional regarding any medical
          questions or MRI results.
        </footer>
      </div>
    </div>
  );
}
