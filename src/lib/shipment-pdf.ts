import { jsPDF } from "jspdf";
import { Shipment } from "../types";

const MARGIN = 16;
const NAVY = [24, 42, 68] as const;
const BLUE = [39, 139, 190] as const;
const ORANGE = [238, 112, 42] as const;
const GRAY = [100, 116, 139] as const;
const BLACK = [20, 20, 20] as const;

export type ShipmentPrice = {
  amount: number;
  currency: string;
};

const textValue = (value: unknown) => {
  if (value === undefined || value === null) return "";
  return String(value).trim();
};

const displayValue = (value: unknown) => textValue(value) || "Not provided";

const shipmentDate = (timestamp: number) => {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime())
    ? "Not provided"
    : new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(date);
};

const trackingCode = (shipment: Shipment) =>
  displayValue(shipment.trackingNumber);

const formatPrice = ({ amount, currency }: ShipmentPrice) =>
  `${currency} ${amount.toFixed(2)}`;

const fileSafe = (value: string) => value.replace(/[^a-z0-9-]/gi, "-");

const createDocument = () =>
  new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

const documentWidth = (doc: jsPDF) => doc.internal.pageSize.getWidth();
const documentHeight = (doc: jsPDF) => doc.internal.pageSize.getHeight();

const ensureSpace = (doc: jsPDF, y: number, height: number) => {
  if (y + height > documentHeight(doc) - MARGIN) {
    doc.addPage();
    return MARGIN;
  }
  return y;
};

const drawFooter = (doc: jsPDF, message: string) => {
  const width = documentWidth(doc);
  const y = documentHeight(doc) - 12;
  doc.setDrawColor(226, 232, 240);
  doc.line(MARGIN, y - 4, width - MARGIN, y - 4);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  doc.text(message, width / 2, y, { align: "center" });
};

const save = (doc: jsPDF, name: string, shipment: Shipment) => {
  doc.save(`${name}-${fileSafe(trackingCode(shipment))}.pdf`);
};

const packageDescription = (shipment: Shipment) =>
  [textValue(shipment.package_name), textValue(shipment.package_description)]
    .filter(Boolean)
    .join(" - ");

const drawRegistrationSection = (doc: jsPDF, title: string, y: number) => {
  const width = documentWidth(doc);
  doc.setDrawColor(...BLACK);
  doc.setLineWidth(0.45);
  doc.line(MARGIN, y, width - MARGIN - 8, y);
  doc.line(MARGIN, y + 9, width - MARGIN - 8, y + 9);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...BLACK);
  doc.text(title.toUpperCase(), (width - 8) / 2, y + 6.2, { align: "center" });
  return y + 9;
};

const drawRegistrationRow = (
  doc: jsPDF,
  label: string,
  value: unknown,
  y: number,
) => {
  const width = documentWidth(doc);
  const contentWidth = width - MARGIN * 2 - 8;
  const valueLines = doc.splitTextToSize(
    displayValue(value),
    contentWidth - 57,
  ) as string[];
  const rowHeight = Math.max(10, valueLines.length * 4.8 + 4);
  doc.setDrawColor(...BLACK);
  doc.setLineWidth(0.35);
  doc.line(MARGIN, y + rowHeight, width - MARGIN - 8, y + rowHeight);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...BLACK);
  doc.text(`${label.toUpperCase()}:`, MARGIN + 3, y + 6.3);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(valueLines, MARGIN + 55, y + 6.3);
  return y + rowHeight;
};

