export const WASTE_CATEGORIES = [
  {
    id: "cardboard",
    name: "Cardboard",
    stream: "Corrugated Fiber",
    guidance: "Flatten shipping boxes and remove excess packing tape before recycling.",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
    dotClass: "bg-orange-500",
  },
  {
    id: "glass",
    name: "Glass",
    stream: "Cullet Recovery",
    guidance: "Separate clear and colored jars or bottles; remove metal lids when possible.",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
    dotClass: "bg-teal-500",
  },
  {
    id: "metal",
    name: "Metal",
    stream: "Ferrous & Aluminum",
    guidance: "Empty beverage cans and food tins; infinitely recyclable with low energy loss.",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    dotClass: "bg-slate-500",
  },
  {
    id: "paper",
    name: "Paper",
    stream: "Dry Fiber Stream",
    guidance: "Keep office sheets, newspapers, and mail dry and free of food grease.",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    dotClass: "bg-amber-500",
  },
  {
    id: "plastic",
    name: "Plastic",
    stream: "Recyclable Polymers",
    guidance: "Rinse bottles and containers before sorting into clean plastic recovery.",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    dotClass: "bg-sky-500",
  },
  {
    id: "trash",
    name: "Trash / Other",
    stream: "Residual Waste",
    guidance: "Non-recyclable wrappers, multi-layer packaging, and mixed residual items.",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    dotClass: "bg-rose-500",
  },
];

export const CATEGORY_BY_ID = Object.fromEntries(
  WASTE_CATEGORIES.map((category) => [category.id, category])
);

export const MILESTONES = [
  {
    step: "01",
    title: "Dataset & Kaggle Training",
    detail: "Verified TrashNet (MIT) and trained MobileNetV3-Large on Kaggle GPU (89.18% test acc).",
    status: "completed",
  },
  {
    step: "02",
    title: "FastAPI Inference API",
    detail: "Loaded MobileNetV3 weights into POST /api/predict with strict upload validation.",
    status: "completed",
  },
  {
    step: "03",
    title: "Classification UI & Demo",
    detail: "Interactive drag-and-drop dashboard, Recharts probabilities, and Gradio demo.",
    status: "active",
  },
  {
    step: "04",
    title: "Production Deployment",
    detail: "Deploy React frontend to Vercel and FastAPI backend to Render.",
    status: "upcoming",
  },
];
