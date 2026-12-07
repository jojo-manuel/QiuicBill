import { jsPDF } from 'jspdf';
import { numberToIndianWords } from './amountInWords';

export function buildInvoicePdfDoc(invoice) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const left = 17.5;
  const totalWidth = 175;
  const right = left + totalWidth;

  // Column widths: No | Service Type | Rate | Quantity | Total
  const colWidths = [20, 75, 25, 27, 28];
  const colX = [
    left,
    left + colWidths[0],
    left + colWidths[0] + colWidths[1],
    left + colWidths[0] + colWidths[1] + colWidths[2],
    left + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3],
  ];

  doc.setDrawColor(40, 40, 40);
  doc.setLineWidth(0.25);
  doc.setTextColor(15, 15, 15);

  let y = 18;

  // 1. "Invoice" header row
  const titleH = 7;
  doc.rect(left, y, totalWidth, titleH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Invoice', left + totalWidth / 2, y + 4.8, { align: 'center' });
  y += titleH;

  // 2. Shop Name & Phone row
  const shopH = 12;
  doc.rect(left, y, totalWidth, shopH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(
    invoice.shopName || 'Jojo Electronic, Kooroppada, Kottayam',
    left + totalWidth / 2,
    y + 4.8,
    { align: 'center' }
  );
  doc.text(
    `Ph ${invoice.shopPhone || '7510450407'}`,
    left + totalWidth / 2,
    y + 10,
    { align: 'center' }
  );
  y += shopH;

  // 3. Invoice Meta Block
  const metaH = 26;
  doc.rect(left, y, totalWidth, metaH);
  doc.setFontSize(10);

  // Invoice No : <no> (all bold)
  doc.setFont('helvetica', 'bold');
  doc.text(`Invoice No : ${invoice.invoiceNo ?? ''}`, left + 1.5, y + 4.8);

  // Date : <date>
  doc.setFont('helvetica', 'bold');
  const dateLabel = 'Date : ';
  doc.text(dateLabel, left + 1.5, y + 11);
  doc.setFont('helvetica', 'normal');
  doc.text(
    String(invoice.date || ''),
    left + 1.5 + doc.getTextWidth(dateLabel),
    y + 11
  );

  // Technician Name : <name>
  doc.setFont('helvetica', 'bold');
  const techLabel = 'Technician Name : ';
  doc.text(techLabel, left + 1.5, y + 17.2);
  doc.setFont('helvetica', 'normal');
  doc.text(
    String(invoice.technicianName || ''),
    left + 1.5 + doc.getTextWidth(techLabel),
    y + 17.2
  );

  // Contact No : <phone>
  doc.setFont('helvetica', 'bold');
  const contactLabel = 'Contact No : ';
  doc.text(contactLabel, left + 1.5, y + 23.4);
  doc.setFont('helvetica', 'normal');
  doc.text(
    String(invoice.contactNo || ''),
    left + 1.5 + doc.getTextWidth(contactLabel),
    y + 23.4
  );
  y += metaH;

  // 4. To : <Customer>
  doc.setFontSize(10);
  const toLabel = 'To : ';
  doc.setFont('helvetica', 'bold');
  const toLabelW = doc.getTextWidth(toLabel);
  doc.setFont('helvetica', 'normal');
  const toLines = doc.splitTextToSize(
    String(invoice.to || ''),
    totalWidth - 3 - toLabelW
  );
  const toH = Math.max(7, toLines.length * 5 + 2);
  doc.rect(left, y, totalWidth, toH);
  doc.setFont('helvetica', 'bold');
  doc.text(toLabel, left + 1.5, y + 4.8);
  doc.setFont('helvetica', 'normal');
  doc.text(toLines, left + 1.5 + toLabelW, y + 4.8);
  y += toH;

  // 5. Table Header Row
  const headerH = 7;
  const headers = ['No', 'Service Type', 'Rate', 'Quantity', 'Total'];
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  headers.forEach((h, idx) => {
    doc.rect(colX[idx], y, colWidths[idx], headerH);
    doc.text(h, colX[idx] + 1.2, y + 4.8);
  });
  y += headerH;

  // 6. Item Rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const items = Array.isArray(invoice.items) ? invoice.items : [];

  items.forEach((item, index) => {
    const serviceLines = doc.splitTextToSize(
      String(item.serviceType || ''),
      colWidths[1] - 2.5
    );
    const mainH = Math.max(6.5, serviceLines.length * 4.5 + 2);

    // Draw main item cells
    for (let c = 0; c < 5; c++) {
      doc.rect(colX[c], y, colWidths[c], mainH);
    }

    doc.text(
      String(item.itemNo ?? index + 1),
      colX[0] + colWidths[0] - 1.5,
      y + 4.5,
      { align: 'right' }
    );
    doc.text(serviceLines, colX[1] + 1.2, y + 4.5);
    doc.text(
      String(item.rate ?? 0),
      colX[2] + colWidths[2] - 1.5,
      y + 4.5,
      { align: 'right' }
    );
    doc.text(
      String(item.quantity ?? 0),
      colX[3] + colWidths[3] - 1.5,
      y + 4.5,
      { align: 'right' }
    );
    doc.text(
      String(item.total ?? 0),
      colX[4] + colWidths[4] - 1.5,
      y + 4.5,
      { align: 'right' }
    );

    y += mainH;

    // Optional description sub-row (like "( Compressor condenser stainer gas charging ).")
    if (item.description && String(item.description).trim()) {
      const descText = String(item.description).trim();
      const descLines = doc.splitTextToSize(descText, colWidths[1] - 2.5);
      const descH = Math.max(6.5, descLines.length * 4.5 + 2);

      // Left outer border, divider after No, divider after Service Type, right outer border, and bottom border
      doc.rect(colX[0], y, colWidths[0], descH);
      doc.rect(colX[1], y, colWidths[1], descH);
      doc.rect(colX[2], y, colWidths[2] + colWidths[3] + colWidths[4], descH);
      doc.text(descLines, colX[1] + 1.2, y + 4.5);

      y += descH;
    }
  });

  // 7. Large empty body box up to Total row
  const bodyEndY = Math.max(y + 12, 195);
  const emptyH = bodyEndY - y;
  doc.rect(left, y, totalWidth, emptyH);
  y = bodyEndY;

  // 8. Total Row
  const totalAmount =
    invoice.totalAmount ??
    items.reduce((sum, i) => sum + (Number(i.total) || 0), 0);
  const totalRowH = 7;
  doc.rect(colX[0], y, colWidths[0], totalRowH);
  doc.rect(colX[1], y, totalWidth - colWidths[0], totalRowH);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Total:', colX[1] + 1.2, y + 4.8);
  doc.text(String(totalAmount), right - 1.5, y + 4.8, { align: 'right' });
  y += totalRowH;

  // 9. Amount In words Row
  const wordsText =
    invoice.amountInWords || numberToIndianWords(totalAmount);
  const wordsLabel = 'Amount In words:';
  doc.setFont('helvetica', 'bold');
  const wordsLabelW = doc.getTextWidth(wordsLabel) + 4;
  doc.setFont('helvetica', 'normal');
  const wordsLines = doc.splitTextToSize(
    wordsText,
    totalWidth - colWidths[0] - wordsLabelW - 3
  );
  const wordsRowH = Math.max(7, wordsLines.length * 4.8 + 2.2);

  doc.rect(colX[0], y, colWidths[0], wordsRowH);
  doc.rect(colX[1], y, totalWidth - colWidths[0], wordsRowH);

  doc.setFont('helvetica', 'bold');
  doc.text(wordsLabel, colX[1] + 1.2, y + 4.8);
  doc.setFont('helvetica', 'normal');
  doc.text(wordsLines, right - 1.5, y + 4.8, { align: 'right' });
  y += wordsRowH;

  // 10. Optional Account Details Table
  if (invoice.includeAccountDetails !== false) {
    const accY = y + 6;
    const accX = colX[1];
    const accW = 82;
    const accRowH = 7;
    const acc = invoice.accountDetails || {};

    const accRows = [
      'Account Details',
      `Account Holders Name : ${acc.accountHoldersName || 'Bijo p Xavier'}`,
      `Account No. : ${acc.accountNo || '40690101011784'}`,
      `IFSE code :${acc.ifscCode || 'KLGB0040690'}`,
    ];

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    accRows.forEach((line, idx) => {
      const rowY = accY + idx * accRowH;
      doc.rect(accX, rowY, accW, accRowH);
      doc.text(line, accX + 1.5, rowY + 4.8);
    });
  }

  return doc;
}

export function downloadInvoicePdf(invoice) {
  const doc = buildInvoicePdfDoc(invoice);
  const safeCustomer = String(invoice.to || 'Customer')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 30);
  const fileName = `Invoice_${invoice.invoiceNo || '1'}_${safeCustomer || 'Bill'}.pdf`;
  doc.save(fileName);
  return fileName;
}

export async function shareInvoicePdf(invoice) {
  const doc = buildInvoicePdfDoc(invoice);
  const safeCustomer = String(invoice.to || 'Customer')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 30);
  const fileName = `Invoice_${invoice.invoiceNo || '1'}_${safeCustomer || 'Bill'}.pdf`;

  const blob = doc.output('blob');
  const file = new File([blob], fileName, { type: 'application/pdf' });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    await navigator.share({
      title: `Invoice #${invoice.invoiceNo}`,
      text: `Invoice #${invoice.invoiceNo} for ${invoice.to}`,
      files: [file],
    });
    return { shared: true, fileName };
  }

  doc.save(fileName);
  return { shared: false, fileName };
}
