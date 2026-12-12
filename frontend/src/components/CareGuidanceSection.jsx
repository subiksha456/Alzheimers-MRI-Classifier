import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowUp,
  CalendarClock,
  Check,
  ChevronDown,
  Droplets,
  Footprints,
  HeartHandshake,
  Info,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  CHECKLIST_DISCLAIMER,
  GUIDANCE_CATEGORY_META,
  GUIDANCE_DISCLAIMER,
  getGuidanceForClass,
} from "../config/careGuidance.js";

const ICON_MAP = {
  CalendarClock,
  Droplets,
  Footprints,
  Moon,
  ShieldCheck,
  HeartHandshake,
};

const TONE_STYLES = {
  teal: {
    pill: "border-teal-200 bg-teal-50 text-teal-800",
    banner: "border-teal-100 bg-teal-50/50",
    iconBox: "border-teal-200/80 bg-teal-50 text-teal-700",
    priorityPill: "border-teal-200 bg-teal-50 text-teal-800",
  },
  sky: {
    pill: "border-sky-200 bg-sky-50 text-sky-800",
    banner: "border-sky-100 bg-sky-50/60",
    iconBox: "border-sky-200/80 bg-sky-50 text-sky-700",
    priorityPill: "border-sky-200 bg-sky-50 text-sky-800",
  },
  blue: {
    pill: "border-blue-200 bg-blue-50 text-blue-800",
    banner: "border-blue-100 bg-blue-50/50",
    iconBox: "border-blue-200/80 bg-blue-50 text-blue-700",
    priorityPill: "border-blue-200 bg-blue-50 text-blue-800",
  },
  lavender: {
    pill: "border-violet-200 bg-violet-50 text-violet-800",
    banner: "border-violet-100 bg-violet-50/50",
    iconBox: "border-violet-200/80 bg-violet-50 text-violet-700",
    priorityPill: "border-violet-200 bg-violet-50 text-violet-800",
  },
};

