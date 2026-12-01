import { WASTE_CATEGORIES } from "../data/categories";

export default function CategoryGrid({ activeCategories }) {
  const backendCategories =
    activeCategories && activeCategories.length > 0
      ? new Set(activeCategories.map((item) => item.toLowerCase()))
      : null;

  return (
    <section className="animate-fade-up">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Target Classification Categories
          </h2>
          <p className="text-xs text-slate-500">
            Six balanced waste streams supported across training, API inference, and sorting guidance.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500">
          6 Classes Configured
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {WASTE_CATEGORIES.map((category) => {
          const confirmedByApi =
            backendCategories?.has(category.id) ||
            backendCategories?.has(category.name.toLowerCase());
          return (
            <article
              key={category.id}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-eco-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${category.dotClass}`} />
                  <h3 className="text-sm font-semibold text-slate-900">
                    {category.name}
                  </h3>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${category.badgeClass}`}
                >
                  {category.stream}
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                {category.guidance}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-400">
                <span>Class label: {category.name}</span>
                {confirmedByApi && (
                  <span className="font-medium text-eco-700">API Verified</span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
