import { useState } from "react";
import {
  Brain,
  HeartHandshake,
  History,
  LayoutDashboard,
  Menu,
  ScanSearch,
  X,
} from "lucide-react";

export const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "analysis", label: "MRI Analysis", icon: ScanSearch },
  { id: "care", label: "Care & Wellness", icon: HeartHandshake },
  { id: "history", label: "History", icon: History },
];

export default function TopNav({
  activeView,
  onSelectView,
  historyCount,
  healthStatus,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isHealthy = healthStatus?.model_loaded === true;
  const isChecking = healthStatus === null;

  const handleSelect = (id) => {
    onSelectView(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo -> Overview */}
        <button
          type="button"
          onClick={() => handleSelect("overview")}
          className="flex shrink-0 items-center gap-2.5 text-left transition hover:opacity-90"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-sm">
            <Brain className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
              NeuroCare AI
            </p>
            <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Brain Health Intelligence
            </p>
          </div>
        </button>

        {/* Desktop Horizontal Navigation */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition lg:text-sm ${
                  isActive
                    ? "bg-teal-50 text-teal-800 ring-1 ring-teal-200/80"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? "text-teal-600" : "text-slate-400"
                  }`}
                />
                <span>{item.label}</span>
                {item.id === "history" && historyCount > 0 && (
                  <span className="rounded-full bg-teal-600 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                    {historyCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Status Indicator & Mobile Menu Toggle */}
        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 lg:inline-flex">
            <span
              className={`h-2 w-2 rounded-full ${
                isChecking ? "animate-pulse bg-amber-400" : isHealthy ? "bg-teal-500" : "bg-rose-500"
              }`}
            />
            <span>
              {isChecking ? "Checking..." : isHealthy ? "Analysis Ready" : "Service Offline"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-slate-200/80 bg-white px-4 py-3 shadow-sm md:hidden"
        >
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                    isActive
                      ? "bg-teal-50 text-teal-800 ring-1 ring-teal-200"
                      : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${isActive ? "text-teal-600" : "text-slate-400"}`}
                  />
                  <span className="truncate">{item.label}</span>
                  {item.id === "history" && historyCount > 0 && (
                    <span className="ml-auto rounded-full bg-teal-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {historyCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
