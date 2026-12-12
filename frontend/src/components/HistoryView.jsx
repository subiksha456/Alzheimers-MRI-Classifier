import {
  ArrowRight,
  Clock,
  HeartHandshake,
  History,
  ScanSearch,
  Trash2,
} from "lucide-react";
import { CATEGORIES, CATEGORY_MAP } from "../config/categories.js";

export default function HistoryView({
  history,
  onClearHistory,
  onGoToAnalysis,
  onViewCareGuidance,
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Session Audit Trail
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Prediction History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Genuine MRI evaluations recorded in your browser ({history.length} stored).
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 shadow-sm transition hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear History
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-200 bg-sky-50 text-sky-700">
            <History className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">No Prediction History Yet</h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-500">
            Only genuine MRI evaluations performed in this workspace are recorded here. Upload and
            analyze a brain MRI scan to create your first history entry.
          </p>
          <button
            type="button"
            onClick={onGoToAnalysis}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B172A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
          >
            <ScanSearch className="h-4 w-4 text-teal-400" />
            Analyze an MRI Scan
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>
      ) : (
        <div className="space-y-4">
          {history.map((entry, idx) => {
            const meta = CATEGORY_MAP[entry.predictedClass];
            const topPct =
              typeof entry.topScore === "number" ? `${(entry.topScore * 100).toFixed(1)}%` : "—";

            return (
              <article
                key={entry.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-sky-200"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="relative shrink-0">
                      {entry.thumbnail ? (
                        <img
                          src={entry.thumbnail}
                          alt={entry.filename}
                          className="h-16 w-16 rounded-xl border border-slate-200 bg-slate-950 object-contain"
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-500">
                          <ScanSearch className="h-6 w-6" />
                        </div>
                      )}
                      <span className="absolute -left-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-[11px] font-bold text-slate-600 shadow-xs">
                        #{history.length - idx}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            meta?.pillStyle || "border-slate-200 bg-slate-50 text-slate-700"
                          }`}
                        >
                          {meta?.label || entry.predictedClass}
                        </span>
                        <span className="text-xs font-semibold text-slate-700">
                          Top output share: {topPct}
                        </span>
                      </div>

                      <h2 className="mt-1.5 truncate text-base font-bold text-slate-900">
                        {entry.filename}
                      </h2>

                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(entry.timestamp).toLocaleString()}
                        </span>
                        {entry.dimensions && <span>Original size: {entry.dimensions}</span>}
                      </p>
                    </div>
                  </div>

                  {/* Mini 4-Class Output Breakdown + Action */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:min-w-[380px]">
                    <div className="grid flex-1 grid-cols-2 gap-x-4 gap-y-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                      {CATEGORIES.map((cat) => {
                        const val = entry.probabilities?.[cat.key] ?? 0;
                        const pct = Math.max(0, Math.min(100, val * 100));
                        return (
                          <div key={cat.key}>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="truncate font-medium text-slate-600">
                                {cat.shortLabel}
                              </span>
                              <span className="font-semibold tabular-nums text-slate-800">
                                {pct.toFixed(1)}%
                              </span>
                            </div>
                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                              <div
                                className={`h-full rounded-full ${cat.barColor}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => onViewCareGuidance(entry)}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-100"
                    >
                      <HeartHandshake className="h-4 w-4" />
                      Care Guide
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
