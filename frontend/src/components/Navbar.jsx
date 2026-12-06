import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  BarChart3,
  BookOpen,
  Clock,
  FlaskConical,
  HelpCircle,
  Home,
  Menu,
  ScanLine,
  Search,
  X,
} from "lucide-react";
import BrandLogo from "./BrandLogo";
import { useHistory } from "../contexts/HistoryContext";
import { WASTE_CATEGORIES } from "../data/categories";

const NAV_ITEMS = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/scanner", label: "AI Scanner", icon: ScanLine },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/history", label: "History", icon: Clock },
  { to: "/knowledge", label: "Knowledge Centre", icon: BookOpen },
  { to: "/research", label: "ML Research", icon: FlaskConical },
];

export default function Navbar({ onReplayOnboarding }) {
  const { history } = useHistory();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const searchContainerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return {
        categories: WASTE_CATEGORIES.slice(0, 4),
        articles: [],
        historyItems: history.slice(0, 3),
        isSuggestionMode: true,
      };
    }

    const categories = WASTE_CATEGORIES.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.stream.toLowerCase().includes(q) ||
        cat.exampleItems.some((ex) => ex.toLowerCase().includes(q))
    );

    const articles = WASTE_CATEGORIES.filter(
      (cat) =>
        cat.summary.toLowerCase().includes(q) ||
        cat.recyclingMethods.toLowerCase().includes(q) ||
        cat.preparationSteps.some((s) => s.toLowerCase().includes(q)) ||
        cat.nonRecyclableItems.some((s) => s.toLowerCase().includes(q))
    );

    const historyItems = history
      .filter(
        (rec) =>
          (rec.display_label || "").toLowerCase().includes(q) ||
          (rec.filename || "").toLowerCase().includes(q) ||
          (rec.batchId || "").toLowerCase().includes(q)
      )
      .slice(0, 5);

    return {
      categories,
      articles,
      historyItems,
      isSuggestionMode: false,
    };
  }, [searchQuery, history]);

  const hasAnyResult =
    searchResults.categories.length > 0 ||
    searchResults.articles.length > 0 ||
    searchResults.historyItems.length > 0;

  const handleSelectSearchTarget = (to) => {
    setSearchFocused(false);
    setMobileMenuOpen(false);
    navigate(to);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-emerald-950 dark:bg-[#081712]/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="rounded-xl focus:outline-none focus:ring-2 focus:ring-eco-500"
          >
            <BrandLogo />
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 xl:flex"
          >
            {NAV_ITEMS.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    isActive
                      ? "bg-emerald-50 text-eco-700 dark:bg-emerald-950/80 dark:text-eco-300"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Right Controls: Global Search + Help + Mobile Menu */}
        <div className="flex items-center gap-2">
          <div ref={searchContainerRef} className="relative hidden md:block">
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search 11 categories, guides, history..."
                aria-label="Global search across waste categories, knowledge articles, and saved history"
                className="w-56 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder-slate-400 transition focus:w-72 focus:border-eco-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-eco-500/20 dark:border-emerald-900/70 dark:bg-[#0D2119] dark:text-slate-100 dark:placeholder-slate-400 dark:focus:bg-[#102920]"
              />
            </div>

            {searchFocused && (
              <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-emerald-900/80 dark:bg-[#0C2018]">
                <div className="border-b border-slate-100 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:border-emerald-900/60">
                  {searchResults.isSuggestionMode
                    ? "Quick Suggestions"
                    : "Search Results"}
                </div>

                {!hasAnyResult ? (
                  <div className="px-4 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    No matching categories, guides, or saved scans for{" "}
                    <span className="font-semibold">"{searchQuery}"</span>.
                  </div>
                ) : (
                  <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto dark:divide-emerald-950">
                    {searchResults.categories.length > 0 && (
                      <div className="p-2">
                        <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Waste Categories
                        </p>
                        {searchResults.categories.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() =>
                              handleSelectSearchTarget(`/knowledge/${cat.id}`)
                            }
                            className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition hover:bg-emerald-50 dark:hover:bg-emerald-950/60"
                          >
                            <span className="font-semibold text-slate-800 dark:text-slate-100">
                              {cat.name}
                            </span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              {cat.stream} • {cat.trainedInV1 ? "V1 Active" : "V2 Pending"}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.articles.length > 0 && (
                      <div className="p-2">
                        <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Knowledge Guides
                        </p>
                        {searchResults.articles.map((cat) => (
                          <button
                            key={`guide-${cat.id}`}
                            type="button"
                            onClick={() =>
                              handleSelectSearchTarget(`/knowledge/${cat.id}`)
                            }
                            className="block w-full rounded-xl px-2.5 py-2 text-left text-xs transition hover:bg-emerald-50 dark:hover:bg-emerald-950/60"
                          >
                            <p className="font-semibold text-slate-800 dark:text-slate-100">
                              {cat.name} Recycling Guide
                            </p>
                            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                              {cat.summary}
                            </p>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.historyItems.length > 0 && (
                      <div className="p-2">
                        <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Saved Prediction History
                        </p>
                        {searchResults.historyItems.map((rec) => (
                          <button
                            key={rec.id}
                            type="button"
                            onClick={() => handleSelectSearchTarget("/history")}
                            className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition hover:bg-emerald-50 dark:hover:bg-emerald-950/60"
                          >
                            <span className="truncate pr-2 font-medium text-slate-800 dark:text-slate-100">
                              {rec.filename} ({rec.display_label})
                            </span>
                            <span className="shrink-0 font-mono text-[11px] text-eco-600 dark:text-eco-400">
                              {((rec.confidence || 0) * 100).toFixed(0)}%
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onReplayOnboarding}
            aria-label="Open interactive walkthrough and help"
            title="Walkthrough & Help"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition hover:border-eco-400 hover:text-eco-700 dark:border-emerald-900/70 dark:bg-[#0D2119] dark:text-slate-200 dark:hover:text-eco-400"
          >
            <HelpCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Help</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-eco-400 xl:hidden dark:border-emerald-900/70 dark:bg-[#0D2119] dark:text-slate-200"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Tablet / Mobile Navigation & Search Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 xl:hidden dark:border-emerald-950 dark:bg-[#081712]">
          <div className="mb-3 md:hidden">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 11 categories, guides, history..."
                aria-label="Mobile global search"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-800 dark:border-emerald-900/70 dark:bg-[#0D2119] dark:text-slate-100"
              />
            </div>
            {searchQuery.trim() && (
              <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-emerald-900/70 dark:bg-[#0D2119]">
                {!hasAnyResult ? (
                  <p className="p-2 text-xs text-slate-500">No matches found.</p>
                ) : (
                  <div className="space-y-1">
                    {searchResults.categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() =>
                          handleSelectSearchTarget(`/knowledge/${cat.id}`)
                        }
                        className="block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-white/5"
                      >
                        {cat.name} — {cat.stream}
                      </button>
                    ))}
                    {searchResults.historyItems.map((rec) => (
                      <button
                        key={rec.id}
                        type="button"
                        onClick={() => handleSelectSearchTarget("/history")}
                        className="block w-full rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-white/5"
                      >
                        History: {rec.filename} ({rec.display_label})
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <nav aria-label="Mobile navigation" className="grid gap-1 sm:grid-cols-2">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? "bg-emerald-50 text-eco-700 dark:bg-emerald-950/80 dark:text-eco-300"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
