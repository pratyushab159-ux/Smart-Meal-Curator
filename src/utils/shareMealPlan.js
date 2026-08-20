import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

async function captureElement(element) {
  return html2canvas(element, {
    scale: 2,
    backgroundColor: "#ffffff",
    useCORS: true,
    logging: false,
  });
}

function triggerDownload(href, filename) {
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  link.click();
}

export async function downloadMealPlanImage(element, filename = "weekly-meal-plan.png") {
  const canvas = await captureElement(element);
  triggerDownload(canvas.toDataURL("image/png"), filename);
}

export async function downloadMealPlanPdf(
  element,
  filename = "weekly-meal-plan.pdf"
) {
  const canvas = await captureElement(element);
  const imageData = canvas.toDataURL("image/png");

  const pdf = new jsPDF("p", "mm", "a4");
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 10;
  const contentWidth = pageWidth - margin * 2;
  const imageHeight = (canvas.height * contentWidth) / canvas.width;

  let heightLeft = imageHeight;
  let position = margin;

  pdf.addImage(imageData, "PNG", margin, position, contentWidth, imageHeight);
  heightLeft -= pageHeight - margin;

  while (heightLeft > 0) {
    pdf.addPage();
    position = margin - (imageHeight - heightLeft);
    pdf.addImage(imageData, "PNG", margin, position, contentWidth, imageHeight);
    heightLeft -= pageHeight - margin;
  }

  pdf.save(filename);
}
