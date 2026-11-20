// Clean zero-dependency minimal PDF-1.4 generator
function createSimplePDF({ title, subtitle, patientName, patientId, hospitalName, doctorName, date, reportNumber, category, findings, disclaimer }) {
  const sanitize = (str) => (str || '').replace(/[\\()]/g, '\\$&');

  const lines = [
    `%PDF-1.4`,
    `1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj`,
    `2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj`,
    `3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >> endobj`,
    `4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj`,
    `5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj`
  ];

  let stream = '';
  // Background header band
  stream += `q 0.05 0.15 0.25 rg 0 710 612 82 re f Q\n`;
  // Disclaimer banner
  stream += `q 0.85 0.2 0.2 rg 0 686 612 24 re f Q\n`;

  // Text objects
  stream += `BT\n`;
  // Header text
  stream += `/F1 18 Tf 1 1 1 rg 36 750 Td (${sanitize(hospitalName || 'MEDIVERSE HEALTHCARE NETWORK')}) Tj\n`;
  stream += `/F2 10 Tf 0.8 0.9 1 rg 0 -20 Td (${sanitize(subtitle || 'Clinical Diagnostics & Patient Records Division')}) Tj\n`;

  // Banner text
  stream += `/F1 9 Tf 1 1 1 rg 36 -32 Td (${sanitize(disclaimer || 'DEMO DOCUMENT -- NOT A REAL MEDICAL REPORT -- NOT FOR CLINICAL USE')}) Tj\n`;

  // Report Title
  stream += `/F1 16 Tf 0.05 0.2 0.3 rg 0 -36 Td (${sanitize(title)}) Tj\n`;

  // Patient & Meta Info
  stream += `/F2 10 Tf 0.2 0.2 0.2 rg 0 -22 Td (Patient Name: ${sanitize(patientName)}       MediVerse ID: ${sanitize(patientId)}) Tj\n`;
  stream += `0 -16 Td (Report No: ${sanitize(reportNumber)}       Date: ${sanitize(date)}       Category: ${sanitize(category)}) Tj\n`;
  stream += `0 -16 Td (Issuing Doctor / Facility: ${sanitize(doctorName)} - ${sanitize(hospitalName)}) Tj\n`;

  // Horizontal divider line
  stream += `ET\n`;
  stream += `q 0.7 0.7 0.7 RG 1 w 36 540 m 576 540 l S Q\n`;
  stream += `BT\n`;
  stream += `36 515 Td\n`;

  // Findings / Details
  stream += `/F1 12 Tf 0.1 0.1 0.1 rg (Clinical Findings & Result Parameters:) Tj\n`;
  stream += `/F2 10 Tf 0.25 0.25 0.25 rg\n`;

  if (Array.isArray(findings)) {
    findings.forEach(f => {
      stream += `0 -18 Td (${sanitize(f)}) Tj\n`;
    });
  } else {
    stream += `0 -18 Td (${sanitize(findings || 'Normal clinical parameters observed.')}) Tj\n`;
  }

  // Verification & Signature
  stream += `0 -40 Td\n`;
  stream += `/F1 11 Tf 0.05 0.4 0.3 rg (VERIFICATION & CERTIFICATION:) Tj\n`;
  stream += `/F2 9 Tf 0.3 0.3 0.3 rg\n`;
  stream += `0 -16 Td (Status: Digitally Signed & Finalized in MediVerse Vault) Tj\n`;
  stream += `0 -14 Td (Digital Hash: SHA256-${Math.random().toString(36).substring(2, 10).toUpperCase()}-VERIFIED) Tj\n`;
  stream += `0 -14 Td (Security: Protected under ABDM Unified Consent Architecture) Tj\n`;

  // Bottom watermark
  stream += `0 -40 Td\n`;
  stream += `/F1 10 Tf 0.8 0.2 0.2 rg (${sanitize(disclaimer || 'DEMO DOCUMENT -- NOT A REAL MEDICAL REPORT -- NOT FOR CLINICAL USE')}) Tj\n`;

  stream += `ET\n`;

  const streamBuf = Buffer.from(stream, 'utf8');
  lines.push(`6 0 obj << /Length ${streamBuf.length} >> stream\n` + stream + `endstream\nendobj`);

  // Compute xref
  let pos = 0;
  const xref = [];
  const fullText = lines[0] + '\n';
  pos = fullText.length;

  for (let i = 1; i <= 6; i++) {
    xref.push(pos);
    const objStr = lines[i] + '\n';
    pos += Buffer.byteLength(objStr, 'utf8');
  }

  const xrefStart = pos;
  let xrefStr = `xref\n0 7\n0000000000 65535 f \n`;
  xref.forEach(offset => {
    xrefStr += String(offset).padStart(10, '0') + ' 00000 n \n';
  });

  const trailerStr = `trailer << /Size 7 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return Buffer.concat([
    Buffer.from(lines.join('\n') + '\n', 'utf8'),
    Buffer.from(xrefStr, 'utf8'),
    Buffer.from(trailerStr, 'utf8')
  ]);
}

module.exports = { createSimplePDF };
