import { ImagePlus, ShieldCheck } from "lucide-react";

export default function UploadPlaceholderCard() {
  return (
    <section className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Waste Image Classification Workspace
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Drag-and-drop image classification activates once the trained MobileNetV3 checkpoint is integrated.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
          <ShieldCheck className="h-3.5 w-3.5 text-eco-600" />
          No Simulated Predictions
        </span>
      </div>

      <div className="mt-5 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-eco-200 bg-eco-50 text-eco-700">
          <ImagePlus className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-slate-900">
          Inference Pipeline Pending Model Training
        </h3>
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
          EcoVision AI strictly uses a real trained PyTorch MobileNetV3 model. Upload and confidence visualization will unlock after Milestone 1 (Kaggle training) and Milestone 2 (FastAPI inference route).
        </p>
      </div>
    </section>
  );
}
