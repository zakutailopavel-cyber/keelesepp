// A small PDF writer for the certificate reports (A4, Helvetica, WinAnsi text, lines and filled boxes). The school's
// other PDFs (invoices) are made by pdfkit in Cloud Functions; this report is made in the admin's browser so that no
// function deploy is needed and the certificate data never leaves Firestore/Storage for it. Estonian letters
// (õ ä ö ü š ž) are in WinAnsi; anything else becomes „?”.

const WIN_ANSI = { '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, 'Š': 0x8a, 'š': 0x9a, 'Ž': 0x8e, 'ž': 0x9e };
const REPLACE = { '→': '->', '✓': 'v' };

export function winAnsi(text) {
  let out = '';
  for (const char of String(text ?? '')) {
    const swap = REPLACE[char];
    if (swap !== undefined) { out += winAnsi(swap); continue; }
    const code = char.codePointAt(0);
    if (WIN_ANSI[char]) out += String.fromCharCode(WIN_ANSI[char]);
    else if (code < 0x80 || (code >= 0xa0 && code <= 0xff)) out += char;
    else out += '?';
  }
  return out;
}
const escape = (text) => winAnsi(text).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)').replace(/[\r\n]+/g, ' ');
const num = (value) => (Math.round(value * 100) / 100).toString();
const rgb = (hex) => {
  const value = hex.replace('#', '');
  return [0, 2, 4].map((at) => num(parseInt(value.slice(at, at + 2), 16) / 255)).join(' ');
};

export const PAGE = { width: 595.28, height: 841.89 };

// an approximate width (Helvetica averages ~0.52 em; bold a little wider) — enough to cut a cell's text
export const textWidth = (text, size, bold = false) => String(text ?? '').length * size * (bold ? 0.56 : 0.52);
export function fit(text, width, size, bold = false) {
  const value = String(text ?? '');
  if (textWidth(value, size, bold) <= width) return value;
  const chars = Math.max(1, Math.floor(width / (size * (bold ? 0.56 : 0.52))) - 1);
  return `${value.slice(0, chars)}…`;
}

export function createPdf({ title = '' } = {}) {
  const pages = [];
  let current = null;
  const api = {
    addPage() { current = []; pages.push(current); return api; },
    text(x, y, value, { size = 10, bold = false, color = '#111111' } = {}) {
      current.push(`BT /${bold ? 'F2' : 'F1'} ${num(size)} Tf ${rgb(color)} rg ${num(x)} ${num(PAGE.height - y)} Td (${escape(value)}) Tj ET`);
      return api;
    },
    line(x1, y1, x2, y2, { color = '#cccccc', width = 0.6 } = {}) {
      current.push(`${rgb(color)} RG ${num(width)} w ${num(x1)} ${num(PAGE.height - y1)} m ${num(x2)} ${num(PAGE.height - y2)} l S`);
      return api;
    },
    rect(x, y, w, h, { fill = '#eeeeee' } = {}) {
      current.push(`${rgb(fill)} rg ${num(x)} ${num(PAGE.height - y - h)} ${num(w)} ${num(h)} re f`);
      return api;
    },
    get pageCount() { return pages.length; },
    // → Uint8Array of the whole file
    bytes() {
      const objects = [];
      const add = (body) => { objects.push(body); return objects.length; };
      const catalog = add('');
      const pagesId = add('');
      const fontRegular = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
      const fontBold = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
      const info = add(`<< /Title (${escape(title)}) /Producer (KeeleSepp CRM) >>`);
      const kids = pages.map((ops) => {
        const content = ops.join('\n');
        const stream = add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
        return add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${num(PAGE.width)} ${num(PAGE.height)}] /Resources << /Font << /F1 ${fontRegular} 0 R /F2 ${fontBold} 0 R >> >> /Contents ${stream} 0 R >>`);
      });
      objects[catalog - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
      objects[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map((id) => `${id} 0 R`).join(' ')}] /Count ${kids.length} >>`;
      let out = '%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n';
      const offsets = objects.map((body, index) => { const at = out.length; out += `${index + 1} 0 obj\n${body}\nendobj\n`; return at; });
      const xref = out.length;
      out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((at) => `${String(at).padStart(10, '0')} 00000 n \n`).join('')}`;
      out += `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
      const bytes = new Uint8Array(out.length);
      for (let index = 0; index < out.length; index += 1) bytes[index] = out.charCodeAt(index) & 0xff;
      return bytes;
    },
  };
  return api;
}
