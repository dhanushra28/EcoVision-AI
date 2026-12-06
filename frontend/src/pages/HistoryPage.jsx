import { useEffect, useMemo, useState } from "react";
import {
  Clock,
  Eye,
  FileSpreadsheet,
  FileText,
  Filter,
  ImageOff,
  Search,
  Trash2,
  X,
} from "lucide-react";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import PredictionResultCard from "../components/PredictionResultCard";
import { useHistory } from "../contexts/HistoryContext";
import { useToast } from "../contexts/ToastContext";
import { CATEGORY_BY_ID, WASTE_CATEGORIES } from "../data/categories";
import { exportHistoryToCSV, exportHistoryToPDF } from "../utils/exportReports";
import { formatFileSize } from "../utils/imageUtils";

export default function HistoryPage() {
  const {
    history,
    storageBytes,
    updateFeedback,
    deleteRecord,
    clearHistory,
  } = useHistory();
  const { showToast } = useToast();

  const [categoryFilter, setCategoryFilter] = useState("all");
  const [confidenceBand, setConfidenceBand] = useState("all");
  const [minConfidencePct, setMinConfidencePct] = useState(0);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const [selectedRecordId, setSelectedRecordId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  useEffect(() => {
    if (!selectedRecordId) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedRecordId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedRecordId]);

  const filteredRecords = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const list = history.filter((rec) => {
      if (categoryFilter !== "all" && rec.predicted_class !== categoryFilter) {
        return false;
      }

      const pct = (rec.confidence || 0) * 100;
      if (confidenceBand === "high" && pct < 80) return false;
      if (confidenceBand === "medium" && (pct < 60 || pct >= 80)) return false;
      if (confidenceBand === "low" && pct >= 60) return false;
      if (pct < minConfidencePct) return false;

      const recTime = new Date(rec.timestamp).getTime();
      if (startDate) {
        const startMs = new Date(`${startDate}T00:00:00`).getTime();
        if (recTime < startMs) return false;
      }
      if (endDate) {
        const endMs = new Date(`${endDate}T23:59:59.999`).getTime();
        if (recTime > endMs) return false;
      }

      if (query) {
        const hay = [
          rec.filename,
          rec.display_label,
          rec.predicted_class,
          rec.batchId,
          rec.feedback?.status,
          rec.feedback?.reason,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(query)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.timestamp) - new Date(b.timestamp);
      }
      if (sortBy === "conf_desc") {
        return (b.confidence || 0) - (a.confidence || 0);
      }
      if (sortBy === "conf_asc") {
        return (a.confidence || 0) - (b.confidence || 0);
      }
      return new Date(b.timestamp) - new Date(a.timestamp);
    });
  }, [
    history,
    categoryFilter,
    confidenceBand,
    minConfidencePct,
    startDate,
    endDate,
    searchTerm,
    sortBy,
  ]);

  const activeModalRecord = useMemo(
    () => history.find((item) => item.id === selectedRecordId) || null,
    [history, selectedRecordId]
  );

  const resetFilters = () => {
    setCategoryFilter("all");
    setConfidenceBand("all");
    setMinConfidencePct(0);
    setStartDate("");
    setEndDate("");
    setSearchTerm("");
    setSortBy("newest");
  };

  const handleConfirmDeleteSingle = () => {
    if (!confirmDeleteId) return;
    deleteRecord(confirmDeleteId);
    if (selectedRecordId === confirmDeleteId) setSelectedRecordId(null);
    setConfirmDeleteId(null);
    showToast({
      type: "info",
      title: "Prediction Deleted",
      message: "Removed record from local browser history.",
    });
  };

  const handleConfirmClearAll = () => {
    clearHistory();
    setConfirmClearAll(false);
    setSelectedRecordId(null);
    showToast({
      type: "info",
      title: "History Cleared",
      message: "All locally saved prediction records have been removed.",
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-eco-600 dark:text-eco-400">
            <Clock className="h-4 w-4" />
            <span>Local Browser Storage ({formatFileSize(storageBytes)})</span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Prediction History
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Review, filter, and export your saved classifications. All history stays locally in your browser without registration.
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                exportHistoryToCSV(filteredRecords, "ecovision-history");
                showToast({
                  type: "success",
                  title: "CSV Exported",
                  message: `Downloaded ${filteredRecords.length} record(s).`,
                });
              }}
              disabled={filteredRecords.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-eco-400 disabled:opacity-50 dark:border-emerald-900/70 dark:bg-[#0B1E17] dark:text-slate-200"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-eco-600" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={async () => {
                await exportHistoryToPDF({
                  records: filteredRecords,
                  title: "EcoVision AI — Prediction History Report",
                });
                showToast({
                  type: "success",
                  title: "PDF Report Ready",
                  message: `Generated branded PDF with ${filteredRecords.length} record(s).`,
                });
              }}
              disabled={filteredRecords.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-eco-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-eco-700 disabled:opacity-50"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Export PDF</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear All</span>
            </button>
          </div>
        )}
      </div>

      {/* Filters Toolbar */}
      {history.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-emerald-900/70 dark:bg-[#0B1E17]">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Filter className="h-3.5 w-3.5 text-eco-600" />
              <span>Filters &amp; Sorting</span>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-eco-700 hover:underline dark:text-eco-400"
            >
              Reset filters
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-2">
              <label htmlFor="history-search" className="sr-only">
                Search history
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  id="history-search"
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search filename, category, batch ID..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 focus:border-eco-500 focus:bg-white focus:outline-none dark:border-emerald-900/70 dark:bg-[#081510] dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label htmlFor="history-category" className="sr-only">
                Filter by category
              </label>
              <select
                id="history-category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 dark:border-emerald-900/70 dark:bg-[#081510] dark:text-slate-100"
              >
                <option value="all">All 11 Categories</option>
                {WASTE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}{c.trainedInV1 ? "" : " (V2 Pending)"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="history-confidence" className="sr-only">
                Filter by confidence range
              </label>
              <select
                id="history-confidence"
                value={confidenceBand}
                onChange={(e) => setConfidenceBand(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 dark:border-emerald-900/70 dark:bg-[#081510] dark:text-slate-100"
              >
                <option value="all">Any Confidence</option>
                <option value="high">High (80% – 100%)</option>
                <option value="medium">Moderate (60% – 79%)</option>
                <option value="low">Low (&lt; 60%)</option>
              </select>
            </div>

            <div>
              <label htmlFor="history-sort" className="sr-only">
                Sort history
              </label>
              <select
                id="history-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 dark:border-emerald-900/70 dark:bg-[#081510] dark:text-slate-100"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="conf_desc">Highest Confidence</option>
                <option value="conf_asc">Lowest Confidence</option>
              </select>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-emerald-900/70 dark:bg-[#081510]">
              <span className="text-[11px] font-medium text-slate-500">Min:</span>
              <input
                type="range"
                min="0"
                max="95"
                step="5"
                value={minConfidencePct}
                onChange={(e) => setMinConfidencePct(Number(e.target.value))}
                aria-label="Minimum confidence percentage"
                className="w-full accent-eco-600"
              />
              <span className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-200">
                {minConfidencePct}%
              </span>
            </div>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:w-1/2">
            <div className="flex items-center gap-2">
              <label
                htmlFor="history-start-date"
                className="w-16 shrink-0 text-[11px] font-semibold text-slate-500"
              >
                From:
              </label>
              <input
                id="history-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 dark:border-emerald-900/70 dark:bg-[#081510] dark:text-slate-100"
              />
            </div>
            <div className="flex items-center gap-2">
              <label
                htmlFor="history-end-date"
                className="w-16 shrink-0 text-[11px] font-semibold text-slate-500"
              >
                To:
              </label>
              <input
                id="history-end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 dark:border-emerald-900/70 dark:bg-[#081510] dark:text-slate-100"
              />
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      {history.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No Prediction History Yet"
          description="Your scanned waste images and MobileNetV3 results will appear here automatically. Everything stays privately in your browser."
          actionLabel="Start Scanning"
          actionTo="/scanner"
        />
      ) : filteredRecords.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No Matching History Records"
          description="Try widening your category, confidence, or date range filters to view saved scans."
          actionLabel="Reset Filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRecords.map((rec) => {
            const cat = CATEGORY_BY_ID[rec.predicted_class];
            const pct = (rec.confidence || 0) * 100;
            return (
              <article
                key={rec.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-eco-300 dark:border-emerald-900/70 dark:bg-[#0B1E17]"
              >
                <div>
                  <div className="relative h-40 w-full bg-slate-100 dark:bg-[#081510]">
                    {rec.thumbnailDataUrl ? (
                      <img
                        src={rec.thumbnailDataUrl}
                        alt={rec.filename}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center text-slate-400">
                        <ImageOff className="h-6 w-6" />
                        <span className="mt-1 text-[11px]">Thumbnail trimmed</span>
                      </div>
                    )}
                    <span
                      className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 font-mono text-xs font-bold shadow-sm ${
                        pct < 60
                          ? "bg-amber-100 text-amber-900"
                          : "bg-white/95 text-eco-800 dark:bg-[#0B1E17]/95 dark:text-eco-300"
                      }`}
                    >
                      {pct.toFixed(1)}%
                    </span>
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        {rec.display_label}
                      </h2>
                      {cat && (
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${cat.badgeClass}`}
                        >
                          {cat.stream}
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 truncate text-xs font-medium text-slate-600 dark:text-slate-300">
                      {rec.filename}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {new Date(rec.timestamp).toLocaleString()}
                    </p>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {rec.batchId && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600 dark:bg-emerald-950 dark:text-emerald-300">
                          {rec.batchId}
                        </span>
                      )}
                      {rec.feedback?.status && (
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-eco-700 dark:bg-emerald-950/70 dark:text-eco-300">
                          Feedback: {rec.feedback.status.replace("_", " ")}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-slate-100 p-3 dark:border-emerald-950">
                  <button
                    type="button"
                    onClick={() => setSelectedRecordId(rec.id)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-eco-400 hover:bg-emerald-50 hover:text-eco-800 dark:border-emerald-900/70 dark:bg-[#081510] dark:text-slate-200"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Inspect</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(rec.id)}
                    aria-label={`Delete ${rec.filename}`}
                    className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-600 transition hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {activeModalRecord && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/70 px-4 py-8 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="History prediction details"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedRecordId(null);
          }}
        >
          <div className="w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-[#F7FAF8] shadow-2xl dark:border-emerald-900 dark:bg-[#071410]">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-[#F7FAF8]/95 px-5 py-4 backdrop-blur-sm sm:px-6 dark:border-emerald-900/70 dark:bg-[#071410]/95">
              <span className="truncate text-sm font-bold text-slate-900 dark:text-white">
                {activeModalRecord.filename}
              </span>
              <button
                type="button"
                onClick={() => setSelectedRecordId(null)}
                aria-label="Close record details"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-emerald-900/70 dark:bg-[#0B1E17] dark:text-slate-200 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
                <span>Close</span>
              </button>
            </div>
            <div className="max-h-[calc(100vh-8rem)] overflow-y-auto p-5 sm:p-6">
              <PredictionResultCard
                record={activeModalRecord}
                previewSrc={activeModalRecord.thumbnailDataUrl}
                onDownloadResult={async (rec) => {
                  await exportHistoryToPDF({
                    records: [rec],
                    title: `EcoVision AI — Scan Detail (${rec.display_label})`,
                  });
                  showToast({
                    type: "success",
                    title: "PDF Downloaded",
                    message: "Saved scan detail report.",
                  });
                }}
                onSubmitFeedback={(id, fb) => {
                  updateFeedback(id, fb);
                  showToast({
                    type: "success",
                    title: "Feedback Updated",
                    message: "Saved feedback locally in browser storage.",
                  });
                }}
              />
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(confirmDeleteId)}
        title="Delete Prediction Record?"
        message="This will permanently remove this scan from your local browser history. This action cannot be undone."
        confirmLabel="Delete Record"
        onConfirm={handleConfirmDeleteSingle}
        onCancel={() => setConfirmDeleteId(null)}
      />

      <ConfirmModal
        isOpen={confirmClearAll}
        title="Clear All Prediction History?"
        message={`You are about to remove all ${history.length} locally saved prediction record(s) and their analytics data.`}
        confirmLabel="Clear All History"
        onConfirm={handleConfirmClearAll}
        onCancel={() => setConfirmClearAll(false)}
      />
    </div>
  );
}
