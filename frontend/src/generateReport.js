
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function generateReport(form, analysis) {
  if (!analysis) {
    alert("Please analyze your farm before downloading the report.");
    return;
  }

  const doc = new jsPDF();
  const crops = analysis.crop_analysis || [];

  doc.setFontSize(20);
  doc.text("AgriOptimize AI", 14, 20);

  doc.setFontSize(12);
  doc.text("Smart Farm Optimization Report", 14, 30);

  doc.setFontSize(10);
  doc.text(`Farmer: ${form.farmer_name || "Farmer"}`, 14, 42);
  doc.text(`Land Area: ${form.land_area || 0} hectares`, 14, 50);
  doc.text(`Soil pH: ${form.soil_ph || 0}`, 14, 58);

  doc.setFontSize(14);
  doc.text("Optimization Summary", 14, 72);

  doc.setFontSize(11);
  doc.text(
    `Recommended Crop: ${analysis.recommended_crop || "N/A"}`,
    14,
    82
  );

  autoTable(doc, {
    startY: 92,
    head: [[
      "Crop",
      "Suitability",
      "Land (ha)",
      "Yield (tons)",
      "Water",
      "Fertilizer",
      "Cost (Rs.)",
      "Profit (Rs.)"
    ]],
    body: crops.map((crop) => [
      crop.crop,
      `${crop.suitability}%`,
      crop.land_allocated,
      crop.expected_yield,
      crop.water_used,
      crop.fertilizer_used,
      crop.estimated_cost,
      crop.expected_profit
    ]),
    styles: {
      fontSize: 8,
      cellPadding: 3
    },
    headStyles: {
      fillColor: [5, 100, 75]
    }
  });

  doc.save("AgriOptimize-Farm-Report.pdf");
}