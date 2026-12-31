/**
 * Volunteer certificates, drawn on a canvas in the browser (nothing typed is
 * stored or sent anywhere). Letter landscape, 200 dpi. Exports PNG for sharing
 * and a one-page PDF built by hand around the JPEG (no PDF library needed).
 */

export type CertLang = 'en' | 'es';

export interface CertData {
  mode: 'me' | 'team';
  lang: CertLang;
  name: string;        // me: the volunteer's name · team: company name
  team?: string;       // me: company (optional) · team: department or group (optional)
  project: string;     // project title, already in the certificate language
  several?: boolean;   // "several projects": no quotes around it
  hours: number;
  people?: number;     // team only
  date: string;        // already formatted for the certificate language
  names?: string[];    // team only, optional
  ref?: string;        // short reference code printed on the certificate
}

export const CERT_W = 2200;
export const CERT_H = 1700;

const NAVY = '#0C4A6E';
const GOLD = '#C9A227';
const GOLD_SOFT = '#F5C542';
const INK = '#1e293b';
const MUTED = '#475569';

/** Signs every certificate (AJ's OK, Dec 13, 2026). */
const SIGNER = 'Liji Chalatil';

const SERIF = 'Georgia, "Times New Roman", "Noto Serif", serif';
const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

const T = {
  en: {
    org: "AARIA'S BLUE ELEPHANT",
    titleMe: 'Certificate of Volunteer Service',
    titleTeam: 'Certificate of Team Volunteer Service',
    presented: 'This certificate is proudly presented to',
    hoursWord: (h: number) => (h <= 0 ? '__ hours' : h === 1 ? '1 hour' : `${fmt(h)} hours`),
    bodyMe: (h: string, p: string) => `in grateful recognition of ${h} of volunteer service on ${p}, helping build free, inclusive programs for neurodivergent kids and their families.`,
    bodyTeam: (n: number, h: string, p: string) => `in grateful recognition of ${n === 1 ? '1 employee' : `${n} employees`} who gave a total of ${h} of volunteer service on ${p}, helping build free, inclusive programs for neurodivergent kids and their families.`,
    volunteers: 'Volunteers',
    signLabel: "Founder and Director, Aaria's Blue Elephant",
    dateLabel: 'Date',
    fine: (team: boolean) => `Hours as reported by the ${team ? 'team' : 'volunteer'}. Hours logged on Benevity or a company giving platform are confirmed there by ABE for work received or sessions run.`,
    foot: '501(c)(3) nonprofit · EIN 39-4799956 · aariasblueelephant.org',
    tagline: 'Building a New Inclusive World · Every Star Shines',
    refLabel: 'Ref.',
  },
  es: {
    org: "AARIA'S BLUE ELEPHANT",
    titleMe: 'Certificado de Servicio Voluntario',
    titleTeam: 'Certificado de Servicio Voluntario en Equipo',
    presented: 'Este certificado se otorga con orgullo a',
    hoursWord: (h: number) => (h <= 0 ? '__ horas' : h === 1 ? '1 hora' : `${fmt(h)} horas`),
    bodyMe: (h: string, p: string) => `en agradecimiento por ${h} de servicio voluntario en ${p}, ayudando a construir programas gratuitos e inclusivos para niños neurodivergentes y sus familias.`,
    bodyTeam: (n: number, h: string, p: string) => `en agradecimiento a ${n === 1 ? '1 empleado/a' : `${n} empleados`} que dieron un total de ${h} de servicio voluntario en ${p}, ayudando a construir programas gratuitos e inclusivos para niños neurodivergentes y sus familias.`,
    volunteers: 'Voluntarios',
    signLabel: "Fundadora y Directora, Aaria's Blue Elephant",
    dateLabel: 'Fecha',
    fine: (team: boolean) => `Horas según lo informado por ${team ? 'el equipo' : 'la persona voluntaria'}. ABE confirma en Benevity o en la plataforma de la empresa las horas registradas por trabajo recibido o sesiones realizadas.`,
    foot: 'Organización sin fines de lucro 501(c)(3) · EIN 39-4799956 · aariasblueelephant.org',
    tagline: 'Construyendo un Nuevo Mundo Inclusivo · Cada estrella brilla',
    refLabel: 'Ref.',
  },
};

function fmt(h: number) { return String(Math.round(h * 100) / 100); } // keep quarter hours exactly (0.75 stays 0.75)

function wrap(g: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const out: string[] = []; let line = '';
  for (const w of text.split(/\s+/)) {
    const t = line ? `${line} ${w}` : w;
    if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
  }
  if (line) out.push(line);
  return out;
}

/** Shrink the font until the text fits in one line. */
function fitFont(g: CanvasRenderingContext2D, text: string, weight: string, family: string, start: number, maxW: number, min = 20) {
  let s = start;
  for (; s > min; s -= 2) { g.font = `${weight} ${s}px ${family}`; if (g.measureText(text).width <= maxW) break; }
  return s;
}

