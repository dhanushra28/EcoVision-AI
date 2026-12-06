import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  Camera,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Layers,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import HeroIllustration from "../components/HeroIllustration";
import CategoryIllustration from "../components/CategoryIllustration";
import {
  V1_TRAINED_CATEGORY_IDS,
  WASTE_CATEGORIES,
  getCategorySupportStatus,
} from "../data/categories";
import { fetchHealthStatus, getApiBaseUrl } from "../services/api";

const REAL_MODEL_STATS = [
  { label: "Model Test Accuracy", value: "89.18%", detail: "V1 held-out Kaggle test split (6 classes)" },
  {
    label: "Waste Categories",
    value: `${WASTE_CATEGORIES.length}`,
    detail: `${V1_TRAINED_CATEGORY_IDS.length} Active in V1 • ${WASTE_CATEGORIES.length - V1_TRAINED_CATEGORY_IDS.length} Awaiting V2 Model`,
  },
  { label: "Test Samples", value: "379", detail: "Leakage-free stratified evaluation" },
  { label: "Model Architecture", value: "MobileNetV3 Large", detail: "224×224 ImageNet transfer learning" },
];

const KEY_FEATURES = [
  {
    icon: Camera,
    title: "Single Scan & Live Camera",
    description:
      "Drag-and-drop images or activate your camera with smart framing reticles for live six-class V1 inference.",
  },
  {
    icon: Layers,
    title: "Batch Classification (20 Max)",
    description:
      "Process up to 20 waste photos in one session with per-item progress, error resilience, and 11-category PDF/CSV exports.",
  },
  {
    icon: BarChart3,
    title: "Privacy-First Local Analytics",
    description:
      "Your scan history, feedback, and Recharts insights live exclusively in browser storage—never requiring accounts.",
  },
  {
    icon: FlaskConical,
    title: "Verified ML Transparency",
    description:
      "Inspect genuine V1 Kaggle metrics, 6×6 confusion matrix, and honest 11-category V2 upgrade readiness.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Upload or Capture",
    description:
      "Select a JPG, PNG, or WEBP image (up to 10 MB) or frame a single item with your live camera.",
  },
  {
    step: "02",
    title: "MobileNetV3 Inference",
    description:
      "FastAPI validates image bytes, resizes to 224×224 with ImageNet normalization, and runs genuine PyTorch V1 inference.",
  },
  {
    step: "03",
    title: "Sort, Save & Export",
    description:
      "Review all active class probabilities, explore all 11 disposal guides, estimate impact, and export PDF/CSV reports.",
  },
];

