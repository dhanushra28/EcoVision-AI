export const ONBOARDING_STEPS = [
  {
    id: "home",
    title: "Welcome to EcoVision AI",
    subtitle: "Privacy-first waste intelligence",
    description:
      "EcoVision AI combines a 11-category sorting platform with live six-class MobileNetV3-Large V1 inference—zero accounts, no login, and local browser storage.",
    route: "/",
    highlights: [
      "V1 live inference covers 6 TrashNet streams (89.18% test accuracy)",
      "5 expanded categories (Organic, E-Waste, Textile, Battery, Rubber) integrated cleanly across guides & V2 roadmap",
      "Emerald Forest dark interface designed for comfortable focus",
    ],
  },
  {
    id: "scanner",
    title: "AI Waste Scanner",
    subtitle: "Single & Batch Classification",
    description:
      "Upload JPG, PNG, or WEBP photos (up to 10 MB) via drag-and-drop, file browser, or batch select up to 20 images at once.",
    route: "/scanner",
    highlights: [
      "Every prediction calls the live FastAPI POST /api/predict endpoint",
      "Displays animated confidence ring & active trained class probabilities",
      "Low-confidence warning automatically alerts when confidence < 60%",
    ],
  },
  {
    id: "camera",
    title: "Live Camera Capture",
    subtitle: "On-demand camera framing",
    description:
      "Activate your device camera directly inside the Scanner to capture a waste item with smart framing reticles and focus tips.",
    route: "/scanner",
    highlights: [
      "Camera permission is requested only when you click Open Camera",
      "Switch front/rear camera where supported",
      "Frames are never streamed continuously or stored on the backend",
    ],
  },
  {
    id: "analytics",
    title: "Personal Analytics",
    subtitle: "Recharts insights from your scans",
    description:
      "Inspect category distributions, confidence trends, and daily activity built exclusively from your own saved scans—never fake data.",
    route: "/analytics",
    highlights: [
      "Filter by All Time or custom date ranges",
      "Compare average confidence across waste categories",
      "Export summary analytics and charts to PDF",
    ],
  },
  {
    id: "history",
    title: "Prediction History",
    subtitle: "Searchable local scan archive",
    description:
      "Review past classifications with lightweight thumbnails, batch identifiers, confidence scores, and your saved feedback.",
    route: "/history",
    highlights: [
      "Filter by category, date range, confidence range, or keyword",
      "Delete individual items or Clear All with confirmation",
      "Download full CSV or branded PDF reports anytime",
    ],
  },
  {
    id: "knowledge",
    title: "Knowledge Centre & Impact",
    subtitle: "Actionable sorting guides",
    description:
      "Explore comprehensive recycling, disposal, and hazardous-handling guides for all 11 taxonomy categories plus an Environmental Impact Calculator.",
    route: "/knowledge",
    highlights: [
      "Recyclable vs. non-recyclable checklists & preparation tips",
      "EPA WARM-referenced weight-based impact estimator",
      "Clear methodology, assumptions, and disclaimers",
    ],
  },
  {
    id: "research",
    title: "ML Research Centre",
    subtitle: "Transparent model evaluation",
    description:
      "Examine our actual Kaggle training curves, 6×6 confusion matrix, per-class precision/recall/F1, and TrashNet dataset audit.",
    route: "/research",
    highlights: [
      "Loads real evaluation_metrics.json and training_history.json",
      "Interactive Raw vs. Row-Normalized Confusion Matrix",
      "Explicit distinction between test metrics and live confidence",
    ],
  },
];
