import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  ImagePlus,
  Layers,
  Loader2,
  ScanLine,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import CameraCapturePanel from "../components/CameraCapturePanel";
import PredictionResultCard from "../components/PredictionResultCard";
import ImpactCalculator from "../components/ImpactCalculator";
import EmptyState from "../components/EmptyState";
import { useHistory } from "../contexts/HistoryContext";
import { useToast } from "../contexts/ToastContext";
import {
  V1_TRAINED_CATEGORY_IDS,
  WASTE_CATEGORIES,
  getCategorySupportStatus,
} from "../data/categories";
import { fetchHealthStatus, predictWasteImage } from "../services/api";
import {
  formatFileSize,
  MAX_BATCH_FILES,
  validateAndInspectImage,
} from "../utils/imageUtils";
import { exportHistoryToCSV, exportHistoryToPDF } from "../utils/exportReports";

function buildHistoryRecord({ apiResult, file, meta, batchId = null }) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    filename: file.name || "captured-image.jpg",
    predicted_class: apiResult.predicted_class,
    display_label: apiResult.display_label,
    confidence: apiResult.confidence,
    probabilities: apiResult.probabilities,
    architecture: apiResult.architecture,
    device: apiResult.device,
    inference_time_ms: apiResult.inference_time_ms,
    timestamp: new Date().toISOString(),
    batchId,
    thumbnailDataUrl: meta.thumbnailDataUrl || "",
    dimensions: { width: meta.width, height: meta.height },
    feedback: null,
  };
}