export const generateShipmentRegistrationPdf = (
  shipment: Shipment,
  price: ShipmentPrice,
) => {
  const doc = createDocument();
  const tracking = trackingCode(shipment);
  const width = documentWidth(doc);
  doc.setFillColor(...ORANGE);
  doc.rect(width - 8, 0, 8, documentHeight(doc), "F");

  doc.setDrawColor(...BLACK);
  doc.setLineWidth(0.8);
  doc.rect(width / 2 - 46, 10, 92, 17);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(...BLACK);
  doc.text("SHIPMENT RECORD", width / 2, 20, { align: "center" });
  doc.setFontSize(8);
  doc.text("CONSIGNMENT DOCUMENT", width / 2, 25, { align: "center" });

  let y = 35;
  doc.setDrawColor(...BLACK);
  doc.setLineWidth(0.45);
  doc.line(MARGIN, y, width - MARGIN - 8, y);
  doc.line(MARGIN, y + 10, width - MARGIN - 8, y + 10);
  doc.setFontSize(12);
  doc.text("YOUR PACKAGE HAS BEEN REGISTERED", width / 2 - 4, y + 6.8, {
    align: "center",
  });
  y += 10;

  y = drawRegistrationRow(doc, "Tracking ID", tracking, y);
  y = drawRegistrationRow(doc, "Description", packageDescription(shipment), y);
  y = drawRegistrationSection(doc, "Sender details", y + 3);
  y = drawRegistrationRow(doc, "Sender name", shipment.sender_name, y);
  y = drawRegistrationRow(doc, "Sender address", shipment.sender_address, y);
  y = drawRegistrationRow(doc, "Sender email", shipment.sender_email, y);
  y = drawRegistrationRow(doc, "Sender phone", shipment.sender_phone, y);

  y = drawRegistrationSection(doc, "Recipient details", y + 4);
  y = drawRegistrationRow(doc, "Recipient name", shipment.receiver_name, y);
  y = drawRegistrationRow(doc, "Recipient email", shipment.receiver_email, y);
  y = drawRegistrationRow(doc, "Recipient address", shipment.receiver_address, y);
  y = drawRegistrationRow(doc, "Recipient phone", shipment.receiver_phone, y);

  y = drawRegistrationSection(doc, "Package details", y + 4);
  y = drawRegistrationRow(doc, "Package weight", shipment.package_weight, y);
  y = drawRegistrationRow(doc, "Current status", shipment.status, y);
  y = drawRegistrationRow(doc, "Shipment price", formatPrice(price), y);
  y = drawRegistrationRow(doc, "Registered on", shipmentDate(shipment.created_at), y);

  const footerY = Math.min(y + 18, documentHeight(doc) - 24);
  doc.setDrawColor(...BLACK);
  doc.line(MARGIN + 4, footerY, MARGIN + 64, footerY);
  doc.line(width - MARGIN - 72, footerY, width - MARGIN - 10, footerY);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("Prepared by", MARGIN + 34, footerY + 5, { align: "center" });
  doc.text("Recipient signature", width - MARGIN - 41, footerY + 5, {
    align: "center",
  });
  doc.setFillColor(...ORANGE);
  doc.rect(8, documentHeight(doc) - 10, width - 16, 10, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text(`TRACKING ID  ${tracking}`, width / 2, documentHeight(doc) - 4, {
    align: "center",
  });
  save(doc, "shipment-registration", shipment);
};

export const generateShipmentReceiptPdf = (
  shipment: Shipment,
  price: ShipmentPrice,
) => {
  const doc = createDocument();
  const tracking = trackingCode(shipment);
  const width = documentWidth(doc);
  const columnGap = 12;
  const columnWidth = (width - MARGIN * 2 - columnGap) / 2;
  const leftX = MARGIN;
  const rightX = MARGIN + columnWidth + columnGap;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(19);
  doc.setTextColor(...NAVY);
  doc.text("Shipment Receipt", width / 2, 22, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...GRAY);
  doc.text(`Tracking Code: ${tracking}`, width / 2, 30, { align: "center" });
  doc.text(`Issued: ${shipmentDate(shipment.created_at)}`, width / 2, 36, {
    align: "center",
  });
  doc.setDrawColor(203, 213, 225);
  doc.line(MARGIN, 43, width - MARGIN, 43);

  const drawReceiptSection = (title: string, y: number) => {
    y = ensureSpace(doc, y, 13);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...NAVY);
    doc.text(title, MARGIN, y + 6);
    doc.setDrawColor(203, 213, 225);
    doc.line(MARGIN, y + 9, width - MARGIN, y + 9);
    return y + 14;
  };

  const drawReceiptCell = (
    x: number,
    y: number,
    label: string,
    value: unknown,
    cellWidth: number,
  ) => {
    const lines = doc.splitTextToSize(
      displayValue(value),
      cellWidth - 3,
    ) as string[];
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...GRAY);
    doc.text(label, x, y);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text(lines, x, y + 5);
    return y + Math.max(16, lines.length * 4.5 + 9);
  };

  let y = drawReceiptSection("Shipment Details", 49);
  const row1Left = drawReceiptCell(leftX, y, "Description", packageDescription(shipment), columnWidth);
  const row1Right = drawReceiptCell(rightX, y, "Package Weight", shipment.package_weight, columnWidth);
  y = Math.max(row1Left, row1Right);
  const row2Left = drawReceiptCell(leftX, y, "Sending Date", shipmentDate(shipment.created_at), columnWidth);
  const row2Right = drawReceiptCell(rightX, y, "Current Status", shipment.status, columnWidth);
  y = Math.max(row2Left, row2Right);
  const row3Left = drawReceiptCell(leftX, y, "Current Location", shipment.current_location, columnWidth);
  const row3Right = drawReceiptCell(rightX, y, "Tracking Code", tracking, columnWidth);
  y = Math.max(row3Left, row3Right);
  const row4Left = drawReceiptCell(leftX, y, "Shipment Price", formatPrice(price), columnWidth);
  y = row4Left;

  y = drawReceiptSection("Route Information", y + 2);
  const routeLabelWidth = columnWidth - 4;
  const route1Left = drawReceiptCell(leftX, y, "From · Sender", shipment.sender_name, routeLabelWidth);
  const route1Right = drawReceiptCell(rightX, y, "To · Recipient", shipment.receiver_name, routeLabelWidth);
  y = Math.max(route1Left, route1Right);
  const route2Left = drawReceiptCell(leftX, y, "Origin Address", shipment.sender_address, routeLabelWidth);
  const route2Right = drawReceiptCell(rightX, y, "Destination Address", shipment.receiver_address, routeLabelWidth);
  y = Math.max(route2Left, route2Right);
  const route3Left = drawReceiptCell(leftX, y, "Sender Contact", `${textValue(shipment.sender_phone)}  ${textValue(shipment.sender_email)}`, routeLabelWidth);
  const route3Right = drawReceiptCell(rightX, y, "Recipient Contact", `${textValue(shipment.receiver_phone)}  ${textValue(shipment.receiver_email)}`, routeLabelWidth);
  y = Math.max(route3Left, route3Right);

  y = drawReceiptSection("Package Notes", y + 2);
  const noteLines = doc.splitTextToSize(
    displayValue(shipment.package_description),
    width - MARGIN * 2 - 8,
  ) as string[];
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text(noteLines, MARGIN + 2, y + 4);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text(`* ${tracking} *`, width / 2, documentHeight(doc) - 22, {
    align: "center",
  });
  drawFooter(doc, "Keep this receipt for your shipment records.");
  save(doc, "shipment-receipt", shipment);
};