function star(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r * 0.45 : r;
    g.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a));
  }
  g.closePath(); g.fillStyle = color; g.fill();
}

export const loadImage = (src: string) => new Promise<HTMLImageElement | null>(res => {
  const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src;
});

export function drawCertificate(c: HTMLCanvasElement, d: CertData, logo: HTMLImageElement | null) {
  const W = CERT_W, H = CERT_H, S = W / 1100; // design in 1100×850 units
  c.width = W; c.height = H;
  const g = c.getContext('2d'); if (!g) return;
  const L = T[d.lang];
  const team = d.mode === 'team';
  g.save(); g.scale(S, S);
  g.textBaseline = 'alphabetic';

  // paper
  g.fillStyle = '#FFFDF8'; g.fillRect(0, 0, 1100, 850);
  const glow = (x: number, y: number, r: number, col: string) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 1100, 850); };
  glow(0, 0, 420, 'rgba(0,174,239,0.10)'); glow(1100, 850, 460, 'rgba(245,197,66,0.14)');

  // frame: navy band, gold hairline, corner stars
  g.strokeStyle = NAVY; g.lineWidth = 14; g.strokeRect(22, 22, 1056, 806);
  g.strokeStyle = GOLD; g.lineWidth = 2; g.strokeRect(40, 40, 1020, 770);
  g.strokeStyle = 'rgba(201,162,39,0.45)'; g.lineWidth = 1; g.strokeRect(46, 46, 1008, 758);
  for (const [x, y] of [[40, 40], [1060, 40], [40, 810], [1060, 810]]) { g.fillStyle = '#FFFDF8'; g.beginPath(); g.arc(x, y, 15, 0, Math.PI * 2); g.fill(); star(g, x, y, 12, GOLD); }

  g.textAlign = 'center';
  // logo
  if (logo) { const s = 92; g.save(); g.shadowColor = 'rgba(12,74,110,0.25)'; g.shadowBlur = 12; g.drawImage(logo, 550 - s / 2, 64, s, s * (logo.height / logo.width)); g.restore(); }
  g.fillStyle = NAVY; g.font = `700 15px ${SANS}`;
  (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '6px';
  g.fillText(L.org, 553, 184);
  (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '0px';

  // title
  const title = team ? L.titleTeam : L.titleMe;
  fitFont(g, title, '700', SERIF, 46, 900);
  g.fillStyle = NAVY; g.fillText(title, 550, 246);
  // divider with star
  g.strokeStyle = GOLD; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(400, 270); g.lineTo(530, 270); g.moveTo(570, 270); g.lineTo(700, 270); g.stroke();
  star(g, 550, 270, 9, GOLD_SOFT);

  const names = team ? (d.names || []).map(n => n.trim()).filter(Boolean).slice(0, 24) : [];
  const compact = names.length > 0;
  g.fillStyle = MUTED; g.font = `italic 19px ${SERIF}`; g.fillText(L.presented, 550, compact ? 306 : 314);

  // recipient
  const who = d.name.trim() || ' ';
  fitFont(g, who, 'italic 700', SERIF, compact ? 48 : 58, 860, 26);
  let y = compact ? 362 : 382;
  g.fillStyle = NAVY; g.fillText(who, 550, y);
  if (d.team?.trim()) { g.fillStyle = MUTED; g.font = `600 ${compact ? 17 : 19}px ${SANS}`; y += compact ? 28 : 32; g.fillText(d.team.trim(), 550, y); }
  g.strokeStyle = GOLD; g.lineWidth = 1.2; g.beginPath(); g.moveTo(330, y + 18); g.lineTo(770, y + 18); g.stroke();

  // body
  const hrs = L.hoursWord(d.hours);
  const proj = !d.project ? '…' : d.several ? d.project : `“${d.project}”`;
  const body = team ? L.bodyTeam(Math.max(1, d.people || 1), hrs, proj) : L.bodyMe(hrs, proj);
  g.fillStyle = INK; g.font = `${compact ? 18 : 20}px ${SERIF}`;
  const lines = wrap(g, body, compact ? 820 : 760);
  y += compact ? 46 : 58; for (const ln of lines) { g.fillText(ln, 550, y); y += compact ? 26 : 30; }

  // optional names (team): fit between the body and the seal (top of seal ≈ 650)
  if (compact) {
    y += 4;
    g.fillStyle = NAVY; g.font = `700 12px ${SANS}`; g.fillText(L.volunteers.toUpperCase(), 550, y); y += 20;
    const avail = 640 - y;
    const fs = names.length > 12 ? 12.5 : 14; const lh = fs + 4;
    const rows = Math.max(1, Math.floor(avail / lh) + 1);
    const cols = Math.min(4, Math.ceil(names.length / rows));
    const per = Math.ceil(names.length / cols); const colW = cols >= 4 ? 190 : 210;
    g.fillStyle = INK; g.font = `${fs}px ${SANS}`;
    const x0 = 550 - ((cols - 1) * colW) / 2;
    names.forEach((n, i) => { const cx = x0 + Math.floor(i / per) * colW; const cy = y + (i % per) * lh; let f = fs; g.font = `${f}px ${SANS}`; while (g.measureText(n).width > colW - 10 && f > 8.5) { f -= 0.5; g.font = `${f}px ${SANS}`; } let t = n; while (g.measureText(t).width > colW - 10 && t.length > 3) t = t.slice(0, -2) + '…'; g.fillText(t, cx, cy); });
  }

  // signature, seal, date
  const by = 712;
  g.strokeStyle = '#94a3b8'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(150, by); g.lineTo(400, by); g.moveTo(700, by); g.lineTo(950, by); g.stroke();
  g.fillStyle = NAVY; g.font = `italic 700 26px ${SERIF}`; g.fillText(SIGNER, 275, by - 12);
  g.fillStyle = MUTED; g.font = `600 13px ${SANS}`; g.fillText(L.signLabel, 275, by + 22);
  g.fillStyle = INK; g.font = `600 20px ${SERIF}`; g.fillText(d.date, 825, by - 12);
  g.fillStyle = MUTED; g.font = `600 13px ${SANS}`; g.fillText(L.dateLabel, 825, by + 22);
  // seal
  const sx = 550, sy = by - 16; const SR = 52;
  const sg = g.createRadialGradient(sx - 12, sy - 12, 5, sx, sy, SR); sg.addColorStop(0, '#FBE7A1'); sg.addColorStop(0.6, GOLD_SOFT); sg.addColorStop(1, GOLD);
  g.fillStyle = sg; g.beginPath();
  for (let i = 0; i < 48; i++) { const a = (i * Math.PI) / 24; const r = i % 2 ? SR - 4 : SR; g.lineTo(sx + r * Math.cos(a), sy + r * Math.sin(a)); }
  g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 1.5; g.beginPath(); g.arc(sx, sy, SR - 13, 0, Math.PI * 2); g.stroke();
  if (logo) { const r = SR - 20; g.save(); g.beginPath(); g.arc(sx, sy, r, 0, Math.PI * 2); g.clip(); g.fillStyle = '#fff'; g.fill(); g.drawImage(logo, sx - r + 1, sy - r + 1, 2 * r - 2, (2 * r - 2) * (logo.height / logo.width)); g.restore(); }
  else star(g, sx, sy, 28, '#fff');

  // fine print + footer
  g.fillStyle = '#475569'; g.font = `13.5px ${SANS}`;
  const fineLines = wrap(g, L.fine(team), 960);
  fineLines.forEach((ln, i) => g.fillText(ln, 550, 756 + i * 16));
  if (d.ref) { g.fillStyle = MUTED; g.font = `600 12px ${SANS}`; g.textAlign = 'right'; g.fillText(`${L.refLabel} ${d.ref}`, 1040, 74); g.textAlign = 'center'; }
  g.fillStyle = NAVY; g.font = `600 13px ${SANS}`; g.fillText(`${L.foot}  ·  ${L.tagline}`, 550, 796);
  g.restore();
}

/** The certificate's words as plain lines, for the PDF text layer (screen readers, search, copy). */
export function certText(d: CertData): { title: string; lines: string[] } {
  const L = T[d.lang]; const team = d.mode === 'team';
  const proj = d.several ? d.project : `“${d.project}”`;
  const hrs = L.hoursWord(d.hours);
  const names = team ? (d.names || []).map(n => n.trim()).filter(Boolean).slice(0, 24) : [];
  const title = team ? L.titleTeam : L.titleMe;
  return {
    title: `${title}: ${d.name.trim()}`,
    lines: [
      "Aaria's Blue Elephant", title, L.presented, d.name.trim(), ...(d.team?.trim() ? [d.team.trim()] : []),
      team ? L.bodyTeam(Math.max(1, d.people || 1), hrs, proj) : L.bodyMe(hrs, proj),
      ...(names.length ? [`${L.volunteers}: ${names.join(', ')}`] : []),
      `${L.dateLabel}: ${d.date}`, `${SIGNER}, ${L.signLabel}`, ...(d.ref ? [`${L.refLabel} ${d.ref}`] : []), L.fine(team), `${L.foot} · ${L.tagline}`,
    ],
  };
}

/** Encode text for a PDF literal string in WinAnsiEncoding (Latin-1 plus curly quotes and dashes). */
function winAnsi(str: string): Uint8Array {
  const special: Record<string, number> = { '“': 0x93, '”': 0x94, '‘': 0x91, '’': 0x92, '–': 0x96, '—': 0x97, '…': 0x85, '•': 0x95 };
  const out: number[] = [];
  for (const ch of str) {
    let c = special[ch] ?? ch.codePointAt(0) ?? 63;
    if (c > 255) c = 63;
    if (c === 0x28 || c === 0x29 || c === 0x5c) out.push(0x5c);
    out.push(c);
  }
  return new Uint8Array(out);
}

/** UTF-16BE hex string for PDF metadata. */
function pdfHex16(str: string) {
  let h = 'FEFF';
  for (let i = 0; i < str.length; i++) h += str.charCodeAt(i).toString(16).padStart(4, '0').toUpperCase();
  return `<${h}>`;
}

/** Wrap a JPEG data URL into a one-page Letter-landscape PDF. */
export function jpegToPdf(jpegDataUrl: string, pxW: number, pxH: number, text?: { title: string; lines: string[]; lang: CertLang }): Blob {
  const b64 = jpegDataUrl.split(',')[1];
  const bin = atob(b64); const img = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) img[i] = bin.charCodeAt(i);
  const enc = new TextEncoder();
  const parts: Uint8Array[] = []; const offsets: number[] = []; let len = 0;
  const push = (p: Uint8Array | string) => { const u = typeof p === 'string' ? enc.encode(p) : p; parts.push(u); len += u.length; };
  const obj = (n: number, body: string) => { offsets[n] = len; push(`${n} 0 obj\n${body}\nendobj\n`); };
  const PW = 792, PH = 612;
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1, `<< /Type /Catalog /Pages 2 0 R /Lang (${text?.lang === 'es' ? 'es-US' : 'en-US'}) >>`);
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 4 0 R >> /Font << /F1 6 0 R >> >> /Contents 5 0 R >>`);
  offsets[4] = len;
  push(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pxW} /Height ${pxH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>\nstream\n`);
  push(img); push('\nendstream\nendobj\n');
  // the picture, then the same words as invisible text (render mode 3) so the PDF can be read aloud, searched and copied
  // Wrap to the page width and keep every row on the page: assume 1.02 em per character
  // (a true upper bound for Helvetica: its widest glyph, @, is 1.015 em), split any word that is still too long, and shrink the size and
  // leading until all rows fit between y=560 and the bottom margin. Nothing is dropped.
  // Each row carries /ActualText in UTF-16 so names outside WinAnsi (王伟, Łukasz) read and copy correctly.
  const wrapAll = (maxc: number) => {
    const out: string[] = [];
    for (const ln of text?.lines || []) {
      let cur = '';
      for (let w of ln.split(' ')) {
        while (w.length > maxc) { if (cur) { out.push(cur); cur = ''; } out.push(w.slice(0, maxc)); w = w.slice(maxc); }
        if ((cur ? cur.length + 1 : 0) + w.length > maxc && cur) { out.push(cur); cur = w; } else cur = cur ? `${cur} ${w}` : w;
      }
      if (cur) out.push(cur);
    }
    return out;
  };
  let fs = 9, rows = wrapAll(Math.floor(672 / (fs * 1.02)));
  while (rows.length * fs * 1.25 > 520 && fs > 2) { fs -= 0.5; rows = wrapAll(Math.floor(672 / (fs * 1.02))); }
  const lead = +(fs * 1.25).toFixed(2);
  const cs: Uint8Array[] = [enc.encode(`q ${PW} 0 0 ${PH} 0 0 cm /Im0 Do Q\nBT 3 Tr /F1 ${fs} Tf ${lead} TL 60 560 Td\n`)];
  for (const r of rows) {
    cs.push(enc.encode(`/Span << /ActualText ${pdfHex16(r)} >> BDC (`)); cs.push(winAnsi(r)); cs.push(enc.encode(') Tj EMC T*\n'));
  }
  cs.push(enc.encode('ET'));
  const csLen = cs.reduce((n, u) => n + u.length, 0);
  offsets[5] = len;
  push(`5 0 obj\n<< /Length ${csLen} >>\nstream\n`); cs.forEach(u => push(u)); push('\nendstream\nendobj\n');
  obj(6, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  obj(7, `<< /Title ${pdfHex16(text?.title || "Aaria's Blue Elephant certificate")} /Author ${pdfHex16("Aaria's Blue Elephant")} /Subject ${pdfHex16((text?.lines || []).join(' '))} >>`);
  const xref = len;
  let x = 'xref\n0 8\n0000000000 65535 f \n';
  for (let n = 1; n <= 7; n++) x += `${String(offsets[n]).padStart(10, '0')} 00000 n \n`;
  push(x + `trailer\n<< /Size 8 /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts as BlobPart[], { type: 'application/pdf' });
}
