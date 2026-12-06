import { useEffect, useState } from "react";
import { Calculator, Info, Zap, Droplets, CloudOff, Scale } from "lucide-react";
import { WASTE_CATEGORIES } from "../data/categories";
import { IMPACT_ASSUMPTIONS, IMPACT_FACTORS } from "../data/impactFactors";

export default function ImpactCalculator({ initialCategory = "cardboard" }) {
  const [categoryId, setCategoryId] = useState(
    IMPACT_FACTORS[initialCategory] ? initialCategory : "cardboard"
  );
  const [weightKg, setWeightKg] = useState(1.5);

  useEffect(() => {
    if (initialCategory && IMPACT_FACTORS[initialCategory]) {
      setCategoryId(initialCategory);
    }
  }, [initialCategory]);

  const factor = IMPACT_FACTORS[categoryId] || IMPACT_FACTORS.cardboard;
  const safeWeight = Number.isFinite(weightKg) ? Math.max(0, Math.min(500, weightKg)) : 0;

  const estimatedRecycledKg = safeWeight * factor.recoveryRateEstimate;
  const estimatedCo2Kg = safeWeight * factor.co2eKgPerKg;
  const estimatedEnergyKwh = safeWeight * factor.energyKwhPerKg;
  const estimatedWaterL = safeWeight * factor.waterLitersPerKg;

  return (
    <section
      id="impact-calculator"
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-emerald-900/70 dark:bg-[#0B1E17]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-eco-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-eco-300">
            <Calculator className="h-3.5 w-3.5" />
            <span>Educational Estimate Only</span>
          </span>
          <h2 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
            Environmental Impact Calculator
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            Enter an estimated waste weight to explore approximate lifecycle savings if that material is cleanly sorted and processed by a recycling facility.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-5 rounded-2xl border border-slate-100 bg-slate-50/80 p-5 lg:col-span-5 dark:border-emerald-950 dark:bg-[#081510]">
          <div>
            <label
              htmlFor="impact-category"
              className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Waste Category
            </label>
            <select
              id="impact-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-eco-500 focus:outline-none focus:ring-2 focus:ring-eco-500/20 dark:border-emerald-900/70 dark:bg-[#0D2119] dark:text-white"
            >
              {WASTE_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name} ({cat.stream}){cat.trainedInV1 ? "" : " — V2 Pending"}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="impact-weight-input"
                className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Estimated Weight (kg)
              </label>
              <span className="font-mono text-xs font-semibold text-eco-700 dark:text-eco-400">
                {(safeWeight * 1000).toFixed(0)} g
              </span>
            </div>

            <div className="mt-2 flex items-center gap-3">
              <input
                id="impact-weight-slider"
                type="range"
                min="0.1"
                max="50"
                step="0.1"
                value={Math.min(50, safeWeight)}
                onChange={(e) => setWeightKg(parseFloat(e.target.value) || 0)}
                aria-label="Estimated waste weight slider in kilograms"
                className="h-2 flex-1 cursor-pointer accent-eco-600"
              />
              <input
                id="impact-weight-input"
                type="number"
                min="0"
                max="500"
                step="0.1"
                value={safeWeight}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setWeightKg(Number.isNaN(val) ? 0 : Math.max(0, Math.min(500, val)));
                }}
                className="w-24 rounded-xl border border-slate-200 bg-white px-3 py-2 text-right font-mono text-sm font-semibold text-slate-900 focus:border-eco-500 focus:outline-none dark:border-emerald-900/70 dark:bg-[#0D2119] dark:text-white"
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[0.25, 1, 5, 10, 25].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setWeightKg(preset)}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
                    safeWeight === preset
                      ? "border-eco-500 bg-emerald-50 text-eco-700 dark:bg-emerald-950 dark:text-eco-300"
                      : "border-slate-200 bg-white text-slate-600 hover:border-eco-300 dark:border-emerald-900/70 dark:bg-[#0D2119] dark:text-slate-300"
                  }`}
                >
                  {preset} kg
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 text-xs dark:border-emerald-900/60 dark:bg-[#0B1E17]">
            <p className="font-bold text-slate-800 dark:text-slate-100">
              Conversion Basis
            </p>
            <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
              {factor.methodology}
            </p>
            <p className="mt-1.5 text-[11px] font-medium text-eco-700 dark:text-eco-400">
              Source: {factor.sourceNote}
            </p>
          </div>
        </div>

        {/* Outputs & Disclaimers */}
        <div className="space-y-4 lg:col-span-7">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <Scale className="h-4 w-4 text-eco-600 dark:text-eco-400" />
                <span>Estimated Material Recovered</span>
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white">
                {estimatedRecycledKg.toFixed(2)} kg
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {(factor.recoveryRateEstimate * 100).toFixed(0)}% assumed MRF recovery rate
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <CloudOff className="h-4 w-4 text-eco-600 dark:text-eco-400" />
                <span>Potential Avoided CO₂e</span>
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white">
                {estimatedCo2Kg.toFixed(2)} kg CO₂e
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Factor: {factor.co2eKgPerKg.toFixed(2)} kg CO₂e / kg
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-emerald-900/60 dark:bg-[#081510]">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <Zap className="h-4 w-4 text-amber-500" />
                <span>Potential Energy Saved</span>
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white">
                {estimatedEnergyKwh.toFixed(2)} kWh
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Factor: {factor.energyKwhPerKg.toFixed(2)} kWh / kg
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-emerald-900/60 dark:bg-[#081510]">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <Droplets className="h-4 w-4 text-sky-500" />
                <span>Potential Water Conserved</span>
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white">
                {estimatedWaterL.toFixed(1)} L
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Factor: {factor.waterLitersPerKg.toFixed(1)} L / kg
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4 text-xs dark:border-amber-900/60 dark:bg-amber-950/30">
            <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-200">
              <Info className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>Important Assumptions &amp; Educational Disclaimer</span>
            </div>
            <p className="mt-1.5 text-amber-900/90 dark:text-amber-200/90">
              Classifying an image does <strong>not</strong> prove an item was recycled or measure actual environmental savings from a photo alone.
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] leading-relaxed text-amber-900/85 dark:text-amber-200/85">
              {IMPACT_ASSUMPTIONS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
