import { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Loader2 } from "lucide-react";
import ErrorBoundary from "./components/ErrorBoundary";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import OnboardingModal from "./components/OnboardingModal";
import { ToastProvider } from "./contexts/ToastContext";
import { HistoryProvider } from "./contexts/HistoryContext";
import {
  clearLegacyThemePreference,
  loadOnboardingCompleted,
  saveOnboardingCompleted,
} from "./services/storage";

const HomePage = lazy(() => import("./pages/HomePage"));
const ScannerPage = lazy(() => import("./pages/ScannerPage"));
const AnalyticsPage = lazy(() => import("./pages/AnalyticsPage"));
const HistoryPage = lazy(() => import("./pages/HistoryPage"));
const KnowledgeCentrePage = lazy(() => import("./pages/KnowledgeCentrePage"));
const MLResearchPage = lazy(() => import("./pages/MLResearchPage"));

function PageFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex items-center gap-2.5 text-sm font-semibold text-eco-400">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Loading EcoVision AI...</span>
      </div>
    </div>
  );
}

function AppShell() {
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add("dark");
    clearLegacyThemePreference();
    if (!loadOnboardingCompleted()) {
      setOnboardingOpen(true);
    }
  }, []);

  const handleCloseOnboarding = () => {
    saveOnboardingCompleted(true);
    setOnboardingOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#071410] text-slate-100">
      <Navbar onReplayOnboarding={() => setOnboardingOpen(true)} />

      <main className="flex-1">
        <ErrorBoundary>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/scanner" element={<ScannerPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/knowledge" element={<KnowledgeCentrePage />} />
              <Route
                path="/knowledge/:categoryId"
                element={<KnowledgeCentrePage />}
              />
              <Route path="/research" element={<MLResearchPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>

      <Footer />

      <OnboardingModal
        isOpen={onboardingOpen}
        onClose={handleCloseOnboarding}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <HistoryProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </HistoryProvider>
    </ToastProvider>
  );
}
