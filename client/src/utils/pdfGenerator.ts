import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Order } from '../types';
import { formatDate } from './formatters';

function formatPdfMoney(val: number | string | undefined): string {
  const num = Number(val ?? 0);
  return `Rs. ${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Generates and downloads a branded PDF Invoice for an order.
 * Also supports returning a Blob URL so users can preview the PDF directly in the Order PDF section.
 */
export function buildOrderInvoicePdf(order: Order): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const appName = import.meta.env.VITE_APP_NAME || 'AuraGlass Commerce';

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 38, 'F');

  doc.setTextColor(56, 189, 248);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(appName, 14, 18);

  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('TAX INVOICE & ORDER RECEIPT', 14, 26);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Order #: ${order.orderNumber}`, 196, 16, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Status: ${order.status || 'PLACED'}`, 196, 22, { align: 'right' });
  doc.text(`Issued: ${formatDate(order.createdAt || new Date().toISOString())}`, 196, 28, {
    align: 'right',
  });

  // Shipping & Payment Info
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Shipping Details', 14, 50);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text(order.shippingName, 14, 56);
  doc.text(order.shippingAddress, 14, 61);
  doc.text(
    `${order.shippingCity}, ${order.shippingState} - ${order.shippingPostalCode}`,
    14,
    66
  );
  doc.text(`${order.shippingCountry} | Mobile: ${order.shippingMobile}`, 14, 71);

  const latestPayment = order.payments?.[0];
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Payment & Shipment', 120, 50);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text(`Gateway: ${latestPayment?.paymentGateway || 'Simulated Gateway'}`, 120, 56);
  doc.text(`Method: ${latestPayment?.method || 'N/A'}`, 120, 61);
  doc.text(`Txn ID: ${latestPayment?.transactionId || 'Pending'}`, 120, 66);
  doc.text(
    `Tracking: ${order.shipment?.trackingNumber || 'Processing'}`,
    120,
    71
  );

  // Items Table
  const tableRows = (order.items || []).map((item, idx) => [
    String(idx + 1),
    item.productName,
    item.variantName || item.sku,
    String(item.quantity),
    formatPdfMoney(item.unitPrice),
    formatPdfMoney(item.totalPrice),
  ]);

  autoTable(doc, {
    startY: 82,
    head: [['#', 'Product', 'Variant / SKU', 'Qty', 'Unit Price', 'Total']],
    body: tableRows.length ? tableRows : [['1', 'Order Items', '-', '1', '-', formatPdfMoney(order.totalAmount)]],
    theme: 'striped',
    headStyles: {
      fillColor: [14, 165, 233],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [30, 41, 59],
    },
    columnStyles: {
      0: { cellWidth: 10 },
      3: { halign: 'center', cellWidth: 15 },
      4: { halign: 'right', cellWidth: 32 },
      5: { halign: 'right', cellWidth: 34 },
    },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 140;
  const summaryY = finalY + 10;

  doc.setDrawColor(203, 213, 225);
  doc.line(120, summaryY - 3, 196, summaryY - 3);

  const summaryRows: Array<[string, string, boolean?]> = [
    ['Subtotal', formatPdfMoney(order.subtotal)],
    ['Tax (18% GST)', formatPdfMoney(order.tax)],
    ['Shipping Charge', formatPdfMoney(order.shippingCharge)],
    ['Discount', `- ${formatPdfMoney(order.discount)}`],
    ['Grand Total', formatPdfMoney(order.totalAmount), true],
  ];

  let y = summaryY + 3;
  summaryRows.forEach(([label, value, isBold]) => {
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    doc.setFontSize(isBold ? 11 : 9.5);
    doc.setTextColor(isBold ? 15 : 71, isBold ? 23 : 85, isBold ? 42 : 105);
    doc.text(label, 122, y);
    doc.text(value, 196, y, { align: 'right' });
    y += isBold ? 8 : 6;
  });

  // Footer
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Thank you for shopping with us! This is a computer-generated invoice.',
    105,
    280,
    { align: 'center' }
  );
  doc.text('Developed by Mayur Karagatiya', 105, 286, { align: 'center' });

  return doc;
}

export function downloadOrderInvoicePdf(order: Order): void {
  const doc = buildOrderInvoicePdf(order);
  doc.save(`Invoice-${order.orderNumber}.pdf`);
}

export function getOrderInvoicePdfBlobUrl(order: Order): string {
  const doc = buildOrderInvoicePdf(order);
  const blob = doc.output('blob');
  return URL.createObjectURL(blob);
}
