import { createContext, useCallback, useContext, useState } from "react";
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from "lucide-react";

const ToastContext = createContext(null);

const TOAST_STYLES = {
  success: {
    container:
      "border-emerald-200 bg-white text-slate-900 dark:border-emerald-800 dark:bg-[#0D231B] dark:text-slate-100",
    icon: <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />,
  },
  error: {
    container:
      "border-rose-200 bg-white text-slate-900 dark:border-rose-800 dark:bg-[#231015] dark:text-slate-100",
    icon: <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />,
  },
  warning: {
    container:
      "border-amber-200 bg-white text-slate-900 dark:border-amber-800 dark:bg-[#241D0E] dark:text-slate-100",
    icon: <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />,
  },
  info: {
    container:
      "border-slate-200 bg-white text-slate-900 dark:border-emerald-900/60 dark:bg-[#0D231B] dark:text-slate-100",
    icon: <Info className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />,
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, message, type = "info", durationMs = 4200 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, message, type }]);
      if (durationMs > 0) {
        setTimeout(() => dismissToast(id), durationMs);
      }
      return id;
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      >
        {toasts.map((toast) => {
          const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-lg transition-all animate-fade-up ${style.container}`}
            >
              <div className="mt-0.5 shrink-0">{style.icon}</div>
              <div className="min-w-0 flex-1 text-xs">
                {toast.title && (
                  <p className="font-semibold leading-snug">{toast.title}</p>
                )}
                {toast.message && (
                  <p className="mt-0.5 leading-relaxed text-slate-600 dark:text-slate-300">
                    {toast.message}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}
