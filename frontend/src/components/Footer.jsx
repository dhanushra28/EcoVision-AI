import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import BrandLogo from "./BrandLogo";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-emerald-950 dark:bg-[#081712]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <BrandLogo showTagline />
            <p className="max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              AI-powered waste classification for a cleaner, smarter and more sustainable world. Privacy-first architecture with zero accounts and local browser history.
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-medium text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/60 dark:text-emerald-300">
              <ShieldCheck className="h-4 w-4 text-eco-600 dark:text-eco-400" />
              <span>Images are never permanently stored on the server</span>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-slate-600 transition hover:text-eco-600 dark:text-slate-300 dark:hover:text-eco-400"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/scanner"
                  className="text-slate-600 transition hover:text-eco-600 dark:text-slate-300 dark:hover:text-eco-400"
                >
                  AI Scanner
                </Link>
              </li>
              <li>
                <Link
                  to="/analytics"
                  className="text-slate-600 transition hover:text-eco-600 dark:text-slate-300 dark:hover:text-eco-400"
                >
                  Analytics
                </Link>
              </li>
              <li>
                <Link
                  to="/history"
                  className="text-slate-600 transition hover:text-eco-600 dark:text-slate-300 dark:hover:text-eco-400"
                >
                  Prediction History
                </Link>
              </li>
              <li>
                <Link
                  to="/knowledge"
                  className="text-slate-600 transition hover:text-eco-600 dark:text-slate-300 dark:hover:text-eco-400"
                >
                  Knowledge Centre
                </Link>
              </li>
              <li>
                <Link
                  to="/research"
                  className="text-slate-600 transition hover:text-eco-600 dark:text-slate-300 dark:hover:text-eco-400"
                >
                  ML Research Centre
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 md:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Dataset Attribution &amp; Stack
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <strong>TrashNet Dataset:</strong> Gary Thung &amp; Mindy Yang (Stanford CS 229), MIT License (Copyright &copy; 2017 Gary Thung, 2,527 original images).
            </p>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <strong>Stack:</strong> PyTorch, Torchvision MobileNetV3-Large, FastAPI, Uvicorn, React 18, Vite, Tailwind CSS, Recharts.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-emerald-950 dark:text-slate-400">
          <span>&copy; {new Date().getFullYear()} EcoVision AI. Built for transparent environmental AI.</span>
          <span>LocalStorage data is unencrypted browser-side storage.</span>
        </div>
      </div>
    </footer>
  );
}