export default function HomePage() {
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState("");
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    fetchHealthStatus()
      .then(({ data }) => {
        if (!active) return;
        setHealth(data);
        setHealthError("");
      })
      .catch((err) => {
        if (!active) return;
        setHealth(null);
        setHealthError(err instanceof Error ? err.message : "Offline");
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-20 pb-16">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-emerald-50/70 via-[#F7FAF8] to-[#F7FAF8] pt-10 pb-16 sm:pt-14 sm:pb-20 dark:border-emerald-950 dark:from-[#0A1F17] dark:via-[#071410] dark:to-[#071410]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-eco-700 shadow-sm dark:border-emerald-800/80 dark:bg-[#0D2119] dark:text-eco-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI-powered waste classification</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              See Waste Differently.{" "}
              <span className="text-eco-600 dark:text-eco-400">
                Build a Greener Future.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Discover a smarter way to identify, understand and manage waste using artificial intelligence.
            </p>
            <p className="max-w-xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              AI-powered waste classification for a cleaner, smarter and more sustainable world—powered by a real trained PyTorch MobileNetV3-Large model.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/scanner"
                className="inline-flex items-center gap-2 rounded-2xl bg-eco-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:bg-eco-700 focus:outline-none focus:ring-2 focus:ring-eco-500 focus:ring-offset-2 dark:focus:ring-offset-[#071410]"
              >
                <ScanLine className="h-4 w-4" />
                <span>Start Scanning</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/knowledge"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-eco-400 hover:text-eco-700 dark:border-emerald-900/70 dark:bg-[#0C2018] dark:text-slate-100 dark:hover:border-eco-600"
              >
                <BookOpen className="h-4 w-4 text-eco-600 dark:text-eco-400" />
                <span>Explore Knowledge Centre</span>
              </Link>
            </div>

            {/* Live API Readiness Pill */}
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-500 dark:text-slate-400">
              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/90 px-3 py-1.5 dark:border-emerald-900/60 dark:bg-[#0B1E17]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    checking
                      ? "animate-pulse bg-amber-400"
                      : health?.model_loaded
                        ? "bg-eco-500"
                        : "bg-rose-500"
                  }`}
                />
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {checking
                    ? "Checking inference API..."
                    : health?.model_loaded
                      ? "Inference API Online • MobileNetV3 Ready"
                      : health
                        ? "API Online • Model Pending"
                        : `API Offline (${healthError || getApiBaseUrl()})`}
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-eco-600 dark:text-eco-400" />
                No account required • Local history
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroIllustration />
          </div>
        </div>
      </section>

      {/* 2. Key Features */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-eco-600 dark:text-eco-400">
            Platform Capabilities
          </p>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Built for Real-World Waste Intelligence
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Every workflow connects to real PyTorch inference, clear sorting instructions, and honest browser-local analytics.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {KEY_FEATURES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-eco-300 hover:shadow-md dark:border-emerald-900/60 dark:bg-[#0B1E17]"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-eco-600 dark:bg-emerald-950/80 dark:text-eco-400">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                {title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Real Model Statistics */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-forest-900 via-forest-800 to-eco-800 p-8 text-white shadow-xl sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-200">
                <Cpu className="h-3.5 w-3.5" />
                <span>Verified Kaggle Test Evaluation</span>
              </div>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Genuine Model Performance Metrics
              </h2>
            </div>
            <Link
              to="/research"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <span>Inspect ML Research Centre</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {REAL_MODEL_STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm"
              >
                <p className="text-xs font-medium text-emerald-200">{stat.label}</p>
                <p className="mt-2 font-mono text-2xl font-extrabold text-white sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1.5 text-xs text-emerald-100/80">{stat.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. How It Works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-eco-600 dark:text-eco-400">
            Workflow
          </p>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            How EcoVision AI Works
          </h2>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => (
            <div
              key={item.step}
              className="relative rounded-2xl border border-slate-200 bg-white p-6 dark:border-emerald-900/60 dark:bg-[#0B1E17]"
            >
              <span className="font-mono text-xs font-bold text-eco-600 dark:text-eco-400">
                STEP {item.step}
              </span>
              <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Knowledge Centre Preview */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-eco-600 dark:text-eco-400">
              Knowledge Centre Preview
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              All 11 Taxonomy Waste Streams
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Six core streams are actively predicted by the live V1 MobileNetV3 model; five expanded streams await V2 training.
            </p>
          </div>
          <Link
            to="/knowledge"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-eco-700 hover:underline dark:text-eco-400"
          >
            <span>Explore full recycling guides</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WASTE_CATEGORIES.map((category) => {
            const support = getCategorySupportStatus(category, health);
            return (
              <Link
                key={category.id}
                to={`/knowledge/${category.id}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-eco-400 hover:shadow-md dark:border-emerald-900/60 dark:bg-[#0B1E17]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-eco-600 dark:bg-emerald-950/70 dark:text-eco-400">
                      <CategoryIllustration categoryId={category.id} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-eco-700 dark:text-white dark:group-hover:text-eco-400">
                        {category.name}
                      </h3>
                      <span
                        className={`mt-0.5 inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${category.badgeClass}`}
                      >
                        {category.stream}
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-eco-600" />
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {category.summary}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] dark:border-emerald-950">
                  <span className="text-slate-400">Read sorting guide</span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      support.isSupported
                        ? "text-eco-600 dark:text-eco-400"
                        : "text-amber-400"
                    }`}
                  >
                    {support.isSupported ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Cpu className="h-3 w-3" />
                    )}
                    {support.badgeLabel}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-emerald-200 bg-emerald-50/80 p-8 dark:border-emerald-900/70 dark:bg-[#0B1E17]">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-eco-600 text-white">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Ready to classify a waste item?
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Upload single photos, run a 20-image batch, or use your live camera—all saved privately in your browser.
              </p>
            </div>
          </div>
          <Link
            to="/scanner"
            className="inline-flex items-center gap-2 rounded-2xl bg-eco-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-eco-700"
          >
            <ScanLine className="h-4 w-4" />
            <span>Open AI Scanner</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
