import { Info, ScanSearch } from "lucide-react";
import { CATEGORIES } from "../config/categories.js";
import CareGuidanceSection from "./CareGuidanceSection.jsx";

export default function CareWellnessView({
  selectedClass,
  activeResult,
  onSelectClass,
  onBackToAnalysis,
}) {
  const effectiveClass = selectedClass || activeResult?.predicted_class || "NonDemented";
  const isFromLiveScan = Boolean(
    activeResult &&
      activeResult.is_valid_mri !== false &&
      activeResult.predicted_class === effectiveClass
  );

  const guidanceResult = isFromLiveScan
    ? activeResult
    : {
        predicted_class: effectiveClass,
        confidence: null,
      };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Educational Care Planning
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Care &amp; Wellness Center
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Stage-aligned educational routines, home safety practices, and caregiver support.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToAnalysis}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <ScanSearch className="h-4 w-4 text-teal-600" />
          Go to MRI Analysis
        </button>
      </div>

      {/* Category Switcher + Context Notice */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5 print:hidden">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-2.5 text-xs text-slate-600 sm:text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
            <span>
              {isFromLiveScan
                ? "Showing educational care guidance tailored to your analyzed scan. You can also explore guidance for any stage below."
                : "Browse educational care guidance by stage below, or analyze an MRI image first."}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => {
              const active = effectiveClass === category.key;
              return (
                <button
                  key={category.key}
                  type="button"
                  onClick={() => onSelectClass(category.key)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-[#0B172A] bg-[#0B172A] text-white shadow-sm"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <CareGuidanceSection result={guidanceResult} onBackToAnalysis={onBackToAnalysis} />
    </div>
  );
}