const drawConfirmationCard = (
  doc: jsPDF,
  title: string,
  rows: Array<[string, unknown]>,
  y: number,
) => {
  const width = documentWidth(doc) - MARGIN * 2;
  const labelWidth = 48;
  const preparedRows = rows.map(([label, value]) => {
    const lines = doc.splitTextToSize(
      displayValue(value),
      width - labelWidth - 15,
    ) as string[];
    return { label, lines, height: Math.max(11, lines.length * 5 + 5) };
  });
  const height = 13 + preparedRows.reduce((total, row) => total + row.height, 0);
  y = ensureSpace(doc, y, height);

  doc.setDrawColor(219, 229, 239);
  doc.setLineWidth(0.5);
  doc.roundedRect(MARGIN, y, width, height, 3, 3);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...NAVY);
  doc.text(title.toUpperCase(), MARGIN + 5, y + 8);

  let rowY = y + 13;
  preparedRows.forEach(({ label, lines, height: rowHeight }) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...GRAY);
    doc.text(label, MARGIN + 5, rowY + 6);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text(lines, MARGIN + labelWidth, rowY + 6);
    rowY += rowHeight;
  });

  return y + height + 5;
};

export const generateShipmentConfirmationPdf = (
  shipment: Shipment,
  price: ShipmentPrice,
) => {
  const doc = createDocument();
  const tracking = trackingCode(shipment);
  const width = documentWidth(doc);

  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, width, documentHeight(doc), "F");
  doc.setDrawColor(219, 229, 239);
  doc.setLineWidth(0.6);
  doc.roundedRect(15, 12, width - 30, documentHeight(doc) - 24, 5, 5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...NAVY);
  doc.text("SHIPMENT CONFIRMATION", width / 2, 27, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  doc.text("PARCEL DETAILS", width / 2, 33, { align: "center" });

  /*
   * This confirmation follows the email-style sample: status banner, greeting,
   * prominent tracking number, parcel summary card, and security reminder.
   */
  doc.setFont("helvetica", "bold");
  const status = textValue(shipment.status).toUpperCase() || "REGISTERED";
  doc.setFillColor(255, 244, 244);
  doc.setDrawColor(243, 203, 203);
  doc.roundedRect(width / 2 - 31, 39, 62, 10, 5, 5, "FD");
  doc.setTextColor(187, 55, 55);
  doc.setFontSize(8);
  doc.text(status, width / 2, 45.5, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor(30, 41, 59);
  doc.text(`Hello ${displayValue(shipment.receiver_name)},`, MARGIN + 8, 65);
  doc.setFontSize(10);
  doc.setTextColor(...GRAY);
  doc.text(
    doc.splitTextToSize(
      "Your package has been registered and is moving through the delivery network.",
      width - MARGIN * 2 - 16,
    ),
    MARGIN + 8,
    74,
  );

  doc.setFontSize(8);
  doc.setTextColor(...BLUE);
  doc.text("YOUR OFFICIAL TRACKING NUMBER", width / 2, 96, { align: "center" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(tracking, width / 2, 107, { align: "center" });

  let y = drawConfirmationCard(
    doc,
    "Parcel details",
    [
      [
        "Description",
        packageDescription(shipment),
      ],
      ["Package weight", shipment.package_weight],
      ["Origin", shipment.sender_address],
      ["Destination", shipment.receiver_address],
      ["Shipment date", shipmentDate(shipment.created_at)],
      ["Current location", shipment.current_location],
      ["Shipment price", formatPrice(price)],
    ],
    119,
  );

  y = ensureSpace(doc, y + 1, 25);
  doc.setFillColor(255, 248, 235);
  doc.roundedRect(MARGIN, y, width - MARGIN * 2, 18, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(146, 86, 35);
  doc.text("SECURITY REMINDER", MARGIN + 4, y + 7);
  doc.setFont("helvetica", "normal");
  doc.text(
    "Share your tracking number only with people you trust.",
    MARGIN + 4,
    y + 13,
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  doc.text(
    "Keep this confirmation for your shipment records.",
    width / 2,
    documentHeight(doc) - 18,
    { align: "center" },
  );
  save(doc, "shipment-confirmation", shipment);
};
