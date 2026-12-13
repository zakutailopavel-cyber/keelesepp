import { call } from './learnerEmails.js';

// „Saada vanemale” (owner 2026-12-09): staffOperationsApi /parent-report/* (functions/parent-report-mail.js), admins
// only. `recipients` = the card's parent addresses with their opt-out; `send` mails the admin's text + the speech chart
// (PNG) to the ticked addresses and logs it in parentReports (channel „email”) and parentSpeech (the cabinet).
// { duplicate: true, sentAt } = this month already went to that address: ask the admin, then send with `again: true`.
export const parentReportMailService = {
  recipients: (studentId) => call('/parent-report/recipients', { studentId }).then((data) => (Array.isArray(data?.recipients) ? data.recipients : [])),
  send: (input) => call('/parent-report/send', input),
};

/** the chart SVG (parentSpeechReport.speechChartSvg) as a PNG at 2× — the e-mail cannot show SVG; '' when it fails */
export async function svgToPngBase64(svg, scale = 2) {
  if (!svg || typeof globalThis.Image !== 'function' || !globalThis.document) return '';
  const width = Number(/width="(\d+)"/.exec(svg)?.[1] || 340);
  const height = Number(/height="(\d+)"/.exec(svg)?.[1] || 400);
  const image = new globalThis.Image();
  const loaded = new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; });
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  try { await loaded; } catch { return ''; }
  const canvas = globalThis.document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const context = canvas.getContext?.('2d');
  if (!context) return '';
  context.scale(scale, scale);
  context.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL('image/png').replace(/^data:image\/png;base64,/, '');
}
