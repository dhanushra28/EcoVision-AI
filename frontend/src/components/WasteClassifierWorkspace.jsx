import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  ImagePlus,
  Loader2,
  RotateCcw,
  Sparkles,
  Upload,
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
import { CATEGORY_BY_ID } from "../data/categories";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/bmp",
]);
const MAX_FILE_BYTES = 10 * 1024 * 1024;

function formatBytes(bytes) {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function ProbabilityTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-slate-900">{item.displayLabel}</p>
      <p className="mt-0.5 font-mono text-eco-700">{item.percent.toFixed(2)}%</p>
    </div>
  );
}

export default function WasteClassifierWorkspace({ apiBaseUrl, isModelReady }) {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [prediction, setPrediction] = useState(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const validateFile = (file) => {
    if (!file) return "No file selected.";
    if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
      return `Unsupported file type (${file.type || "unknown"}). Please upload a JPEG, PNG, WEBP, or BMP image.`;
    }
    if (file.size === 0) {
      return "Selected file is empty.";
    }
    if (file.size > MAX_FILE_BYTES) {
      return `File size (${formatBytes(file.size)}) exceeds the 10 MB upload limit.`;
    }
    return "";
  };

  const runClassification = async (fileToClassify) => {
    if (!fileToClassify) return;

    setIsLoading(true);
    setError("");
    setPrediction(null);

    const formData = new FormData();
    formData.append("file", fileToClassify);

    try {
      const response = await fetch(`${apiBaseUrl}/api/predict`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          data?.detail || `Classification failed with HTTP ${response.status}`
        );
      }

      setPrediction(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the classification service."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelected = (file) => {
    if (!file) return;
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const nextUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(nextUrl);
    setPrediction(null);
    setError("");
    runClassification(file);
  };

  const handleInputChange = (event) => {
    const file = event.target.files?.[0];
    handleFileSelected(file);
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    handleFileSelected(file);
  };

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl("");
    setPrediction(null);
    setError("");
  };

  const matchedCategory = prediction
    ? CATEGORY_BY_ID[prediction.predicted_class]
    : null;

  const chartData = (prediction?.probabilities || []).map((item) => ({
    className: item.class_name,
    displayLabel: item.display_label,
    percent: Number((item.probability * 100).toFixed(2)),
    isTop: item.class_name === prediction?.predicted_class,
  }));

  return (
    <section className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Waste Image Classification Workspace
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Upload a waste image to run real-time MobileNetV3 inference via{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">
              POST /api/predict
            </code>
            .
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
            isModelReady
              ? "border-eco-200 bg-eco-50 text-eco-700"
              : "border-amber-200 bg-amber-50 text-amber-700"
          }`}
        >
          <Cpu className="h-3.5 w-3.5" />
          {isModelReady ? "Live MobileNetV3 Model" : "Waiting for Backend Model"}
        </span>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        {/* Upload & Preview Column */}
        <div className="space-y-4 lg:col-span-5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/bmp"
            onChange={handleInputChange}
            className="hidden"
          />

          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`group relative flex min-h-[260px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed p-5 text-center transition ${
              isDragging
                ? "border-eco-500 bg-eco-50/70"
                : "border-slate-200 bg-slate-50/70 hover:border-eco-400 hover:bg-eco-50/30"
            }`}
          >
            {previewUrl ? (
              <div className="flex w-full flex-col items-center">
                <img
                  src={previewUrl}
                  alt="Selected waste preview"
                  className="max-h-52 w-auto rounded-lg border border-slate-200 object-contain shadow-sm"
                />
                <p className="mt-3 max-w-full truncate text-xs font-medium text-slate-700">
                  {selectedFile?.name}
                </p>
                <p className="text-[11px] text-slate-400">
                  {formatBytes(selectedFile?.size)} • Click or drop another image to replace
                </p>
              </div>
            ) : (
              <>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-eco-200 bg-eco-50 text-eco-700 transition group-hover:scale-105">
                  <ImagePlus className="h-6 w-6" />
                </div>
                <p className="mt-4 text-sm font-semibold text-slate-900">
                  Drop an image here or click to browse
                </p>
                <p className="mt-1 max-w-xs text-xs text-slate-500">
                  Supports JPEG, PNG, WEBP, and BMP up to 10 MB.
                </p>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:border-eco-300 hover:bg-eco-50 hover:text-eco-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{selectedFile ? "Change Image" : "Select Image"}</span>
            </button>

            {selectedFile && (
              <>
                <button
                  type="button"
                  onClick={() => runClassification(selectedFile)}
                  disabled={isLoading}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-eco-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-eco-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Classifying...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Classify</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isLoading}
                  title="Clear image and result"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-500 transition hover:border-slate-300 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/80 px-4 py-3 text-xs text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <p className="font-semibold">Classification Error</p>
                <p className="mt-0.5 text-rose-700">{error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Real Prediction & Recharts Panel */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-100 bg-slate-50/60 p-5 lg:col-span-7">
          {isLoading ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center text-center">
              <Loader2 className="h-8 w-8 animate-spin text-eco-600" />
              <p className="mt-3 text-sm font-semibold text-slate-900">
                Running MobileNetV3 Inference
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Resizing image to 224×224 and computing softmax probabilities...
              </p>
            </div>
          ) : prediction ? (
            <div className="space-y-5">
              {/* Top Prediction Summary */}
              <div className="rounded-xl border border-eco-200 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium text-eco-700">
                      <CheckCircle2 className="h-4 w-4 text-eco-600" />
                      <span>Predicted Category</span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2.5">
                      <h3 className="text-2xl font-semibold tracking-tight text-slate-900">
                        {prediction.display_label}
                      </h3>
                      {matchedCategory && (
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${matchedCategory.badgeClass}`}
                        >
                          {matchedCategory.stream}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Confidence
                    </div>
                    <div className="mt-0.5 font-mono text-2xl font-semibold text-eco-700">
                      {(prediction.confidence * 100).toFixed(2)}%
                    </div>
                  </div>
                </div>

                {matchedCategory && (
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                    {matchedCategory.guidance}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 pt-2.5 text-[11px] text-slate-400">
                  <span>Model: {prediction.architecture}</span>
                  <span>Device: {prediction.device}</span>
                  <span>Latency: {prediction.inference_time_ms} ms</span>
                </div>
              </div>

              {/* Recharts Probability Distribution */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Class Probability Distribution (%)
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    All 6 classes
                  </span>
                </div>

                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      layout="vertical"
                      margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        horizontal={false}
                        stroke="#e2e8f0"
                      />
                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        tickFormatter={(val) => `${val}%`}
                        tick={{ fontSize: 11, fill: "#64748b" }}
                      />
                      <YAxis
                        type="category"
                        dataKey="displayLabel"
                        width={96}
                        tick={{ fontSize: 11, fill: "#334155", fontWeight: 500 }}
                      />
                      <Tooltip
                        content={<ProbabilityTooltip />}
                        cursor={{ fill: "#f8fafc" }}
                      />
                      <Bar dataKey="percent" radius={[0, 6, 6, 0]} barSize={18}>
                        {chartData.map((entry) => (
                          <Cell
                            key={entry.className}
                            fill={entry.isTop ? "#16a34a" : "#cbd5e1"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-3 grid gap-1.5 border-t border-slate-100 pt-3 sm:grid-cols-2">
                  {prediction.probabilities.map((item) => (
                    <div
                      key={item.class_name}
                      className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs"
                    >
                      <span
                        className={
                          item.class_name === prediction.predicted_class
                            ? "font-semibold text-eco-800"
                            : "text-slate-600"
                        }
                      >
                        {item.display_label}
                      </span>
                      <span className="font-mono text-[11px] font-medium text-slate-700">
                        {(item.probability * 100).toFixed(2)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[260px] flex-col items-center justify-center text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-500 shadow-sm">
                <Sparkles className="h-5 w-5 text-eco-600" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-900">
                Ready for Waste Classification
              </h3>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                Select or drop a waste photo on the left to inspect its real MobileNetV3 prediction, confidence score, and six-class probability breakdown.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
