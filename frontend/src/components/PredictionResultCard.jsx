import { useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  Download,
  Flag,
  Leaf,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ConfidenceRing from "./ConfidenceRing";
import { CATEGORY_BY_ID } from "../data/categories";

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-emerald-900 dark:bg-[#0D221A] dark:text-white">
      <p className="font-semibold">{item.displayLabel}</p>
      <p className="mt-0.5 font-mono text-eco-600 dark:text-eco-400">
        {item.percent.toFixed(2)}%
      </p>
    </div>
  );
}

export default function PredictionResultCard({
  record,
  previewSrc,
  onScanAnother,
  onDownloadResult,
  onEstimateImpact,
  onSubmitFeedback,
}) {
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState(
    record?.feedback?.reason || ""
  );

  if (!record) return null;

  const category = CATEGORY_BY_ID[record.predicted_class];
  const isLowConfidence = (record.confidence || 0) < 0.6;
  const feedbackStatus = record.feedback?.status || "";

  const chartData = (record.probabilities || []).map((item) => ({
    className: item.class_name,
    displayLabel: item.display_label,
    percent: Number(((item.probability || 0) * 100).toFixed(2)),
    isTop: item.class_name === record.predicted_class,
  }));

  const handleFeedbackClick = (status) => {
    if (status === "reported") {
      setShowReportForm(true);
      return;
    }
    setShowReportForm(false);
    onSubmitFeedback(record.id, { status });
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    onSubmitFeedback(record.id, {
      status: "reported",
      reason: reportReason.trim() || "User flagged possible misclassification.",
    });
    setShowReportForm(false);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Low-Confidence Warning (< 60%) */}
      {isLowConfidence && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-800/80 dark:bg-amber-950/50 dark:text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <p className="font-bold">
              Low Prediction Confidence ({((record.confidence || 0) * 100).toFixed(1)}%)
            </p>
            <p className="mt-1 leading-relaxed">
              The highest class probability is below 60%. For more reliable sorting guidance, capture a clearer, well-lit image with a single item centered against a simple background.
            </p>
          </div>
        </div>
      )}

      {/* Top Hero Summary Card */}
      <div className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            {(previewSrc || record.thumbnailDataUrl) && (
              <img
                src={previewSrc || record.thumbnailDataUrl}
                alt={record.filename || "Classified waste item"}
                className="h-20 w-20 shrink-0 rounded-xl border border-slate-200 object-cover dark:border-emerald-900/70"
              />
            )}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-eco-700 dark:text-eco-400">
                <CheckCircle2 className="h-4 w-4" />
                <span>Predicted Waste Category</span>
              </div>
              <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {record.display_label}
              </h3>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {category && (
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${category.badgeClass}`}
                  >
                    {category.stream}
                  </span>
                )}
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {record.architecture} • {record.device} • {record.inference_time_ms} ms
                </span>
              </div>
            </div>
          </div>

          <ConfidenceRing confidence={record.confidence} />
        </div>

        {/* All Six Probabilities Chart + Bars */}
        <div className="mt-6 grid gap-5 border-t border-slate-100 pt-5 lg:grid-cols-12 dark:border-emerald-950">
          <div className="lg:col-span-7">
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              All {record.probabilities?.length || 6} Active Model Probabilities
            </h4>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 6, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#334155"
                    strokeOpacity={0.18}
                  />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                  />
                  <YAxis
                    type="category"
                    dataKey="displayLabel"
                    width={95}
                    tick={{ fontSize: 11, fill: "#64748b", fontWeight: 600 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="percent" radius={[0, 6, 6, 0]} barSize={17}>
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.className}
                        fill={
                          entry.isTop
                            ? isLowConfidence
                              ? "#F59E0B"
                              : "#10B981"
                            : "#94A3B8"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-2 lg:col-span-5">
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              Ranked Breakdown
            </h4>
            {(record.probabilities || []).map((item) => {
              const pct = (item.probability || 0) * 100;
              const isTop = item.class_name === record.predicted_class;
              return (
                <div key={item.class_name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={
                        isTop
                          ? "font-bold text-eco-700 dark:text-eco-300"
                          : "font-medium text-slate-600 dark:text-slate-300"
                      }
                    >
                      {item.display_label}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                      {pct.toFixed(2)}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-emerald-950">
                    <div
                      className={`h-full rounded-full ${
                        isTop
                          ? isLowConfidence
                            ? "bg-amber-500"
                            : "bg-eco-500"
                          : "bg-slate-300 dark:bg-slate-600"
                      }`}
                      style={{ width: `${Math.max(1.5, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recommendations, Disposal & Environmental Context */}
      {category && (
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-emerald-900/60 dark:bg-[#0B1E17]">
            <h4 className="text-xs font-bold uppercase tracking-wider text-eco-700 dark:text-eco-400">
              Recycling Recommendation
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {category.guidance}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-emerald-900/60 dark:bg-[#0B1E17]">
            <h4 className="text-xs font-bold uppercase tracking-wider text-eco-700 dark:text-eco-400">
              Disposal Instructions
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {category.disposalInstructions}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-emerald-900/60 dark:bg-[#0B1E17]">
            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-eco-700 dark:text-eco-400">
              <Leaf className="h-3.5 w-3.5" />
              <span>Environmental Note</span>
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {category.environmentalBenefits[0]}
            </p>
          </div>
        </div>
      )}

      {/* Primary Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-emerald-900/60 dark:bg-[#0B1E17]">
        <div className="flex flex-wrap items-center gap-2">
          {onScanAnother && (
            <button
              type="button"
              onClick={onScanAnother}
              className="inline-flex items-center gap-1.5 rounded-xl bg-eco-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-eco-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Scan Another Image</span>
            </button>
          )}

          {onDownloadResult && (
            <button
              type="button"
              onClick={() => onDownloadResult(record)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-eco-400 hover:text-eco-700 dark:border-emerald-900/70 dark:bg-[#0D2119] dark:text-slate-200"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Result</span>
            </button>
          )}

          <Link
            to={`/knowledge/${record.predicted_class}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-eco-400 hover:text-eco-700 dark:border-emerald-900/70 dark:bg-[#0D2119] dark:text-slate-200"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>View Recycling Guide</span>
          </Link>

          {onEstimateImpact && (
            <button
              type="button"
              onClick={() => onEstimateImpact(record.predicted_class)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs font-semibold text-eco-800 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-eco-300"
            >
              <Calculator className="h-3.5 w-3.5" />
              <span>Estimate Environmental Impact</span>
            </button>
          )}
        </div>

        {/* Local Feedback Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Accuracy feedback:
          </span>
          <button
            type="button"
            onClick={() => handleFeedbackClick("helpful")}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
              feedbackStatus === "helpful"
                ? "border-eco-500 bg-emerald-50 text-eco-700 dark:bg-emerald-950 dark:text-eco-300"
                : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-emerald-900/70 dark:text-slate-300"
            }`}
          >
            <ThumbsUp className="h-3.5 w-3.5" />
            <span>Helpful</span>
          </button>

          <button
            type="button"
            onClick={() => handleFeedbackClick("not_helpful")}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
              feedbackStatus === "not_helpful"
                ? "border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-emerald-900/70 dark:text-slate-300"
            }`}
          >
            <ThumbsDown className="h-3.5 w-3.5" />
            <span>Not Helpful</span>
          </button>

          <button
            type="button"
            onClick={() => handleFeedbackClick("reported")}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
              feedbackStatus === "reported"
                ? "border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-emerald-900/70 dark:text-slate-300"
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            <span>Report Incorrect Classification</span>
          </button>
        </div>
      </div>

      {/* Optional Incorrect Classification Explanation Form */}
      {showReportForm && (
        <form
          onSubmit={handleReportSubmit}
          className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 dark:border-rose-900/60 dark:bg-rose-950/30"
        >
          <label
            htmlFor={`report-reason-${record.id}`}
            className="block text-xs font-bold text-slate-900 dark:text-white"
          >
            Why does this classification look incorrect? (Stored locally in your browser only)
          </label>
          <textarea
            id={`report-reason-${record.id}`}
            rows={2}
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Optional: e.g., Item is actually clear PET plastic bottle, not glass..."
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-eco-500 focus:outline-none dark:border-emerald-900/70 dark:bg-[#0B1E17] dark:text-slate-100"
          />
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Note: Feedback is saved locally for your records and does not retrain the model or transmit to the backend.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowReportForm(false)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-white dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Save Feedback Locally
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