export default function ScannerPage() {
  const { history, addRecord, addBatchRecords, updateFeedback } = useHistory();
  const { showToast } = useToast();

  const singleInputRef = useRef(null);
  const batchInputRef = useRef(null);

  const [mode, setMode] = useState("single"); // 'single' | 'batch'
  const [showCamera, setShowCamera] = useState(false);
  const [backendReady, setBackendReady] = useState(null);
  const [healthData, setHealthData] = useState(null);

  // Single Scan State
  const [isDraggingSingle, setIsDraggingSingle] = useState(false);
  const [singleFile, setSingleFile] = useState(null);
  const [singlePreviewUrl, setSinglePreviewUrl] = useState("");
  const [singleDimensions, setSingleDimensions] = useState(null);
  const [isScanningSingle, setIsScanningSingle] = useState(false);
  const [singleError, setSingleError] = useState("");
  const [singleResultId, setSingleResultId] = useState(null);
  const [fallbackSingleRecord, setFallbackSingleRecord] = useState(null);

  // Batch State
  const [isDraggingBatch, setIsDraggingBatch] = useState(false);
  const [batchQueue, setBatchQueue] = useState([]); // { id, file, previewUrl, meta }
  const [isProcessingBatch, setIsProcessingBatch] = useState(false);
  const [batchProgress, setBatchProgress] = useState({ done: 0, total: 0 });
  const [batchResults, setBatchResults] = useState([]); // { queueId, filename, previewUrl, status: 'success'|'error', error?, record? }
  const [detailModalRecord, setDetailModalRecord] = useState(null);

  // Impact Calculator Link
  const [impactCategory, setImpactCategory] = useState("cardboard");
  const [showImpactSection, setShowImpactSection] = useState(false);

  useEffect(() => {
    fetchHealthStatus()
      .then(({ data }) => {
        setHealthData(data);
        setBackendReady(Boolean(data?.model_loaded));
      })
      .catch(() => setBackendReady(false));
  }, []);

  useEffect(() => {
    return () => {
      if (singlePreviewUrl) URL.revokeObjectURL(singlePreviewUrl);
    };
  }, [singlePreviewUrl]);

  useEffect(() => {
    if (!detailModalRecord) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setDetailModalRecord(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [detailModalRecord]);

  const activeSingleRecord =
    (singleResultId && history.find((item) => item.id === singleResultId)) ||
    fallbackSingleRecord;

  const activeModalRecord =
    (detailModalRecord &&
      history.find((item) => item.id === detailModalRecord.id)) ||
    detailModalRecord;

  const handleSingleFile = async (file) => {
    if (!file) return;
    setSingleError("");
    setShowCamera(false);

    const check = await validateAndInspectImage(file);
    if (!check.valid) {
      setSingleError(check.error);
      showToast({
        type: "error",
        title: "Invalid Image",
        message: check.error,
      });
      return;
    }

    if (singlePreviewUrl) URL.revokeObjectURL(singlePreviewUrl);
    const nextPreview = URL.createObjectURL(file);
    setSingleFile(file);
    setSinglePreviewUrl(nextPreview);
    setSingleDimensions({ width: check.width, height: check.height });
    setSingleResultId(null);
    setFallbackSingleRecord(null);

    await executeSinglePrediction(file, check);
  };

  const executeSinglePrediction = async (file, meta) => {
    setIsScanningSingle(true);
    setSingleError("");

    try {
      const apiResult = await predictWasteImage(file);
      const record = buildHistoryRecord({ apiResult, file, meta });
      const storageStatus = addRecord(record);
      setSingleResultId(record.id);
      setFallbackSingleRecord(record);
      setImpactCategory(record.predicted_class);

      if ((record.confidence || 0) < 0.6) {
        showToast({
          type: "warning",
          title: `Low Confidence: ${record.display_label}`,
          message: `Predicted at ${(record.confidence * 100).toFixed(1)}%. Consider capturing a clearer image.`,
        });
      } else {
        showToast({
          type: "success",
          title: `Classified as ${record.display_label}`,
          message: `Confidence ${(record.confidence * 100).toFixed(1)}% (${record.inference_time_ms} ms)`,
        });
      }

      if (storageStatus?.trimmedThumbnails) {
        showToast({
          type: "info",
          title: "Browser Storage Optimized",
          message: "Older history thumbnails were trimmed to stay within browser storage limits.",
        });
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to connect to FastAPI prediction endpoint.";
      setSingleError(msg);
      showToast({
        type: "error",
        title: "Classification Failed",
        message: msg,
      });
    } finally {
      setIsScanningSingle(false);
    }
  };

  const resetSingle = () => {
    if (singlePreviewUrl) URL.revokeObjectURL(singlePreviewUrl);
    setSingleFile(null);
    setSinglePreviewUrl("");
    setSingleDimensions(null);
    setSingleResultId(null);
    setFallbackSingleRecord(null);
    setSingleError("");
  };

  // Batch handlers
  const handleAddBatchFiles = async (fileList) => {
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;

    const remainingSlots = MAX_BATCH_FILES - batchQueue.length;
    if (remainingSlots <= 0) {
      showToast({
        type: "warning",
        title: "Batch Limit Reached",
        message: `Maximum ${MAX_BATCH_FILES} images allowed per batch.`,
      });
      return;
    }

    const candidates = incoming.slice(0, remainingSlots);
    if (incoming.length > remainingSlots) {
      showToast({
        type: "warning",
        title: "Batch Truncated",
        message: `Only ${remainingSlots} additional image(s) added (limit: ${MAX_BATCH_FILES}).`,
      });
    }

    const accepted = [];
    const rejectedNames = [];

    for (const file of candidates) {
      const check = await validateAndInspectImage(file);
      if (check.valid) {
        accepted.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          previewUrl: URL.createObjectURL(file),
          meta: check,
        });
      } else {
        rejectedNames.push(`${file.name}: ${check.error}`);
      }
    }

    if (accepted.length > 0) {
      setBatchQueue((prev) => [...prev, ...accepted]);
    }

    if (rejectedNames.length > 0) {
      showToast({
        type: "error",
        title: `${rejectedNames.length} file(s) skipped`,
        message: rejectedNames[0],
      });
    }
  };

  const removeBatchItem = (queueId) => {
    setBatchQueue((prev) => {
      const target = prev.find((item) => item.id === queueId);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== queueId);
    });
  };

  const clearBatch = () => {
    batchQueue.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
    setBatchQueue([]);
    setBatchResults([]);
    setBatchProgress({ done: 0, total: 0 });
  };

  const runBatchClassification = async () => {
    if (batchQueue.length === 0 || isProcessingBatch) return;

    const batchId = `batch-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}`;
    setIsProcessingBatch(true);
    setBatchResults([]);
    setBatchProgress({ done: 0, total: batchQueue.length });

    const completedRecords = [];
    const displayResults = [];

    for (let i = 0; i < batchQueue.length; i++) {
      const item = batchQueue[i];
      try {
        const apiResult = await predictWasteImage(item.file);
        const record = buildHistoryRecord({
          apiResult,
          file: item.file,
          meta: item.meta,
          batchId,
        });
        completedRecords.push(record);
        displayResults.push({
          queueId: item.id,
          filename: item.file.name,
          previewUrl: item.previewUrl,
          status: "success",
          record,
        });
      } catch (err) {
        displayResults.push({
          queueId: item.id,
          filename: item.file.name,
          previewUrl: item.previewUrl,
          status: "error",
          error: err instanceof Error ? err.message : "Prediction failed",
        });
      }

      setBatchProgress({ done: i + 1, total: batchQueue.length });
      setBatchResults([...displayResults]);
    }

    if (completedRecords.length > 0) {
      addBatchRecords(completedRecords);
    }

    const failedCount = displayResults.length - completedRecords.length;
    showToast({
      type: failedCount > 0 ? "warning" : "success",
      title: "Batch Classification Complete",
      message: `${completedRecords.length} succeeded${failedCount > 0 ? `, ${failedCount} failed` : ""}.`,
    });

    setIsProcessingBatch(false);
  };

  const handleFeedback = (recordId, feedback) => {
    updateFeedback(recordId, feedback);
    if (fallbackSingleRecord?.id === recordId) {
      setFallbackSingleRecord((prev) =>
        prev ? { ...prev, feedback } : prev
      );
    }
    showToast({
      type: "success",
      title: "Feedback Saved Locally",
      message:
        feedback.status === "reported"
          ? "Misclassification note saved in your browser history."
          : "Thank you—your local feedback has been recorded.",
    });
  };

  const handleDownloadSinglePDF = async (record) => {
    try {
      await exportHistoryToPDF({
        records: [record],
        title: `EcoVision AI — Single Scan Report (${record.display_label})`,
        filenamePrefix: `ecovision-${record.predicted_class}`,
      });
      showToast({
        type: "success",
        title: "Report Downloaded",
        message: "PDF scan report exported cleanly.",
      });
    } catch (err) {
      showToast({
        type: "error",
        title: "Export Failed",
        message: err instanceof Error ? err.message : "Unable to generate PDF.",
      });
    }
  };

  const successfulBatchRecords = batchResults
    .filter((r) => r.status === "success" && r.record)
    .map((r) => r.record);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Header & Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-eco-600 dark:text-eco-400">
            <ScanLine className="h-4 w-4" />
            <span>Live MobileNetV3 Inference</span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            AI Waste Scanner
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Drag-and-drop images, browse files, capture from camera, or run a 20-image batch.
          </p>
        </div>

        <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
          <button
            type="button"
            onClick={() => setMode("single")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              mode === "single"
                ? "bg-eco-600 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            <ScanLine className="h-3.5 w-3.5" />
            <span>Single Scan &amp; Camera</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("batch");
              setShowCamera(false);
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              mode === "batch"
                ? "bg-eco-600 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Batch (Up to 20)</span>
          </button>
        </div>
      </div>

      {backendReady === false && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
          <div>
            <p className="font-bold">Backend inference service unreachable or model not loaded</p>
            <p className="mt-0.5">
              Ensure the FastAPI backend is running on port 8000 with{" "}
              <code className="rounded bg-white/70 px-1.5 py-0.5 font-mono dark:bg-black/30">
                uvicorn app.main:app
              </code>{" "}
              before scanning.
            </p>
          </div>
        </div>
      )}

      {/* Honest Model Coverage Banner */}
      <div className="rounded-2xl border border-emerald-900/70 bg-[#0B1E17] p-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold text-slate-200">
            Live Model Coverage ({healthData?.model_version === "v2" ? "V2 • 11 Classes" : `V1 • ${V1_TRAINED_CATEGORY_IDS.length} Active Classes`})
          </p>
          <span className="text-[11px] text-slate-400">
            V1 classifies single dominant items across 6 TrashNet streams; 5 new streams await V2 multi-object training.
          </span>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {WASTE_CATEGORIES.map((cat) => {
            const st = getCategorySupportStatus(cat, healthData);
            return (
              <span
                key={cat.id}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  st.isSupported
                    ? "border-emerald-800/70 bg-emerald-950/60 text-emerald-300"
                    : "border-amber-900/60 bg-amber-950/30 text-amber-300/90"
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${cat.dotClass}`} />
                {cat.shortName}
                {!st.isSupported && " (V2 Pending)"}
              </span>
            );
          })}
        </div>
      </div>

      {/* SINGLE SCAN MODE */}
      {mode === "single" && (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Upload & Camera Controls */}
          <div className="space-y-4 lg:col-span-5">
            <input
              ref={singleInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                handleSingleFile(e.target.files?.[0]);
                e.target.value = "";
              }}
              className="hidden"
            />

            {showCamera ? (
              <CameraCapturePanel
                onCaptureFile={(capturedFile) => handleSingleFile(capturedFile)}
                onClose={() => setShowCamera(false)}
              />
            ) : (
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => singleInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      singleInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingSingle(true);
                  }}
                  onDragLeave={() => setIsDraggingSingle(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingSingle(false);
                    handleSingleFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`relative flex min-h-[290px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-5 text-center transition ${
                    isDraggingSingle
                      ? "border-eco-500 bg-emerald-50/70 dark:bg-emerald-950/50"
                      : "border-slate-300 bg-slate-50/70 hover:border-eco-400 hover:bg-emerald-50/30 dark:border-emerald-900 dark:bg-[#081510] dark:hover:border-eco-600"
                  }`}
                >
                  {singlePreviewUrl ? (
                    <div className="relative flex w-full flex-col items-center">
                      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-950/5 dark:border-emerald-900/70">
                        <img
                          src={singlePreviewUrl}
                          alt="Uploaded waste preview"
                          className="max-h-56 w-auto object-contain"
                        />

                        {/* Futuristic AI Scanning Animation Overlay while real API call runs */}
                        {isScanningSingle && (
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-emerald-950/35 backdrop-blur-[1px]"
                          >
                            <div className="absolute inset-3 rounded-lg border-2 border-eco-400/80" />
                            <div className="animate-scan-line absolute inset-x-3 top-3 h-0.5 bg-gradient-to-r from-transparent via-emerald-300 to-transparent shadow-[0_0_12px_#34D399]" />
                            <div className="absolute inset-x-0 bottom-3 text-center">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 px-3 py-1 text-[11px] font-semibold text-emerald-200">
                                <Loader2 className="h-3 w-3 animate-spin" />
                                Running MobileNetV3 Inference...
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      <p className="mt-3 max-w-full truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                        {singleFile?.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {formatFileSize(singleFile?.size)}
                        {singleDimensions
                          ? ` • ${singleDimensions.width}×${singleDimensions.height} px`
                          : ""}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-eco-600 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-eco-400">
                        <ImagePlus className="h-7 w-7" />
                      </div>
                      <h2 className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
                        Drop waste image here or click to browse
                      </h2>
                      <p className="mt-1.5 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                        Supports JPG, JPEG, PNG, and WEBP up to 10 MB per image.
                      </p>
                    </>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={isScanningSingle}
                    onClick={() => singleInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-eco-400 hover:text-eco-700 disabled:opacity-60 dark:border-emerald-900/70 dark:bg-[#0D2119] dark:text-slate-100"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>{singleFile ? "Browse Another" : "Browse Files"}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isScanningSingle}
                    onClick={() => setShowCamera(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-eco-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-eco-700 disabled:opacity-60"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>Open Live Camera</span>
                  </button>
                </div>

                {singleFile && !isScanningSingle && (
                  <button
                    type="button"
                    onClick={resetSingle}
                    className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/5"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear Image</span>
                  </button>
                )}

                {singleError && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <div>
                      <p className="font-bold">Validation / Classification Error</p>
                      <p className="mt-0.5">{singleError}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Live Processing / Real Result */}
          <div className="lg:col-span-7">
            {isScanningSingle ? (
              <div className="flex min-h-[380px] flex-col items-center justify-center rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-eco-600 dark:bg-emerald-950/80 dark:text-eco-400">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
                <h2 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
                  Analyzing Waste Material...
                </h2>
                <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Sending image to <code className="font-mono">POST /api/predict</code> for 224×224 normalization and MobileNetV3-Large classification. Real predictions appear once inference completes.
                </p>
              </div>
            ) : activeSingleRecord ? (
              <PredictionResultCard
                record={activeSingleRecord}
                previewSrc={singlePreviewUrl}
                onScanAnother={resetSingle}
                onDownloadResult={handleDownloadSinglePDF}
                onEstimateImpact={(cls) => {
                  setImpactCategory(cls);
                  setShowImpactSection(true);
                  setTimeout(() => {
                    document
                      .getElementById("impact-calculator")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }, 100);
                }}
                onSubmitFeedback={handleFeedback}
              />
            ) : (
              <EmptyState
                icon={Sparkles}
                title="Ready for Real AI Classification"
                description="Drop a waste image, browse from your device, or activate your camera. Live V1 inference classifies Cardboard, Glass, Metal, Paper, Plastic, and Trash / Other in milliseconds (Organic, E-Waste, Textile, Battery, and Rubber await verified V2 training)."
              />
            )}
          </div>
        </div>
      )}

      {/* BATCH MODE (UP TO 20 IMAGES) */}
      {mode === "batch" && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]">
            <input
              ref={batchInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                handleAddBatchFiles(e.target.files);
                e.target.value = "";
              }}
              className="hidden"
            />

            <div
              role="button"
              tabIndex={0}
              onClick={() => batchInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  batchInputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingBatch(true);
              }}
              onDragLeave={() => setIsDraggingBatch(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingBatch(false);
                handleAddBatchFiles(e.dataTransfer.files);
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
                isDraggingBatch
                  ? "border-eco-500 bg-emerald-50/70 dark:bg-emerald-950/50"
                  : "border-slate-300 bg-slate-50/70 hover:border-eco-400 dark:border-emerald-900 dark:bg-[#081510]"
              }`}
            >
              <Layers className="h-8 w-8 text-eco-600 dark:text-eco-400" />
              <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                Select or drop up to {MAX_BATCH_FILES} waste images ({batchQueue.length}/{MAX_BATCH_FILES} queued)
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Each image is validated (JPG/PNG/WEBP, max 10 MB) and processed through the real FastAPI prediction API.
              </p>
            </div>

            {batchQueue.length > 0 && (
              <div className="mt-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Queued Images ({batchQueue.length})
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isProcessingBatch}
                      onClick={clearBatch}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50 dark:border-emerald-900/70 dark:text-slate-300"
                    >
                      Clear Queue
                    </button>
                    <button
                      type="button"
                      disabled={isProcessingBatch}
                      onClick={runBatchClassification}
                      className="inline-flex items-center gap-2 rounded-xl bg-eco-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-eco-700 disabled:opacity-60"
                    >
                      {isProcessingBatch ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>
                            Processing {batchProgress.done}/{batchProgress.total}...
                          </span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Classify Batch ({batchQueue.length})</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {isProcessingBatch && (
                  <div className="space-y-1.5">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-emerald-950">
                      <div
                        className="h-full rounded-full bg-eco-500 transition-all duration-300"
                        style={{
                          width: `${
                            batchProgress.total > 0
                              ? (batchProgress.done / batchProgress.total) * 100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
                  {batchQueue.map((item) => (
                    <div
                      key={item.id}
                      className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-emerald-900/70 dark:bg-[#081510]"
                    >
                      <img
                        src={item.previewUrl}
                        alt={item.file.name}
                        className="h-24 w-full object-cover"
                      />
                      {!isProcessingBatch && (
                        <button
                          type="button"
                          onClick={() => removeBatchItem(item.id)}
                          aria-label={`Remove ${item.file.name}`}
                          className="absolute right-1.5 top-1.5 rounded-full bg-slate-950/75 p-1 text-white opacity-90 transition hover:bg-rose-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                      <div className="p-2">
                        <p className="truncate text-[11px] font-semibold text-slate-800 dark:text-slate-100">
                          {item.file.name}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {formatFileSize(item.file.size)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Batch Results Grid */}
          {batchResults.length > 0 ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Batch Classification Results ({batchResults.length})
                </h2>

                {successfulBatchRecords.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        exportHistoryToCSV(successfulBatchRecords, "ecovision-batch");
                        showToast({
                          type: "success",
                          title: "Batch CSV Exported",
                          message: `Exported ${successfulBatchRecords.length} predictions.`,
                        });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-eco-400 dark:border-emerald-900/70 dark:bg-[#0B1E17] dark:text-slate-200"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5 text-eco-600" />
                      <span>Download CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await exportHistoryToPDF({
                          records: successfulBatchRecords,
                          title: "EcoVision AI — Batch Classification Report",
                          filenamePrefix: "ecovision-batch",
                        });
                        showToast({
                          type: "success",
                          title: "Batch PDF Exported",
                          message: `Generated PDF for ${successfulBatchRecords.length} predictions.`,
                        });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-eco-600 px-3 py-2 text-xs font-semibold text-white hover:bg-eco-700"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Download PDF</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {batchResults.map((res) => (
                  <div
                    key={res.queueId}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-emerald-900/70 dark:bg-[#0B1E17]"
                  >
                    <img
                      src={res.previewUrl}
                      alt={res.filename}
                      className="h-40 w-full object-cover"
                    />
                    <div className="p-4">
                      <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                        {res.filename}
                      </p>

                      {res.status === "success" && res.record ? (
                        <>
                          <div className="mt-1.5 flex items-center justify-between gap-2">
                            <span className="text-base font-bold text-slate-900 dark:text-white">
                              {res.record.display_label}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 font-mono text-xs font-bold ${
                                res.record.confidence < 0.6
                                  ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                  : "bg-emerald-100 text-eco-800 dark:bg-emerald-950 dark:text-eco-300"
                              }`}
                            >
                              {(res.record.confidence * 100).toFixed(1)}%
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setDetailModalRecord(res.record)}
                            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-eco-400 hover:bg-emerald-50 hover:text-eco-800 dark:border-emerald-900/70 dark:bg-[#081510] dark:text-slate-200"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View Details</span>
                          </button>
                        </>
                      ) : (
                        <div className="mt-2 rounded-xl bg-rose-50 p-2.5 text-xs text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                          <p className="font-bold">Failed</p>
                          <p className="mt-0.5 text-[11px]">{res.error}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            batchQueue.length === 0 && (
              <EmptyState
                icon={Layers}
                title="No Batch Results Yet"
                description="Add up to 20 images above and click Classify Batch to inspect thumbnails, predictions, and downloadable PDF/CSV summaries."
              />
            )
          )}
        </div>
      )}

      {/* Optional Embedded Environmental Impact Calculator when requested from Result */}
      {showImpactSection && (
        <div className="pt-4">
          <ImpactCalculator initialCategory={impactCategory} />
        </div>
      )}

      {/* Batch Item Details Modal */}
      {activeModalRecord && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/70 px-4 py-8 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Prediction details"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailModalRecord(null);
          }}
        >
          <div className="w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-[#F7FAF8] shadow-2xl dark:border-emerald-900 dark:bg-[#071410]">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-[#F7FAF8]/95 px-5 py-4 backdrop-blur-sm sm:px-6 dark:border-emerald-900/70 dark:bg-[#071410]/95">
              <div className="flex min-w-0 items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-eco-600" />
                <span className="truncate">{activeModalRecord.filename}</span>
              </div>
              <button
                type="button"
                onClick={() => setDetailModalRecord(null)}
                aria-label="Close details modal"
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
                onDownloadResult={handleDownloadSinglePDF}
                onEstimateImpact={(cls) => {
                  setDetailModalRecord(null);
                  setImpactCategory(cls);
                  setShowImpactSection(true);
                }}
                onSubmitFeedback={handleFeedback}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
