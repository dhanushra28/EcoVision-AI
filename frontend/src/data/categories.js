export const WASTE_CATEGORIES = [
  {
    id: "plastic",
    name: "Plastic",
    stream: "Recyclable Polymers",
    guidance: "Rinse bottles and containers before sorting into clean plastic recovery.",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    dotClass: "bg-sky-500",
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
    id: "cardboard",
    name: "Cardboard",
    stream: "Corrugated Fiber",
    guidance: "Flatten shipping boxes and remove excess packing tape before baling.",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
    dotClass: "bg-orange-500",
  },
  {
    id: "organic",
    name: "Organic",
    stream: "Compost & Bio-Waste",
    guidance: "Food scraps and yard trimmings suitable for aerobic composting.",
    badgeClass: "bg-eco-50 text-eco-700 border-eco-200",
    dotClass: "bg-eco-600",
  },
];

export const MILESTONES = [
  {
    step: "00",
    title: "Project Initialization",
    detail: "Repository structure, FastAPI health service, and React + Tailwind shell.",
    status: "active",
  },
  {
    step: "01",
    title: "Dataset & Kaggle Training",
    detail: "Verify dataset license, train MobileNetV3 transfer learning model on Kaggle.",
    status: "upcoming",
  },
  {
    step: "02",
    title: "Inference API Integration",
    detail: "Load exported PyTorch model into FastAPI with OpenCV preprocessing.",
    status: "upcoming",
  },
  {
    step: "03",
    title: "Dashboard & Gradio Demo",
    detail: "Enable live image upload, Recharts probability charts, and Gradio demo.",
    status: "upcoming",
  },
];
