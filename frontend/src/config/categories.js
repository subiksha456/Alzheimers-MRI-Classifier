/**
 * Shared classification category metadata matching the backend CLASS_NAMES order.
 */

export const CATEGORIES = [
  {
    key: "NonDemented",
    label: "Non-Demented",
    shortLabel: "Non-Demented",
    barColor: "bg-teal-500",
    hexColor: "#14b8a6",
    pillStyle: "border-teal-200 bg-teal-50 text-teal-800",
    cardAccent: "border-teal-200/80 bg-teal-50/40",
  },
  {
    key: "VeryMildDemented",
    label: "Very Mild Dementia",
    shortLabel: "Very Mild",
    barColor: "bg-cyan-500",
    hexColor: "#06b6d4",
    pillStyle: "border-cyan-200 bg-cyan-50 text-cyan-800",
    cardAccent: "border-cyan-200/80 bg-cyan-50/40",
  },
  {
    key: "MildDemented",
    label: "Mild Dementia",
    shortLabel: "Mild",
    barColor: "bg-sky-600",
    hexColor: "#0284c7",
    pillStyle: "border-sky-200 bg-sky-50 text-sky-800",
    cardAccent: "border-sky-200/80 bg-sky-50/40",
  },
  {
    key: "ModerateDemented",
    label: "Moderate Dementia",
    shortLabel: "Moderate",
    barColor: "bg-indigo-600",
    hexColor: "#4f46e5",
    pillStyle: "border-indigo-200 bg-indigo-50 text-indigo-800",
    cardAccent: "border-indigo-200/80 bg-indigo-50/40",
  },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((item) => [item.key, item]));
