import jsPDF from 'jspdf';

export interface IdCardData {
  cardType: 'EMPLOYEE' | 'VOLUNTEER';
  name: string;
  idNumber: string;
  designation: string;
  photoDataUrl?: string | null;
  phone?: string;
  bloodGroup?: string;
  validUpto?: string;
}

/**
 * Center-crops an image DataURL to a crisp 300x340 portrait ratio
 * so the PDF photo never looks stretched or distorted.
 */
export async function cropPhotoForIdCard(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const targetW = 360;
      const targetH = 420;
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      const imgRatio = img.width / img.height;
      const targetRatio = targetW / targetH;
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;

      if (imgRatio > targetRatio) {
        sw = img.height * targetRatio;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / targetRatio;
        sy = (img.height - sh) / 2;
      }

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
      resolve(canvas.toDataURL('image/jpeg', 0.95));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

async function loadLogoBase64(): Promise<string> {
  try {
    if (typeof window === 'undefined') return '';
    const response = await fetch('/careplus-logo-final.png');
    const blob = await response.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    console.warn('Could not load logo for ID card PDF', e);
    return '';
  }
}

/**
 * Generates an A4 printable PDF containing Front & Back CR80 standard
 * vertical ID cards (54mm x 86mm) side-by-side with cut guides.
 */
export async function generateIdCardPdf(
  data: IdCardData,
  autoDownload: boolean = true
): Promise<jsPDF> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const cardW = 54;
  const cardH = 86;
  const gap = 16;
  const startX = (pageWidth - (cardW * 2 + gap)) / 2; // centered
  const startY = 36;

  const frontX = startX;
  const backX = startX + cardW + gap;

  const teal: [number, number, number] = [15, 74, 92]; // #0f4a5c
  const darkTeal: [number, number, number] = [10, 49, 61]; // #0a313d
  const gold: [number, number, number] = [184, 134, 11]; // #b8860b
  const lightGold: [number, number, number] = [218, 165, 32];
  const darkGray: [number, number, number] = [30, 41, 59];
  const mutedGray: [number, number, number] = [100, 116, 139];
  const lightBg: [number, number, number] = [244, 249, 250];

  const base64Logo = await loadLogoBase64();
  const croppedPhoto = data.photoDataUrl ? await cropPhotoForIdCard(data.photoDataUrl) : null;

  // Sheet header instructions
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...teal);
  doc.text('CARE PLUS FOUNDATION TRUST — OFFICIAL IDENTITY CARD', pageWidth / 2, 18, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...mutedGray);
  doc.text(
    'Standard CR80 Size (54mm × 86mm) • Print at 100% Scale (Actual Size) & Cut Along Guides',
    pageWidth / 2,
    24,
    { align: 'center' }
  );

  // Labels above cards
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...mutedGray);
  doc.text('FRONT SIDE', frontX + cardW / 2, startY - 3, { align: 'center' });
  doc.text('BACK SIDE', backX + cardW / 2, startY - 3, { align: 'center' });

  // =========================================================
  // 1. FRONT CARD (54mm x 86mm)
  // =========================================================
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(200, 210, 215);
  doc.setLineWidth(0.3);
  doc.roundedRect(frontX, startY, cardW, cardH, 3, 3, 'FD');

  // Top Header Band (Teal)
  doc.setFillColor(...teal);
  doc.roundedRect(frontX, startY, cardW, 21, 3, 3, 'F');
  doc.rect(frontX, startY + 12, cardW, 9, 'F'); // square bottom corners of header

  // Gold Accent Strip below header
  doc.setFillColor(...gold);
  doc.rect(frontX, startY + 21, cardW, 1.4, 'F');

  // White circular/rounded badge for logo on top
  if (base64Logo) {
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(frontX + 3, startY + 3, 12, 12, 2, 2, 'F');
    doc.addImage(base64Logo, 'PNG', frontX + 3.8, startY + 3.8, 10.4, 10.4);
  }

  // Organization Title in Header
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  doc.text('CARE PLUS FOUNDATION', frontX + 17, startY + 7.5);
  doc.setFontSize(6.2);
  doc.setTextColor(235, 215, 155);
  doc.text('TRUST (REGD. NGO)', frontX + 17, startY + 11.2);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(5.2);
  doc.setTextColor(220, 235, 240);
  doc.text('"Together, We Create Change"', frontX + 17, startY + 15);

  // Subtle watermark inside card body
  if (base64Logo) {
    try {
      doc.setGState(new (doc as any).GState({ opacity: 0.06 }));
      doc.addImage(base64Logo, 'PNG', frontX + (cardW - 34) / 2, startY + 35, 34, 34);
      doc.setGState(new (doc as any).GState({ opacity: 1 }));
    } catch {
      // ignore if GState unavailable
    }
  }

  // Role Pill (EMPLOYEE / VOLUNTEER)
  const roleLabel = data.cardType === 'EMPLOYEE' ? 'OFFICIAL EMPLOYEE' : 'ACTIVE VOLUNTEER';
  doc.setFillColor(...(data.cardType === 'EMPLOYEE' ? darkTeal : gold));
  doc.roundedRect(frontX + (cardW - 30) / 2, startY + 24.5, 30, 4.4, 2.2, 2.2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.6);
  doc.setTextColor(255, 255, 255);
  doc.text(roleLabel, frontX + cardW / 2, startY + 27.5, { align: 'center' });

  // Photo Frame
  const photoW = 22;
  const photoH = 25.5;
  const photoX = frontX + (cardW - photoW) / 2;
  const photoY = startY + 30.8;

  // Outer gold frame
  doc.setFillColor(...lightBg);
  doc.setDrawColor(...gold);
  doc.setLineWidth(0.6);
  doc.roundedRect(photoX - 0.6, photoY - 0.6, photoW + 1.2, photoH + 1.2, 2, 2, 'FD');

  if (croppedPhoto) {
    doc.addImage(croppedPhoto, 'JPEG', photoX, photoY, photoW, photoH);
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6);
    doc.setTextColor(...mutedGray);
    doc.text('NO PHOTO', frontX + cardW / 2, photoY + photoH / 2 + 1, { align: 'center' });
  }

  // Name
  const nameY = startY + 61.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...darkTeal);
  const nameLines = doc.splitTextToSize((data.name || 'FULL NAME').toUpperCase(), cardW - 6);
  doc.text(nameLines[0], frontX + cardW / 2, nameY, { align: 'center' });

  // Designation
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(...gold);
  const desigLines = doc.splitTextToSize((data.designation || 'DESIGNATION').toUpperCase(), cardW - 8);
  doc.text(desigLines[0], frontX + cardW / 2, nameY + 4.3, { align: 'center' });

  // ID Number Box
  const idBoxY = startY + 68.5;
  doc.setFillColor(...lightBg);
  doc.setDrawColor(...teal);
  doc.setLineWidth(0.25);
  doc.roundedRect(frontX + 5, idBoxY, cardW - 10, 7.2, 1.5, 1.5, 'FD');

  const idPrefix = data.cardType === 'EMPLOYEE' ? 'EMP ID:' : 'VOLUNTEER ID:';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.4);
  doc.setTextColor(...mutedGray);
  doc.text(idPrefix, frontX + 7.5, idBoxY + 4.6);

  doc.setFont('courier', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...darkTeal);
  doc.text(data.idNumber || 'CPF-001', frontX + cardW - 7.5, idBoxY + 4.7, { align: 'right' });

  // Bottom Footer Strip of Front Card
  doc.setFillColor(...darkTeal);
  doc.roundedRect(frontX, startY + cardH - 7.5, cardW, 7.5, 3, 3, 'F');
  doc.rect(frontX, startY + cardH - 7.5, cardW, 3.5, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5);
  doc.setTextColor(225, 235, 240);
  doc.text('www.careplusfoundation.org', frontX + cardW / 2, startY + cardH - 4.2, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(4.6);
  doc.setTextColor(...lightGold);
  doc.text('DARPAN ID: DL/2026/1190987', frontX + cardW / 2, startY + cardH - 1.8, { align: 'center' });

  // =========================================================
  // 2. BACK CARD (54mm x 86mm)
  // =========================================================
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(200, 210, 215);
  doc.setLineWidth(0.3);
  doc.roundedRect(backX, startY, cardW, cardH, 3, 3, 'FD');

  // Top Header Strip
  doc.setFillColor(...darkTeal);
  doc.roundedRect(backX, startY, cardW, 13, 3, 3, 'F');
  doc.rect(backX, startY + 7, cardW, 6, 'F');
  doc.setFillColor(...gold);
  doc.rect(backX, startY + 13, cardW, 1.2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(255, 255, 255);
  doc.text('IDENTITY & VERIFICATION', backX + cardW / 2, startY + 6.5, { align: 'center' });
  doc.setFontSize(5.2);
  doc.setTextColor(...lightGold);
  doc.text('CARE PLUS FOUNDATION TRUST', backX + cardW / 2, startY + 10.2, { align: 'center' });

  // Details Block on Back
  let bY = startY + 17;
  doc.setFillColor(...lightBg);
  doc.setDrawColor(220, 230, 235);
  doc.setLineWidth(0.25);
  doc.roundedRect(backX + 4, bY, cardW - 8, 19.5, 1.5, 1.5, 'FD');

  const backRows = [
    { label: 'ID Number:', value: data.idNumber || 'CPF-001' },
    { label: 'Contact:', value: data.phone || '+91 9315152763' },
    { label: 'Blood Group:', value: data.bloodGroup || 'N/A' },
    { label: 'Valid Upto:', value: data.validUpto || 'Dec 2027' },
  ];

  let rY = bY + 4.3;
  backRows.forEach((row) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(5.5);
    doc.setTextColor(...mutedGray);
    doc.text(row.label, backX + 6.5, rY);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...darkGray);
    doc.text(row.value, backX + cardW - 6.5, rY, { align: 'right' });
    rY += 4.2;
  });

  // Terms & Instructions
  bY = startY + 40;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.6);
  doc.setTextColor(...teal);
  doc.text('TERMS & CONDITIONS', backX + 4, bY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5);
  doc.setTextColor(...darkGray);
  const termsText =
    '1. This card is the property of Care Plus Foundation Trust and is non-transferable.\n' +
    '2. The holder is authorized to represent the Trust strictly within their assigned role.\n' +
    '3. If found, please return to the registered office address below.';
  const splitTerms = doc.splitTextToSize(termsText, cardW - 8);
  doc.text(splitTerms, backX + 4, bY + 3.4);

  // Registered Office Box
  bY = startY + 57.5;
  doc.setDrawColor(...gold);
  doc.setLineWidth(0.25);
  doc.line(backX + 4, bY, backX + cardW - 4, bY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.5);
  doc.setTextColor(...teal);
  doc.text('REGISTERED OFFICE', backX + cardW / 2, bY + 3.8, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5);
  doc.setTextColor(...darkGray);
  doc.text('B-6, First Floor, Kalkaji, New Delhi - 110019', backX + cardW / 2, bY + 7.2, { align: 'center' });
  doc.text('Email: careplusfoundation19@gmail.com', backX + cardW / 2, bY + 10.2, { align: 'center' });

  // Signature area on Back
  doc.setDrawColor(160, 170, 180);
  doc.line(backX + cardW / 2 - 14, startY + cardH - 11.5, backX + cardW / 2 + 14, startY + cardH - 11.5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.3);
  doc.setTextColor(...teal);
  doc.text('Authorized Signatory', backX + cardW / 2, startY + cardH - 8.5, { align: 'center' });

  // Bottom strip on Back
  doc.setFillColor(...teal);
  doc.roundedRect(backX, startY + cardH - 6, cardW, 6, 3, 3, 'F');
  doc.rect(backX, startY + cardH - 6, cardW, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(4.8);
  doc.setTextColor(255, 255, 255);
  doc.text('REG NO: 2026/10/IV/1162  |  80G CERTIFIED', backX + cardW / 2, startY + cardH - 2.2, { align: 'center' });

  if (autoDownload) {
    const safeId = (data.idNumber || 'CARD').replace(/[^a-zA-Z0-9_-]/g, '_');
    doc.save(`CarePlus_ID_Card_${safeId}.pdf`);
  }

  return doc;
}

export async function printIdCardPdf(data: IdCardData): Promise<void> {
  const doc = await generateIdCardPdf(data, false);
  doc.autoPrint();
  const blobUrl = doc.output('bloburl');
  window.open(blobUrl, '_blank');
}
