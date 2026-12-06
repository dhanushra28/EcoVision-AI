import { CATEGORY_BY_ID, WASTE_CATEGORIES } from "../data/categories";

function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportHistoryToCSV(records, filenamePrefix = "ecovision-history") {
  const classOrder = WASTE_CATEGORIES.map((c) => c.id);
  const headers = [
    "Filename",
    "Predicted Category",
    "Canonical Class",
    "Confidence (%)",
    ...classOrder.map((cls) => `Prob ${CATEGORY_BY_ID[cls]?.name || cls} (%)`),
    "Date and Time",
    "Batch Identifier",
    "Feedback Status",
    "Feedback Notes",
  ];

  const rows = records.map((rec) => {
    const probMap = Object.fromEntries(
      (rec.probabilities || []).map((p) => [p.class_name, p.probability])
    );
    const feedbackStatus = rec.feedback?.status || "none";
    const feedbackReason = rec.feedback?.reason || "";

    return [
      rec.filename || "captured-image.jpg",
      rec.display_label || rec.predicted_class,
      rec.predicted_class,
      ((rec.confidence || 0) * 100).toFixed(2),
      ...classOrder.map((cls) => (((probMap[cls] ?? 0) * 100).toFixed(2))),
      new Date(rec.timestamp).toISOString(),
      rec.batchId || "single-scan",
      feedbackStatus,
      feedbackReason,
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  const csvContent = [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");
  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  triggerBlobDownload(
    blob,
    `${filenamePrefix}-${new Date().toISOString().slice(0, 10)}.csv`
  );
}

export async function exportHistoryToPDF({
  records,
  title = "EcoVision AI — Waste Classification Report",
  filenamePrefix = "ecovision-report",
}) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = 16;

  const ensureSpace = (neededMm) => {
    if (y + neededMm > pageHeight - 18) {
      doc.addPage();
      y = 16;
    }
  };

  // Branded Header Banner
  doc.setFillColor(6, 78, 59); // Deep forest green
  doc.roundedRect(margin, y, contentWidth, 24, 3, 3, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("EcoVision AI", margin + 6, y + 9.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(167, 243, 208); // Mint accent
  doc.text(title, margin + 6, y + 16);

  doc.setFontSize(8);
  doc.setTextColor(226, 232, 240);
  doc.text(
    `Generated: ${new Date().toLocaleString()}`,
    pageWidth - margin - 6,
    y + 10,
    { align: "right" }
  );
  doc.text("Model: MobileNetV3-Large (TrashNet v1)", pageWidth - margin - 6, y + 16, {
    align: "right",
  });

  y += 31;

  // Summary Statistics
  const total = records.length;
  const avgConfidence =
    total > 0
      ? (records.reduce((acc, r) => acc + (r.confidence || 0), 0) / total) * 100
      : 0;
  const countsByClass = {};
  for (const cat of WASTE_CATEGORIES) countsByClass[cat.id] = 0;
  for (const r of records) {
    countsByClass[r.predicted_class] = (countsByClass[r.predicted_class] || 0) + 1;
  }
  const topEntry = Object.entries(countsByClass).sort((a, b) => b[1] - a[1])[0];
  const topCategoryName =
    topEntry && topEntry[1] > 0
      ? CATEGORY_BY_ID[topEntry[0]]?.name || topEntry[0]
      : "N/A";

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Summary Statistics", margin, y);
  y += 4;

  const boxWidth = (contentWidth - 8) / 3;
  const summaryCards = [
    { label: "Total Predictions", value: String(total) },
    { label: "Average Confidence", value: `${avgConfidence.toFixed(1)}%` },
    { label: "Top Category", value: topCategoryName },
  ];
  summaryCards.forEach((card, idx) => {
    const x = margin + idx * (boxWidth + 4);
    doc.setFillColor(247, 250, 248);
    doc.setDrawColor(209, 250, 229);
    doc.roundedRect(x, y, boxWidth, 16, 2, 2, "FD");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(card.label, x + 4, y + 5.5);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11.5);
    doc.setTextColor(6, 95, 70);
    doc.text(card.value, x + 4, y + 12.5);
  });
  y += 23;

  // Vector Bar Chart of Category Distribution (reserve full height for all 11 categories)
  ensureSpace(18 + WASTE_CATEGORIES.length * 6.5);
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Category Breakdown (11-Class Platform Registry)", margin, y);
  y += 5;

  const maxCount = Math.max(1, ...Object.values(countsByClass));
  WASTE_CATEGORIES.forEach((cat) => {
    const count = countsByClass[cat.id] || 0;
    const barMaxW = contentWidth - 52;
    const barW = (count / maxCount) * barMaxW;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(cat.name, margin, y + 3.5);

    doc.setFillColor(226, 232, 240);
    doc.roundedRect(margin + 32, y, barMaxW, 4.2, 1, 1, "F");
    if (barW > 0) {
      doc.setFillColor(16, 185, 129);
      doc.roundedRect(margin + 32, y, Math.max(2, barW), 4.2, 1, 1, "F");
    }

    doc.setFont("helvetica", "bold");
    doc.text(String(count), pageWidth - margin, y + 3.5, { align: "right" });
    y += 6.2;
  });
  y += 5;

  // Prediction Records Table / Cards
  ensureSpace(20);
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(`Prediction Records (${records.length})`, margin, y);
  y += 5;

  records.forEach((rec, index) => {
    const hasThumb = Boolean(rec.thumbnailDataUrl?.startsWith("data:image/jpeg"));
    const cardHeight = hasThumb ? 24 : 18;
    ensureSpace(cardHeight + 3);

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentWidth, cardHeight, 2, 2, "FD");

    let textX = margin + 4;
    if (hasThumb) {
      try {
        doc.addImage(rec.thumbnailDataUrl, "JPEG", margin + 3, y + 3, 18, 18);
        textX = margin + 24;
      } catch {
        textX = margin + 4;
      }
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    const label = `${index + 1}. ${rec.display_label || rec.predicted_class} (${((rec.confidence || 0) * 100).toFixed(2)}%)`;
    doc.text(label, textX, y + 6.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    const fileMeta = `File: ${(rec.filename || "image").slice(0, 42)}  |  Batch: ${rec.batchId || "single"}`;
    doc.text(fileMeta, textX, y + 12);

    const timeMeta = `Time: ${new Date(rec.timestamp).toLocaleString()}${
      rec.feedback?.status ? `  |  Feedback: ${rec.feedback.status}` : ""
    }`;
    doc.text(timeMeta, textX, y + 17);

    y += cardHeight + 3;
  });

  // Methodology & Privacy Notes
  ensureSpace(26);
  y += 2;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text("Methodology & Privacy Notes", margin + 4, y + 5.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  const noteLines = doc.splitTextToSize(
    "Live inference predictions are generated by EcoVision AI's V1 MobileNetV3-Large model trained on Gary Thung's TrashNet dataset (MIT License, 6 active classes, 89.18% held-out test accuracy). Expanded categories (Organic, E-Waste, Textile, Battery, Rubber) appear in this 11-category schema with zero counts until V2 multi-object training is verified.",
    contentWidth - 8
  );
  doc.text(noteLines, margin + 4, y + 10.5);

  // Page Footer Numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `EcoVision AI Report • Page ${p} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: "center" }
    );
  }

  doc.save(`${filenamePrefix}-${new Date().toISOString().slice(0, 10)}.pdf`);
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
