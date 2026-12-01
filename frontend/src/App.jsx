import { useCallback, useEffect, useState } from "react";
import Header from "./components/Header";
import BackendStatusCard from "./components/BackendStatusCard";
import UploadPlaceholderCard from "./components/UploadPlaceholderCard";
import CategoryGrid from "./components/CategoryGrid";
import MilestoneRoadmap from "./components/MilestoneRoadmap";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
).replace(/\/$/, "");

export default function App() {
  const [status, setStatus] = useState("checking");
  const [healthData, setHealthData] = useState(null);
  const [latencyMs, setLatencyMs] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [lastChecked, setLastChecked] = useState("");

  const checkBackendHealth = useCallback(async () => {
    setStatus("checking");
    setErrorMessage("");
    const startedAt = performance.now();

    try {
      const response = await fetch(`${API_BASE_URL}/api/health`, {
        method: "GET",
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      const elapsed = Math.round(performance.now() - startedAt);

      setHealthData(data);
      setLatencyMs(elapsed);
      setStatus(data?.status === "healthy" ? "online" : "offline");
      setLastChecked(new Date().toLocaleTimeString());
    } catch (error) {
      setHealthData(null);
      setLatencyMs(null);
      setStatus("offline");
      setErrorMessage(error instanceof Error ? error.message : "Network error");
      setLastChecked(new Date().toLocaleTimeString());
    }
  }, []);

  useEffect(() => {
    checkBackendHealth();
  }, [checkBackendHealth]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header apiStatus={status} />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <section className="animate-fade-up rounded-2xl border border-slate-200 bg-white px-6 py-7 shadow-sm sm:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-eco-200 bg-eco-50 px-3 py-1 text-xs font-medium text-eco-700">
              Transfer Learning • MobileNetV3 • FastAPI
            </span>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Automated Waste Sorting Powered by Computer Vision
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              EcoVision AI is a full-stack machine learning platform built to classify waste images across six recyclable and organic categories. Milestone 0 establishes the clean API contract, frontend workspace, and repository architecture.
            </p>
          </div>
        </section>

        <BackendStatusCard
          apiBaseUrl={API_BASE_URL}
          status={status}
          healthData={healthData}
          latencyMs={latencyMs}
          errorMessage={errorMessage}
          lastChecked={lastChecked}
          onRefresh={checkBackendHealth}
        />

        <UploadPlaceholderCard />

        <CategoryGrid activeCategories={healthData?.supported_categories} />

        <MilestoneRoadmap />
      </main>

      <footer className="border-t border-slate-200 bg-white/80 py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>EcoVision AI — Milestone 0 Foundation</span>
          <span>React + Vite + Tailwind CSS • FastAPI + PyTorch</span>
        </div>
      </footer>
    </div>
  );
}