export default function CareGuidanceSection({ result, onBackToAnalysis }) {
  const guidance = getGuidanceForClass(result?.predicted_class);
  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [checkedIds, setCheckedIds] = useState({});

  useEffect(() => {
    if (!guidance) return;
    setExpandedIds(new Set(guidance.defaultExpandedIds));
    setCheckedIds({});
  }, [guidance?.classKey]);

  if (!guidance) return null;

  const tone = TONE_STYLES[guidance.accentTone] || TONE_STYLES.teal;
  const allExpanded = GUIDANCE_CATEGORY_META.every((cat) => expandedIds.has(cat.id));
  const checkedCount = guidance.checklistItems.filter((item) => checkedIds[item.id]).length;
  const totalChecklist = guidance.checklistItems.length;

  const toggleCategory = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleAllCategories = () => {
    if (allExpanded) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(GUIDANCE_CATEGORY_META.map((cat) => cat.id)));
    }
  };

  const toggleChecklistItem = (id) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      aria-labelledby="care-guidance-heading"
      className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8 print:border-slate-300 print:shadow-none"
    >
      {/* Header & Action Bar */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-800">
              <Sparkles className="h-3.5 w-3.5" />
              Educational Care Support
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${tone.pill}`}
            >
              {guidance.displayLabel} &middot; {guidance.badgeText}
            </span>
          </div>
          <h2
            id="care-guidance-heading"
            className="mt-3 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
          >
            Personalized Care &amp; Wellness Guidance
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Educational wellness overview tailored to the{" "}
            <span className="font-medium text-slate-800">{guidance.displayLabel}</span> stage
            (experimental AI estimate, not a confirmed medical diagnosis).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          <button
            type="button"
            onClick={onBackToAnalysis}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-800 transition hover:bg-sky-100 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 sm:text-sm"
          >
            <ArrowUp className="h-4 w-4" />
            Back to MRI Analysis
          </button>
        </div>
      </div>

      {/* Category-Aware Focus Summary */}
      <div className={`mt-6 rounded-2xl border p-5 ${tone.banner}`}>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Stage-Aware Educational Emphasis
        </p>
        <h3 className="mt-1 text-base font-semibold text-slate-900">{guidance.overviewTitle}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{guidance.overviewSummary}</p>
      </div>

      {/* Category Cards Toolbar */}
      <div className="mt-6 flex items-center justify-between gap-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Six Core Care &amp; Wellness Domains
        </h3>
        <button
          type="button"
          onClick={toggleAllCategories}
          className="text-xs font-semibold text-sky-700 transition hover:text-sky-900 print:hidden"
        >
          {allExpanded ? "Collapse All" : "Expand All"}
        </button>
      </div>

      {/* A-F Expandable Guidance Cards */}
      <div className="mt-3.5 grid grid-cols-1 gap-4 md:grid-cols-2">
        {GUIDANCE_CATEGORY_META.map((meta) => {
          const IconComponent = ICON_MAP[meta.icon] || Info;
          const catData = guidance.categories[meta.id];
          const isExpanded = expandedIds.has(meta.id);
          const isPriority = guidance.emphasisCategories.includes(meta.id);

          return (
            <div
              key={meta.id}
              className={`rounded-2xl border bg-white transition-all duration-200 ${
                isPriority
                  ? "border-sky-200/90 shadow-sm ring-1 ring-sky-100/70"
                  : "border-slate-200/80 shadow-sm"
              }`}
            >
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() => toggleCategory(meta.id)}
                className="flex w-full items-start justify-between gap-3 p-4 text-left transition hover:bg-slate-50/70 sm:p-5"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${tone.iconBox}`}
                  >
                    <IconComponent className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900 sm:text-base">
                        {meta.code}. {meta.title}
                      </span>
                      {isPriority && (
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${tone.priorityPill}`}
                        >
                          Key Focus
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{catData.subtitle}</p>
                  </div>
                </div>
                <ChevronDown
                  className={`mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 print:hidden ${
                    isExpanded ? "rotate-180 text-slate-700" : ""
                  }`}
                />
              </button>

              <div
                className={`border-t border-slate-100 px-4 pb-4 pt-3 sm:px-5 sm:pb-5 ${
                  isExpanded ? "block" : "hidden print:block"
                }`}
              >
                <ul className="space-y-2.5 text-sm leading-relaxed text-slate-700">
                  {catData.points.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Checklist & Caregiver Tips */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Daily Wellness Checklist */}
        <div className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Daily Wellness Checklist (Optional)
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {checkedCount} of {totalChecklist} completed
              </p>
            </div>
            {checkedCount > 0 && (
              <button
                type="button"
                onClick={() => setCheckedIds({})}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 print:hidden"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-teal-600 transition-all duration-300"
              style={{
                width: `${totalChecklist > 0 ? (checkedCount / totalChecklist) * 100 : 0}%`,
              }}
            />
          </div>

          <div className="mt-4 space-y-2.5">
            {guidance.checklistItems.map((item) => {
              const checked = Boolean(checkedIds[item.id]);
              return (
                <label
                  key={item.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                    checked
                      ? "border-teal-200 bg-teal-50/60"
                      : "border-slate-200/80 bg-white hover:border-sky-200"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleChecklistItem(item.id)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      checked
                        ? "border-teal-600 bg-teal-600 text-white"
                        : "border-slate-300 bg-white text-transparent"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <div className="flex-1">
                    <span
                      className={`block text-sm leading-snug ${
                        checked ? "text-slate-500 line-through" : "text-slate-800"
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-[11px] font-medium text-slate-400">
                      {item.category}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>

          <p className="mt-3.5 text-xs leading-relaxed text-slate-500">{CHECKLIST_DISCLAIMER}</p>
        </div>

        {/* Caregiver Tips */}
        <div className="rounded-2xl border border-violet-200/80 bg-violet-50/40 p-5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-200 bg-white text-violet-700">
              <HeartHandshake className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">Caregiver Tips</h3>
              <p className="text-xs text-slate-600">
                Practical support suggestions for the {guidance.displayLabel} category
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-3">
            {guidance.caregiverTips.map((tip, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-xl border border-violet-100 bg-white/90 p-3.5 text-sm leading-relaxed text-slate-700"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-semibold text-violet-800">
                  {idx + 1}
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-sky-200/70 bg-white/80 p-3.5 text-xs leading-relaxed text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
            <span>
              Guidance items are general educational information and do not prescribe medications,
              clinical diet plans, or exercise intensity.
            </span>
          </div>
        </div>
      </div>

      {/* Prominent Medical Disclaimer */}
      <div
        role="note"
        aria-label="Medical Disclaimer"
        className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-sm leading-relaxed text-amber-950 sm:p-5"
      >
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
            Important Medical Disclaimer
          </p>
          <p className="mt-1">{GUIDANCE_DISCLAIMER}</p>
        </div>
      </div>
    </section>
  );
}
