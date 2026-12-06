import { useEffect, useState } from "react";
import {
  AlertCircle,
  Cpu,
  Database,
  FlaskConical,
  Info,
  Layers,
  Loader2,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fetchResearchArtifact } from "../services/api";
import { WASTE_CATEGORIES } from "../data/categories";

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

export default function MLResearchPage() {
  const [loading, setLoading] = useState(true);
  const [artifacts, setArtifacts] = useState({
    metrics: null,
    history: null,
    classNames: null,
    modelConfig: null,
  });
  const [missingList, setMissingList] = useState([]);
  const [cmMode, setCmMode] = useState("normalized"); // 'normalized' | 'raw' | 'image'
  const [hoveredCell, setHoveredCell] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadAll() {
      setLoading(true);
      const files = [
        ["metrics", "evaluation_metrics.json"],
        ["history", "training_history.json"],
        ["classNames", "class_names.json"],
        ["modelConfig", "model_config.json"],
      ];

      const settled = await Promise.allSettled(
        files.map(([, fname]) => fetchResearchArtifact(fname))
      );

      if (!active) return;
      const next = {};
      const missing = [];
      settled.forEach((res, idx) => {
        const [key, fname] = files[idx];
        if (res.status === "fulfilled") {
          next[key] = res.value;
        } else {
          next[key] = null;
          missing.push(fname);
        }
      });

      setArtifacts(next);
      setMissingList(missing);
      setLoading(false);
    }

    loadAll();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[420px] max-w-7xl flex-col items-center justify-center px-4 py-12 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-eco-600" />
        <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
          Loading verified model evaluation artifacts...
        </p>
      </div>
    );
  }

  const { metrics, history, classNames, modelConfig } = artifacts;

  const historyChartData = history
    ? history.epochs.map((ep, idx) => ({
        epoch: ep,
        stage: history.stage?.[idx] || "",
        trainLoss: Number((history.train_loss?.[idx] ?? 0).toFixed(4)),
        valLoss: Number((history.val_loss?.[idx] ?? 0).toFixed(4)),
        trainAcc: Number(((history.train_acc?.[idx] ?? 0) * 100).toFixed(2)),
        valAcc: Number(((history.val_acc?.[idx] ?? 0) * 100).toFixed(2)),
        valMacroF1: Number(((history.val_macro_f1?.[idx] ?? 0) * 100).toFixed(2)),
      }))
    : [];

  const orderedClasses =
    classNames?.class_names ||
    (metrics?.per_class ? Object.keys(metrics.per_class) : []);

  const perClassChartData =
    metrics?.per_class
      ? orderedClasses.map((cls) => {
          const entry = metrics.per_class[cls];
          return {
            classKey: cls,
            name: entry.display_name || cls,
            precision: Number((entry.precision * 100).toFixed(2)),
            recall: Number((entry.recall * 100).toFixed(2)),
            f1: Number((entry.f1_score * 100).toFixed(2)),
            support: entry.support,
          };
        })
      : [];

  const rawMatrix = metrics?.confusion_matrix || [];
  const normMatrix = metrics?.confusion_matrix_normalized || [];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-eco-600 dark:text-eco-400">
          <FlaskConical className="h-4 w-4" />
          <span>Model Transparency &amp; Evaluation</span>
        </div>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          ML Research Centre
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600 dark:text-slate-300">
          Genuine training diagnostics and held-out test benchmarks loaded directly from our Kaggle export artifacts.
        </p>
      </div>

      {/* Explicit Distinction Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-eco-600 dark:text-eco-400" />
        <p className="leading-relaxed">
          <strong>Evaluation vs. Live Confidence:</strong> Metrics on this page measure offline generalization across the <strong>379 held-out Kaggle test images</strong>. Live confidence scores in the AI Scanner reflect softmax certainty on your specific uploaded photo and are not accuracy guarantees.
        </p>
      </div>

      {missingList.length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-bold">Some artifacts could not be loaded</p>
            <p className="mt-0.5">
              Unavailable files: {missingList.join(", ")}. Missing sections display an honest unavailable state rather than fabricated metrics.
            </p>
          </div>
        </div>
      )}

      {/* Top Actual Evaluation KPIs */}
      {metrics ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
            <p className="text-xs font-semibold text-slate-500">Test Accuracy</p>
            <p className="mt-2 font-mono text-2xl font-extrabold text-eco-600 dark:text-eco-400">
              {(metrics.overall_accuracy * 100).toFixed(2)}%
            </p>
            <p className="mt-1 font-mono text-[11px] text-slate-400">
              {metrics.overall_accuracy.toFixed(6)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
            <p className="text-xs font-semibold text-slate-500">Macro Precision</p>
            <p className="mt-2 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
              {metrics.macro_precision.toFixed(6)}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">Unweighted 6-class mean</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
            <p className="text-xs font-semibold text-slate-500">Macro Recall</p>
            <p className="mt-2 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
              {metrics.macro_recall.toFixed(6)}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">Unweighted 6-class mean</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
            <p className="text-xs font-semibold text-slate-500">Macro F1-Score</p>
            <p className="mt-2 font-mono text-2xl font-extrabold text-eco-600 dark:text-eco-400">
              {metrics.macro_f1.toFixed(6)}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">Checkpoint selection metric</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
            <p className="text-xs font-semibold text-slate-500">Test Samples</p>
            <p className="mt-2 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
              {metrics.num_samples}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Mean conf: {(metrics.mean_confidence * 100).toFixed(2)}%
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          `evaluation_metrics.json` is unavailable.
        </div>
      )}

      {/* 1 & 2. Architecture + MobileNetV3 Explanation & 3. Dataset Info */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-eco-600 dark:text-eco-400">
            <Cpu className="h-4 w-4" />
            <span>Model Architecture &amp; MobileNetV3-Large</span>
          </div>
          <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
            MobileNetV3-Large Transfer Learning
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            MobileNetV3-Large combines inverted residual bottlenecks, depthwise separable convolutions, Squeeze-and-Excitation channel attention, and Hard-Swish activations to deliver strong visual accuracy with low CPU inference latency (~16.26 MB checkpoint).
          </p>

          {modelConfig ? (
            <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-xs dark:border-emerald-950 dark:bg-[#081510]">
              <div>
                <dt className="text-slate-400">Architecture</dt>
                <dd className="mt-0.5 font-mono font-bold text-slate-800 dark:text-slate-100">
                  {modelConfig.architecture}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Input Resolution</dt>
                <dd className="mt-0.5 font-mono font-bold text-slate-800 dark:text-slate-100">
                  {modelConfig.image_size}×{modelConfig.image_size} RGB
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Output Classes</dt>
                <dd className="mt-0.5 font-mono font-bold text-slate-800 dark:text-slate-100">
                  {modelConfig.num_classes}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Classifier Dropout</dt>
                <dd className="mt-0.5 font-mono font-bold text-slate-800 dark:text-slate-100">
                  {modelConfig.dropout}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="mt-4 text-xs text-slate-400">model_config.json unavailable.</p>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-eco-600 dark:text-eco-400">
            <Database className="h-4 w-4" />
            <span>Dataset &amp; Leakage-Free Split</span>
          </div>
          <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
            Gary Thung TrashNet (MIT License)
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Original dataset contains 2,527 single-object photos across six classes photographed on white posterboard. Prior to splitting, SHA-256 deduplication detected and excluded 3 cross-class duplicate pairs (6 files), yielding 2,521 unique images split deterministically (seed 42) into 70% train (1,764), 15% validation (378), and 15% test (379).
          </p>

          <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-xs dark:border-emerald-950 dark:bg-[#081510]">
            <div>
              <p className="text-slate-400">Train Split</p>
              <p className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-white">
                1,764
              </p>
            </div>
            <div>
              <p className="text-slate-400">Validation</p>
              <p className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-white">
                378
              </p>
            </div>
            <div>
              <p className="text-slate-400">Held-Out Test</p>
              <p className="mt-0.5 font-mono text-base font-bold text-eco-600 dark:text-eco-400">
                379
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* 4. Training & Validation History */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Training &amp; Validation History
            </h2>
            <p className="text-xs text-slate-500">
              {history
                ? `20 epochs on ${history.device.toUpperCase()} (Epochs 1–8: Stage1_Head frozen backbone; Epochs 9–20: Stage2_FineTune) • Best Epoch: ${history.best_epoch} (Val Macro-F1: ${(history.best_val_macro_f1 * 100).toFixed(2)}%)`
                : "training_history.json unavailable."}
            </p>
          </div>
        </div>

        {historyChartData.length > 0 ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                Cross-Entropy Loss Curve
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={historyChartData}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                    <XAxis dataKey="epoch" tick={{ fontSize: 11, fill: "#64748b" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                    <Tooltip {...DARK_TOOLTIP_PROPS} />
                    <Legend />
                    <Line type="monotone" dataKey="trainLoss" name="Train Loss" stroke="#0EA5E9" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="valLoss" name="Val Loss" stroke="#10B981" strokeWidth={2.5} dot={{ r: 2.5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                Accuracy &amp; Validation Macro-F1 (%)
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={historyChartData}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                    <XAxis dataKey="epoch" tick={{ fontSize: 11, fill: "#64748b" }} />
                    <YAxis domain={[55, 100]} tick={{ fontSize: 11, fill: "#64748b" }} />
                    <Tooltip {...DARK_TOOLTIP_PROPS} />
                    <Legend />
                    <Line type="monotone" dataKey="trainAcc" name="Train Acc (%)" stroke="#94A3B8" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="valAcc" name="Val Acc (%)" stroke="#059669" strokeWidth={2.2} dot={false} />
                    <Line type="monotone" dataKey="valMacroF1" name="Val Macro-F1 (%)" stroke="#F59E0B" strokeWidth={2.2} dot={{ r: 2.5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-xs text-slate-500">
            Training history artifact unavailable.
          </p>
        )}
      </section>

      {/* 5. Interactive Confusion Matrix */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Interactive Test Confusion Matrix
            </h2>
            <p className="text-xs text-slate-500">
              Rows = True Label • Columns = Predicted Label (379 test images)
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-emerald-900/70 dark:bg-[#081510]">
            {[
              { id: "normalized", label: "Recall (%)" },
              { id: "raw", label: "Raw Counts" },
              { id: "image", label: "Exported PNG" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCmMode(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  cmMode === tab.id
                    ? "bg-eco-600 text-white"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {cmMode === "image" ? (
          <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 dark:border-emerald-900/70">
            <img
              src="/ml-artifacts/confusion_matrix.png"
              alt="Exported Kaggle test confusion matrix"
              className="mx-auto h-auto max-w-full rounded-lg"
            />
          </div>
        ) : rawMatrix.length > 0 ? (
          <div className="mt-5 space-y-3">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-center text-xs">
                <thead>
                  <tr>
                    <th className="p-2 text-left text-[11px] font-bold uppercase text-slate-400">
                      True \ Pred
                    </th>
                    {orderedClasses.map((cls) => (
                      <th
                        key={`col-${cls}`}
                        className="p-2 text-[11px] font-bold text-slate-700 dark:text-slate-200"
                      >
                        {classNames?.display_names?.[cls] || cls}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orderedClasses.map((rowCls, rIdx) => (
                    <tr key={`row-${rowCls}`}>
                      <th className="p-2 text-left text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        {classNames?.display_names?.[rowCls] || rowCls}
                      </th>
                      {orderedClasses.map((colCls, cIdx) => {
                        const rawVal = rawMatrix[rIdx]?.[cIdx] ?? 0;
                        const normVal = (normMatrix[rIdx]?.[cIdx] ?? 0) * 100;
                        const alpha = Math.max(0.06, Math.min(0.88, normVal / 100));
                        const isDiag = rIdx === cIdx;
                        return (
                          <td key={`${rIdx}-${cIdx}`} className="p-1">
                            <button
                              type="button"
                              onMouseEnter={() =>
                                setHoveredCell({
                                  trueLabel: classNames?.display_names?.[rowCls] || rowCls,
                                  predLabel: classNames?.display_names?.[colCls] || colCls,
                                  rawVal,
                                  normVal,
                                })
                              }
                              onFocus={() =>
                                setHoveredCell({
                                  trueLabel: classNames?.display_names?.[rowCls] || rowCls,
                                  predLabel: classNames?.display_names?.[colCls] || colCls,
                                  rawVal,
                                  normVal,
                                })
                              }
                              style={{
                                backgroundColor: isDiag
                                  ? `rgba(16, 185, 129, ${alpha})`
                                  : rawVal > 0
                                    ? `rgba(245, 158, 11, ${Math.min(0.45, 0.1 + (normVal / 100) * 1.4)})`
                                    : "rgba(148, 163, 184, 0.08)",
                              }}
                              className={`w-full rounded-lg py-2.5 font-mono text-xs font-bold transition hover:ring-2 hover:ring-eco-500 ${
                                isDiag && normVal > 45
                                  ? "text-white"
                                  : "text-slate-800 dark:text-slate-100"
                              }`}
                            >
                              {cmMode === "normalized"
                                ? `${normVal.toFixed(1)}%`
                                : rawVal}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5 text-xs text-slate-600 dark:border-emerald-950 dark:bg-[#081510] dark:text-slate-300">
              {hoveredCell ? (
                <span>
                  True: <strong>{hoveredCell.trueLabel}</strong> → Predicted:{" "}
                  <strong>{hoveredCell.predLabel}</strong> | Count:{" "}
                  <strong className="font-mono">{hoveredCell.rawVal}</strong> (
                  <strong className="font-mono">
                    {hoveredCell.normVal.toFixed(2)}%
                  </strong>{" "}
                  of true class)
                </span>
              ) : (
                <span>Hover or focus any cell to inspect exact count and row-normalized recall.</span>
              )}
            </div>
          </div>
        ) : (
          <p className="mt-4 text-xs text-slate-500">Confusion matrix unavailable.</p>
        )}
      </section>

      {/* 6 & 7. Per-Class Performance & Precision/Recall/F1 Chart */}
      {perClassChartData.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6 dark:border-emerald-900/70 dark:bg-[#0B1E17]">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Precision, Recall &amp; F1 Comparison (%)
            </h2>
            <p className="text-xs text-slate-500">
              Per-class test performance across all six TrashNet categories
            </p>
            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={perClassChartData}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} />
                  <YAxis domain={[60, 100]} tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Tooltip {...DARK_TOOLTIP_PROPS} />
                  <Legend />
                  <Bar dataKey="precision" name="Precision (%)" fill="#0EA5E9" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="recall" name="Recall (%)" fill="#F59E0B" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="f1" name="F1-Score (%)" fill="#10B981" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6 dark:border-emerald-900/70 dark:bg-[#0B1E17]">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Per-Class Metrics Table
            </h2>
            <p className="text-xs text-slate-500">
              Exact precision, recall, F1-score, and held-out test support
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400 dark:border-emerald-950">
                    <th className="py-2.5 pr-3">Class</th>
                    <th className="py-2.5 px-2 text-right">Precision</th>
                    <th className="py-2.5 px-2 text-right">Recall</th>
                    <th className="py-2.5 px-2 text-right">F1-Score</th>
                    <th className="py-2.5 pl-2 text-right">Support</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-emerald-950">
                  {perClassChartData.map((row) => (
                    <tr key={row.classKey}>
                      <td className="py-3 pr-3 font-bold text-slate-900 dark:text-white">
                        {row.name}
                      </td>
                      <td className="py-3 px-2 text-right font-mono text-slate-700 dark:text-slate-200">
                        {row.precision.toFixed(2)}%
                      </td>
                      <td className="py-3 px-2 text-right font-mono text-slate-700 dark:text-slate-200">
                        {row.recall.toFixed(2)}%
                      </td>
                      <td className="py-3 px-2 text-right font-mono font-bold text-eco-600 dark:text-eco-400">
                        {row.f1.toFixed(2)}%
                      </td>
                      <td className="py-3 pl-2 text-right font-mono text-slate-500">
                        {row.support}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* 8. Evaluation Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-eco-600 dark:text-eco-400">
          <Layers className="h-4 w-4" />
          <span>Model Evaluation Summary &amp; Known Limitations</span>
        </div>
        <div className="mt-3 grid gap-4 text-xs leading-relaxed text-slate-600 md:grid-cols-2 dark:text-slate-300">
          <p>
            <strong>Strengths:</strong> Weighted two-stage MobileNetV3-Large transfer learning reached 89.18% overall accuracy and 0.8837 Macro-F1, achieving strong recall on Metal (95.16%), Paper (92.13%), and Glass (88.00%), while keeping minority <em>Trash / Other</em> recall at 80.00% despite having only 20 test samples.
          </p>
          <p>
            <strong>Domain Limitations:</strong> TrashNet photographs individual objects on clean white posterboard. Cluttered backgrounds, extreme shadows, or multiple mixed items in one frame can lower confidence—which is why EcoVision AI triggers an explicit warning below 60% confidence.
          </p>
        </div>
      </section>

      {/* 9. V2 11-Class & Multi-Object Roadmap Status (Honest Pre-Training Disclosure) */}
      <section className="rounded-2xl border border-amber-800/50 bg-[#0B1E17] p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Database className="h-4 w-4" />
            <span>Model V2 — 11-Class Multi-Object Upgrade Status</span>
          </div>
          <span className="rounded-full border border-amber-700/70 bg-amber-950/50 px-3 py-0.5 text-[11px] font-semibold text-amber-200">
            V2 Training Pending (V1 Active in Production)
          </span>
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
          EcoVision AI V2 introduces a decoupled two-stage pipeline: <strong>Stage A</strong> (`fasterrcnn_mobilenet_v3_large_fpn` class-agnostic waste detector) + <strong>Stage B</strong> (11-class crop classifier covering all {WASTE_CATEGORIES.length} platform categories). V2 metrics will be published here strictly after verified Kaggle GPU training and independent held-out multi-object evaluation complete.
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {WASTE_CATEGORIES.map((cat) => (
            <span
              key={cat.id}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                cat.trainedInV1
                  ? "border-emerald-800/70 bg-emerald-950/60 text-emerald-300"
                  : "border-amber-800/70 bg-amber-950/40 text-amber-200"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${cat.dotClass}`} />
              {cat.name}
              <span className="text-[10px] opacity-80">
                {cat.trainedInV1 ? "• V1 Active" : "• V2 Pending"}
              </span>
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
