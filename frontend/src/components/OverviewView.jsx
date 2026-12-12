import {
  ArrowRight,
  Clock,
  HeartHandshake,
  History,
  Info,
  ScanSearch,
  ShieldAlert,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { CATEGORY_MAP } from "../config/categories.js";

function NeuralBrainIllustration() {
  return (
    <svg
      viewBox="0 0 280 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-44 w-full max-w-[260px] select-none sm:h-48"
    >
      <rect x="16" y="16" width="248" height="188" rx="22" fill="#0F1F38" stroke="#1E3A5F" strokeWidth="1.5" />
      <path d="M40 60H240M40 110H240M40 160H240" stroke="#162D4D" strokeWidth="1" strokeDasharray="4 4" />
      <path d="M90 36V184M140 36V184M190 36V184" stroke="#162D4D" strokeWidth="1" strokeDasharray="4 4" />

      <circle cx="140" cy="110" r="68" stroke="#14B8A6" strokeOpacity="0.28" strokeWidth="1.5" strokeDasharray="6 4" />
      <circle cx="140" cy="110" r="54" stroke="#22D3EE" strokeOpacity="0.35" strokeWidth="1.5" />

      <path
        d="M137 64C120 64 106 74 102 89C95 92 91 100 92 109C89 117 92 128 99 134C102 146 113 155 126 156C131 156 135 153 137 148V64Z"
        fill="#134E4A"
        fillOpacity="0.55"
        stroke="#2DD4BF"
        strokeWidth="2"
      />
      <path
        d="M143 64C160 64 174 74 178 89C185 92 189 100 188 109C191 117 188 128 181 134C178 146 167 155 154 156C149 156 145 153 143 148V64Z"
        fill="#0E7490"
        fillOpacity="0.45"
        stroke="#22D3EE"
        strokeWidth="2"
      />

      <path
        d="M113 88C119 88 123 93 122 99C121 105 113 107 109 113M108 127C115 125 123 128 126 136"
        stroke="#5EEAD4"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M167 88C161 88 157 93 158 99C159 105 167 107 171 113M172 127C165 125 157 128 154 136"
        stroke="#67E8F9"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      <circle cx="114" cy="88" r="3.5" fill="#5EEAD4" />
      <circle cx="109" cy="113" r="3" fill="#2DD4BF" />
      <circle cx="166" cy="88" r="3.5" fill="#67E8F9" />
      <circle cx="171" cy="113" r="3" fill="#22D3EE" />
      <circle cx="140" cy="110" r="4" fill="#F8FAFC" stroke="#14B8A6" strokeWidth="2" />

      <path d="M36 48V36H48M232 36H244V48M36 172V184H48M232 184H244V172" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function OverviewView({
  onNavigate,
  history,
  healthStatus,
  onSelectHistoryCare,
}) {
  const recentHistory = history.slice(0, 4);
  const isReady = healthStatus?.model_loaded === true;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-[#0B172A] via-[#102442] to-[#0E3148] p-6 text-white shadow-sm sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/15 px-3.5 py-1 text-xs font-semibold text-teal-200">
              <Sparkles className="h-3.5 w-3.5" />
              NeuroCare AI &middot; Brain MRI Support
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Brain Health Intelligence
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Upload a brain MRI image to view an AI-assisted stage screening result, explore a clear
              four-stage breakdown, and access personalized daily care and wellness guidance.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate("analysis")}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-300 focus:ring-offset-2 focus:ring-offset-[#0B172A]"
              >
                <ScanSearch className="h-4 w-4" />
                Start MRI Analysis
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate("care")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                <HeartHandshake className="h-4 w-4 text-cyan-300" />
                Care &amp; Wellness
              </button>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-4 lg:justify-end">
            <NeuralBrainIllustration />
          </div>
        </div>
      </section>

      {/* Helpful Status Summary Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Service Status
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                isReady ? "bg-teal-500" : healthStatus === null ? "bg-amber-400" : "bg-rose-500"
              }`}
            />
            <p className="text-lg font-bold text-slate-900">
              {healthStatus === null ? "Checking..." : isReady ? "Ready" : "Unavailable"}
            </p>
          </div>
          <p className="mt-1 text-xs text-slate-500">Available for MRI upload</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Accepted Images
          </p>
          <p className="mt-2 text-lg font-bold text-slate-900">JPG, PNG, BMP, TIFF</p>
          <p className="mt-1 text-xs text-slate-500">Single MRI image up to 15 MB</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Wellness Guides
          </p>
          <p className="mt-2 text-lg font-bold text-slate-900">6 Care Domains</p>
          <p className="mt-1 text-xs text-slate-500">Daily routine, safety, sleep &amp; more</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Saved Scans
          </p>
          <p className="mt-2 text-lg font-bold text-slate-900">{history.length}</p>
          <p className="mt-1 text-xs text-slate-500">Stored privately in your browser</p>
        </div>
      </section>

      {/* Main Action Card + Recent Prediction History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-5">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-teal-200 bg-teal-50 text-teal-600">
              <UploadCloud className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-slate-900">Analyze a Brain MRI</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Upload an MRI image to inspect it with zoom controls, view stage likelihoods, and
              explore personalized care &amp; wellness guidance.
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() => onNavigate("analysis")}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B172A] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
            >
              <ScanSearch className="h-4 w-4 text-teal-400" />
              Open MRI Analysis
            </button>
            <p className="flex items-center gap-2 text-xs text-slate-500">
              <Info className="h-3.5 w-3.5 shrink-0 text-sky-600" />
              Non-MRI images are automatically detected and flagged.
            </p>
          </div>
        </section>

        {/* Recent Prediction History */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Recent Prediction History</h2>
              <p className="text-xs text-slate-500">
                Your recent MRI analyses saved in this browser
              </p>
            </div>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate("history")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900"
              >
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {recentHistory.length === 0 ? (
            <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-100 text-sky-700">
                <History className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-800">
                No MRI analyses recorded yet
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Upload your first brain MRI image in MRI Analysis. Completed results will appear
                here automatically.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("analysis")}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-white px-4 py-2 text-xs font-semibold text-teal-700 shadow-sm transition hover:bg-teal-50"
              >
                Analyze First Image
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {recentHistory.map((item) => {
                const meta = CATEGORY_MAP[item.predictedClass];
                const topPct =
                  typeof item.topScore === "number" ? `${(item.topScore * 100).toFixed(1)}%` : "—";
                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {item.thumbnail ? (
                        <img
                          src={item.thumbnail}
                          alt={item.filename}
                          className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 bg-slate-900 object-contain"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-500">
                          <ScanSearch className="h-5 w-5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {item.filename}
                        </p>
                        <p className="flex items-center gap-1.5 text-xs text-slate-500">
                          <Clock className="h-3 w-3" />
                          {new Date(item.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${
                          meta?.pillStyle || "border-slate-200 bg-slate-50 text-slate-700"
                        }`}
                      >
                        {meta?.label || item.predictedClass} &middot; {topPct}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectHistoryCare(item)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        Care Guide
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Quick Navigation Cards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => onNavigate("care")}
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-700">
            <HeartHandshake className="h-5 w-5" />
          </div>
          <h3 className="mt-3.5 flex items-center justify-between text-base font-semibold text-slate-900">
            Care &amp; Wellness Guidance
            <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-teal-600" />
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Explore daily routines, nutrition, physical activity, sleep, home safety, and caregiver
            tips tailored to each stage.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("history")}
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-md"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-700">
            <History className="h-5 w-5" />
          </div>
          <h3 className="mt-3.5 flex items-center justify-between text-base font-semibold text-slate-900">
            Prediction History
            <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-sky-600" />
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Review your previously analyzed MRI scans and reopen personalized care guidance for any
            saved result.
          </p>
        </button>
      </section>

      {/* Clear Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-5 py-4 text-xs leading-relaxed text-amber-950">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <p>
          <strong className="font-semibold">Important Notice:</strong> NeuroCare AI is an
          experimental AI tool for educational and informational purposes only. It does not provide
          a medical diagnosis. Always consult a qualified healthcare professional regarding MRI
          results or medical care.
        </p>
      </div>
    </div>
  );
}
