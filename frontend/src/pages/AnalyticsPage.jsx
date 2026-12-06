import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Award,
  BarChart3,
  Calendar,
  FileSpreadsheet,
  FileText,
  Gauge,
  ScanLine,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import EmptyState from "../components/EmptyState";
import { useHistory } from "../contexts/HistoryContext";
import { useToast } from "../contexts/ToastContext";
import { CATEGORY_BY_ID, WASTE_CATEGORIES } from "../data/categories";
import { exportHistoryToCSV, exportHistoryToPDF } from "../utils/exportReports";

const DARK_TOOLTIP_PROPS = {
  cursor: { fill: "rgba(16, 185, 129, 0.08)" },
  contentStyle: {
    backgroundColor: "#0D221A",
    borderColor: "#065F46",
    borderRadius: "12px",
    color: "#F1F5F9",
    fontSize: "12px",
  },
  itemStyle: { color: "#E2E8F0" },
  labelStyle: { color: "#6EE7B7", fontWeight: 600 },
};

export default function AnalyticsPage() {
  const { history } = useHistory();
  const { showToast } = useToast();

  const [dateMode, setDateMode] = useState("all"); // 'all' | 'custom'
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const filtered = useMemo(() => {
    if (dateMode === "all") return history;
    return history.filter((rec) => {
      const ts = new Date(rec.timestamp).getTime();
      if (startDate && ts < new Date(`${startDate}T00:00:00`).getTime()) {
        return false;
      }
      if (endDate && ts > new Date(`${endDate}T23:59:59.999`).getTime()) {
        return false;
      }
      return true;
    });
  }, [history, dateMode, startDate, endDate]);

  const metrics = useMemo(() => {
    const total = filtered.length;
    if (total === 0) {
      return {
        total: 0,
        avgConfidence: 0,
        topCategory: "—",
        topCount: 0,
        categoryStats: [],
        dailyTrends: [],
        confidenceBuckets: [],
      };
    }

    const avgConfidence =
      (filtered.reduce((sum, r) => sum + (r.confidence || 0), 0) / total) * 100;

    const byCat = Object.fromEntries(
      WASTE_CATEGORIES.map((c) => [
        c.id,
        {
          id: c.id,
          name: c.name,
          shortName: c.shortName,
          color: c.accentHex,
          count: 0,
          confSum: 0,
        },
      ])
    );

    const byDate = {};
    const buckets = [
      { bucket: "< 60%", count: 0, fill: "#F59E0B" },
      { bucket: "60–74%", count: 0, fill: "#38BDF8" },
      { bucket: "75–89%", count: 0, fill: "#34D399" },
      { bucket: "90–100%", count: 0, fill: "#059669" },
    ];

    for (const rec of filtered) {
      const cat = byCat[rec.predicted_class];
      if (cat) {
        cat.count += 1;
        cat.confSum += (rec.confidence || 0) * 100;
      }

      const dayKey = new Date(rec.timestamp).toISOString().slice(0, 10);
      byDate[dayKey] = (byDate[dayKey] || 0) + 1;

      const pct = (rec.confidence || 0) * 100;
      if (pct < 60) buckets[0].count += 1;
      else if (pct < 75) buckets[1].count += 1;
      else if (pct < 90) buckets[2].count += 1;
      else buckets[3].count += 1;
    }

    const categoryStats = Object.values(byCat).map((c) => ({
      ...c,
      avgConfidence: c.count > 0 ? Number((c.confSum / c.count).toFixed(1)) : 0,
    }));

    const sortedByCount = [...categoryStats].sort((a, b) => b.count - a.count);
    const top = sortedByCount[0];

    const dailyTrends = Object.entries(byDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, count }));

    return {
      total,
      avgConfidence,
      topCategory: top?.count > 0 ? top.name : "—",
      topCount: top?.count || 0,
      categoryStats,
      dailyTrends,
      confidenceBuckets: buckets,
    };
  }, [filtered]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Date Filter Controls */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-eco-600 dark:text-eco-400">
            <BarChart3 className="h-4 w-4" />
            <span>Personal Scan Analytics</span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Analytics Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Computed directly from your browser-saved prediction history—zero simulated records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-emerald-900/70 dark:bg-[#0B1E17]">
            <button
              type="button"
              onClick={() => setDateMode("all")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                dateMode === "all"
                  ? "bg-eco-600 text-white"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              All Time
            </button>
            <button
              type="button"
              onClick={() => setDateMode("custom")}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                dateMode === "custom"
                  ? "bg-eco-600 text-white"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Custom Range</span>
            </button>
          </div>

          {filtered.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => {
                  exportHistoryToCSV(filtered, "ecovision-analytics");
                  showToast({
                    type: "success",
                    title: "CSV Exported",
                    message: `Exported ${filtered.length} analytics record(s).`,
                  });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-eco-400 dark:border-emerald-900/70 dark:bg-[#0B1E17] dark:text-slate-200"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-eco-600" />
                <span>CSV</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await exportHistoryToPDF({
                    records: filtered,
                    title: "EcoVision AI — Personal Analytics Report",
                    filenamePrefix: "ecovision-analytics",
                  });
                  showToast({
                    type: "success",
                    title: "PDF Report Ready",
                    message: "Downloaded analytics PDF report.",
                  });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-eco-600 px-3 py-2 text-xs font-semibold text-white hover:bg-eco-700"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Export PDF</span>
              </button>
            </>
          )}
        </div>
      </div>

      {dateMode === "custom" && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-emerald-900/70 dark:bg-[#0B1E17]">
          <div className="flex items-center gap-2">
            <label htmlFor="analytics-start" className="text-xs font-semibold text-slate-500">
              Start Date:
            </label>
            <input
              id="analytics-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs dark:border-emerald-900/70 dark:bg-[#081510] dark:text-white"
            />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="analytics-end" className="text-xs font-semibold text-slate-500">
              End Date:
            </label>
            <input
              id="analytics-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs dark:border-emerald-900/70 dark:bg-[#081510] dark:text-white"
            />
          </div>
        </div>
      )}

      {history.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No Analytics Data Yet"
          description="Scan your first waste item in the AI Scanner to unlock live category distributions, confidence histograms, and activity trends."
          actionLabel="Start Scanning"
          actionTo="/scanner"
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No Scans in Selected Date Range"
          description="No locally stored predictions fall within your chosen start and end dates."
          actionLabel="Show All Time"
          onAction={() => {
            setDateMode("all");
            setStartDate("");
            setEndDate("");
          }}
        />
      ) : (
        <>
          {/* KPI Row */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Total Predictions</span>
                <ScanLine className="h-4 w-4 text-eco-600" />
              </div>
              <p className="mt-2 font-mono text-3xl font-extrabold text-slate-900 dark:text-white">
                {metrics.total}
              </p>
              <p className="mt-1 text-xs text-slate-500">Saved locally in browser</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Most Frequent Category</span>
                <Award className="h-4 w-4 text-eco-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                {metrics.topCategory}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {metrics.topCount} classification(s)
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Average Confidence</span>
                <Gauge className="h-4 w-4 text-eco-600" />
              </div>
              <p className="mt-2 font-mono text-3xl font-extrabold text-eco-600 dark:text-eco-400">
                {metrics.avgConfidence.toFixed(1)}%
              </p>
              <p className="mt-1 text-xs text-slate-500">Mean top softmax probability</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Active Scan Days</span>
                <Activity className="h-4 w-4 text-eco-600" />
              </div>
              <p className="mt-2 font-mono text-3xl font-extrabold text-slate-900 dark:text-white">
                {metrics.dailyTrends.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">Distinct dates recorded</p>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* 1. Category Distribution */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Category Distribution
              </h2>
              <p className="text-xs text-slate-500">
                Share of detected waste items across all {WASTE_CATEGORIES.length} taxonomy categories
              </p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={metrics.categoryStats.filter((c) => c.count > 0)}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {metrics.categoryStats
                        .filter((c) => c.count > 0)
                        .map((entry) => (
                          <Cell key={entry.id} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip {...DARK_TOOLTIP_PROPS} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 2. Prediction Activity Trends */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Prediction Activity Trend
              </h2>
              <p className="text-xs text-slate-500">
                Number of classified images per calendar day
              </p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metrics.dailyTrends}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                    <Tooltip {...DARK_TOOLTIP_PROPS} />
                    <Area
                      type="monotone"
                      dataKey="count"
                      name="Scans"
                      stroke="#10B981"
                      fill="#10B981"
                      fillOpacity={0.2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 3. Category Comparison (Counts vs Avg Confidence) */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Category Comparison (Scans &amp; Avg Confidence %)
              </h2>
              <p className="text-xs text-slate-500">
                Compare volume and average confidence across categories
              </p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.categoryStats} margin={{ bottom: 14 }}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                    <XAxis
                      dataKey="shortName"
                      interval={0}
                      angle={-25}
                      textAnchor="end"
                      height={52}
                      tick={{ fontSize: 10, fill: "#64748b" }}
                    />
                    <YAxis yAxisId="left" allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                    <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748b" }} />
                    <Tooltip {...DARK_TOOLTIP_PROPS} />
                    <Legend />
                    <Bar yAxisId="left" dataKey="count" name="Scan Count" fill="#059669" radius={[4, 4, 0, 0]} />
                    <Bar yAxisId="right" dataKey="avgConfidence" name="Avg Confidence (%)" fill="#34D399" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 4. Confidence Distribution */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Confidence Distribution
              </h2>
              <p className="text-xs text-slate-500">
                Spread of prediction certainty across saved scans
              </p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.confidenceBuckets}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                    <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: "#64748b" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                    <Tooltip {...DARK_TOOLTIP_PROPS} />
                    <Bar dataKey="count" name="Predictions" radius={[6, 6, 0, 0]}>
                      {metrics.confidenceBuckets.map((b) => (
                        <Cell key={b.bucket} fill={b.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Recent Prediction Activity */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Recent Prediction Activity
              </h2>
              <Link
                to="/history"
                className="text-xs font-semibold text-eco-700 hover:underline dark:text-eco-400"
              >
                View full history →
              </Link>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-emerald-950">
              {filtered.slice(0, 6).map((rec) => {
                const cat = CATEGORY_BY_ID[rec.predicted_class];
                return (
                  <div
                    key={rec.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      {rec.thumbnailDataUrl ? (
                        <img
                          src={rec.thumbnailDataUrl}
                          alt={rec.filename}
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-400 dark:bg-emerald-950">
                          <ScanLine className="h-4 w-4" />
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">
                          {rec.display_label}
                        </p>
                        <p className="text-[11px] text-slate-500">{rec.filename}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {cat && (
                        <span
                          className={`hidden rounded-full border px-2 py-0.5 text-[10px] font-semibold sm:inline-block ${cat.badgeClass}`}
                        >
                          {cat.stream}
                        </span>
                      )}
                      <span className="font-mono font-bold text-eco-700 dark:text-eco-400">
                        {((rec.confidence || 0) * 100).toFixed(1)}%
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(rec.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
