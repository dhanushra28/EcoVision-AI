import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  CameraOff,
  Focus,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

export default function CameraCapturePanel({ onCaptureFile, onClose }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [isStarting, setIsStarting] = useState(false);
  const [isStreamActive, setIsStreamActive] = useState(false);
  const [facingMode, setFacingMode] = useState("environment");
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);
  const [cameraError, setCameraError] = useState("");

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsStreamActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopStream();
    };
  }, [stopStream]);

  const startCamera = useCallback(
    async (requestedFacingMode) => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          "Camera access is not supported in this browser or requires an HTTPS/localhost context."
        );
        return;
      }

      stopStream();
      setIsStarting(true);
      setCameraError("");

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: requestedFacingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setIsStreamActive(true);

        if (navigator.mediaDevices.enumerateDevices) {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const videoInputs = devices.filter((d) => d.kind === "videoinput");
          setHasMultipleCameras(videoInputs.length > 1);
        }
      } catch (err) {
        const name = err?.name || "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setCameraError(
            "Camera permission was denied. Please allow camera access in your browser site settings or upload an image file instead."
          );
        } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
          setCameraError(
            "No camera device was detected on this system. Try uploading or dragging an image file."
          );
        } else {
          setCameraError(
            err?.message || "Unable to access camera stream. Check device permissions."
          );
        }
      } finally {
        setIsStarting(false);
      }
    },
    [stopStream]
  );

  const handleSwitchCamera = () => {
    const nextMode = facingMode === "environment" ? "user" : "environment";
    setFacingMode(nextMode);
    if (isStreamActive) {
      startCamera(nextMode);
    }
  };

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || !isStreamActive || !video.videoWidth || !video.videoHeight) {
      setCameraError("Camera feed is not ready yet. Wait a moment and try again.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setCameraError("Failed to capture frame from camera.");
          return;
        }
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const capturedFile = new File([blob], `camera-scan-${timestamp}.jpg`, {
          type: "image/jpeg",
        });
        stopStream();
        onCaptureFile(capturedFile);
      },
      "image/jpeg",
      0.92
    );
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 dark:border-emerald-900/70 dark:bg-[#091A14]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Camera className="h-4 w-4 text-eco-600 dark:text-eco-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Live Camera Capture
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 text-eco-600 dark:text-eco-400" />
          No continuous video upload
        </span>
      </div>

      {/* Camera Viewport */}
      <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-emerald-900/70">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`h-full w-full object-cover ${isStreamActive ? "block" : "hidden"}`}
        />

        {/* Smart Framing Reticle Overlay */}
        {isStreamActive && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center p-6"
          >
            <div className="relative h-full w-full max-h-[240px] max-w-[300px]">
              <span className="absolute left-0 top-0 h-6 w-6 rounded-tl-lg border-l-2 border-t-2 border-eco-400" />
              <span className="absolute right-0 top-0 h-6 w-6 rounded-tr-lg border-r-2 border-t-2 border-eco-400" />
              <span className="absolute bottom-0 left-0 h-6 w-6 rounded-bl-lg border-b-2 border-l-2 border-eco-400" />
              <span className="absolute bottom-0 right-0 h-6 w-6 rounded-br-lg border-b-2 border-r-2 border-eco-400" />
              <div className="absolute inset-x-0 bottom-2 text-center">
                <span className="rounded-full bg-slate-950/70 px-2.5 py-0.5 text-[10px] font-medium text-emerald-200 backdrop-blur-sm">
                  Center one waste item inside frame
                </span>
              </div>
            </div>
          </div>
        )}

        {!isStreamActive && (
          <div className="px-6 py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-950/80 text-eco-400">
              <Camera className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-semibold text-white">
              {isStarting
                ? "Requesting camera permission..."
                : "Camera standby — permission requested only on activation"}
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Keep one item clearly visible in good lighting against a clean surface when possible.
            </p>
            {!isStarting && (
              <button
                type="button"
                onClick={() => startCamera(facingMode)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-eco-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-eco-500"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Activate Camera</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Focus Tips */}
      <div className="flex items-start gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-3.5 py-2.5 text-xs text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
        <Focus className="mt-0.5 h-4 w-4 shrink-0 text-eco-600 dark:text-eco-400" />
        <p>
          <strong>Focus tip:</strong> Hold steady 20–40 cm away, avoid strong backlight, and keep only a single waste item centered for highest accuracy.
        </p>
      </div>

      {cameraError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
          <p>{cameraError}</p>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {isStreamActive && (
            <>
              <button
                type="button"
                onClick={handleCapture}
                className="inline-flex items-center gap-2 rounded-xl bg-eco-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-eco-700"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Capture &amp; Classify</span>
              </button>

              {hasMultipleCameras && (
                <button
                  type="button"
                  onClick={handleSwitchCamera}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-emerald-900/70 dark:bg-[#0D2119] dark:text-slate-200"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Switch Camera</span>
                </button>
              )}

              <button
                type="button"
                onClick={stopStream}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 dark:border-emerald-900/70 dark:bg-[#0D2119] dark:text-slate-300"
              >
                <CameraOff className="h-3.5 w-3.5" />
                <span>Stop Camera</span>
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            stopStream();
            onClose();
          }}
          className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
        >
          Close Camera
        </button>
      </div>
    </div>
  );
}
