import { useEffect, useState } from "react";
import CareWellnessView from "./components/CareWellnessView.jsx";
import HistoryView from "./components/HistoryView.jsx";
import MriAnalysisView from "./components/MriAnalysisView.jsx";
import OverviewView from "./components/OverviewView.jsx";
import TopNav from "./components/TopNav.jsx";
import {
  clearPredictionHistory,
  createThumbnailDataUrl,
  loadPredictionHistory,
  savePredictionHistory,
} from "./utils/historyStorage.js";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

export default function App() {
  const [activeView, setActiveView] = useState("overview");
  const [healthStatus, setHealthStatus] = useState(null);
  const [activeResult, setActiveResult] = useState(null);
  const [selectedGuidanceClass, setSelectedGuidanceClass] = useState("NonDemented");
  const [history, setHistory] = useState(() => loadPredictionHistory());

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/health`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled) setHealthStatus(data || { model_loaded: false });
      })
      .catch(() => {
        if (!cancelled) setHealthStatus({ model_loaded: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const navigateTo = (viewId) => {
    setActiveView(viewId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePredictionComplete = async (payload, file) => {
    setActiveResult(payload);

    const isValidMri =
      payload &&
      payload.is_valid_mri !== false &&
      payload.status !== "insufficient_data" &&
      payload.predicted_class !== "InsufficientData";

    if (!isValidMri) return;

    setSelectedGuidanceClass(payload.predicted_class);
    const thumbnail = await createThumbnailDataUrl(file);
    const dims =
      payload.image_info?.original_width && payload.image_info?.original_height
        ? `${payload.image_info.original_width}×${payload.image_info.original_height}`
        : null;

    const record = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date().toISOString(),
      filename: payload.image_info?.filename || file?.name || "uploaded_mri",
      dimensions: dims,
      predictedClass: payload.predicted_class,
      topScore: payload.confidence,
      probabilities: payload.probabilities,
      thumbnail,
    };

    setHistory((prev) => {
      const next = [record, ...prev].slice(0, 25);
      savePredictionHistory(next);
      return next;
    });
  };

  const handleClearHistory = () => {
    clearPredictionHistory();
    setHistory([]);
  };

  const handleSelectHistoryCare = (record) => {
    if (record?.predictedClass) {
      setSelectedGuidanceClass(record.predictedClass);
      setActiveResult({
        predicted_class: record.predictedClass,
        confidence: record.topScore,
        probabilities: record.probabilities,
        is_valid_mri: true,
      });
    }
    navigateTo("care");
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F4F8FC] text-slate-900 print:bg-white">
      <TopNav
        activeView={activeView}
        onSelectView={navigateTo}
        historyCount={history.length}
        healthStatus={healthStatus}
      />

      {/* Full-width centered main workspace */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 print:max-w-none print:p-0">
        {activeView === "overview" && (
          <OverviewView
            onNavigate={navigateTo}
            history={history}
            healthStatus={healthStatus}
            onSelectHistoryCare={handleSelectHistoryCare}
          />
        )}

        {activeView === "analysis" && (
          <MriAnalysisView
            apiBaseUrl={API_BASE_URL}
            activeResult={activeResult}
            onPredictionComplete={handlePredictionComplete}
            onOpenCareGuidance={() => navigateTo("care")}
          />
        )}

        {activeView === "care" && (
          <CareWellnessView
            selectedClass={selectedGuidanceClass}
            activeResult={activeResult}
            onSelectClass={setSelectedGuidanceClass}
            onBackToAnalysis={() => navigateTo("analysis")}
          />
        )}

        {activeView === "history" && (
          <HistoryView
            history={history}
            onClearHistory={handleClearHistory}
            onGoToAnalysis={() => navigateTo("analysis")}
            onViewCareGuidance={handleSelectHistoryCare}
          />
        )}
      </main>

      <footer className="border-t border-slate-200/80 bg-white/80 px-4 py-4 text-center text-xs text-slate-500 sm:px-6 lg:px-8 print:hidden">
        <strong className="font-semibold text-slate-700">NeuroCare AI</strong> &mdash; For
        educational and informational use only. Not a medical diagnosis.
      </footer>
    </div>
  );
}
