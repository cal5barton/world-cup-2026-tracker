import type { MissingReport } from './missing-report';

export interface MissingReportOptions {
  showNames: boolean;
  showCheckboxes: boolean;
  albumVersion: string | null;
}

export interface MissingReportDocument {
  css: string;
  body: string;
}

export const MISSING_REPORT_STORAGE_KEY = 'missing-report';
export const MISSING_REPORT_PATH = '/missing-report';

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const CSS = `
  @page { margin: 14mm; }
  .report { font: 11pt/1.35 Arial, Helvetica, sans-serif; color: #000; background: #fff; padding: 0 8mm; }
  .report * { box-sizing: border-box; }
  .report h1 { font-size: 18pt; margin: 0 0 2px; letter-spacing: .5px; }
  .report .meta { color: #444; font-size: 10pt; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 2px solid #000; }
  .report .cols { column-count: 2; column-gap: 8mm; }
  .report .team { break-inside: avoid; margin: 0 0 12px; }
  .report .team h2 { font-size: 11.5pt; margin: 0 0 3px; padding-bottom: 2px; border-bottom: 1px solid #000; display: flex; justify-content: space-between; gap: 8px; }
  .report .team h2 span { font-weight: normal; font-size: 9.5pt; color: #444; white-space: nowrap; }
  .report ul { list-style: none; margin: 0; padding: 0; }
  .report li { display: flex; gap: 6px; padding: 1px 0; font-size: 10pt; }
  .report .box { width: 9px; height: 9px; border: 1px solid #000; margin-top: 3px; flex: none; }
  .report .code { font-weight: bold; min-width: 46px; }
  .report .codes { font-size: 10pt; margin: 0; }
  .report .empty { font-size: 14pt; margin-top: 30px; text-align: center; }
  @media screen and (max-width: 640px) {
    .report { padding: 0 12px; }
    .report .cols { column-count: 1; }
    .report li, .report .codes { font-size: 12pt; padding: 3px 0; }
    .report .box { width: 12px; height: 12px; margin-top: 4px; }
  }
`;

export function buildMissingReportDocument(report: MissingReport, opts: MissingReportOptions): MissingReportDocument {
  const date = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  const pct = report.total > 0 ? Math.round(((report.total - report.totalMissing) / report.total) * 100) : 0;
  const version = opts.albumVersion ? `Album ${esc(opts.albumVersion)} · ` : '';

  const list = report.sections.length === 0
    ? '<p class="empty">Nothing missing 🎉</p>'
    : `<div class="cols">${report.sections.map(section => {
        const items = opts.showNames
          ? `<ul>${section.missing.map(m => `<li>${opts.showCheckboxes ? '<span class="box"></span>' : ''}<span class="code">${esc(m.displayCode)}</span><span>${esc(m.name)}</span></li>`).join('')}</ul>`
          : `<p class="codes">${section.missing.map(m => `${opts.showCheckboxes ? '☐ ' : ''}${esc(m.displayCode)}`).join(opts.showCheckboxes ? ' &nbsp; ' : ', ')}</p>`;
        return `<div class="team"><h2>${esc(section.label)}<span>${section.missing.length} missing of ${section.total}</span></h2>${items}</div>`;
      }).join('')}</div>`;

  const body = `<h1>WORLD CUP 2026 · MISSING STICKERS</h1>
<div class="meta">${version}${esc(date)} · ${report.totalMissing} missing of ${report.total} (${pct}% complete)</div>
${list}`;

  return { css: CSS, body };
}

// Hands the report to the /missing-report page, which is a real visible page
// so printing works on iOS Safari (hidden iframes don't print there).
export function openMissingReport(doc: MissingReportDocument): void {
  sessionStorage.setItem(MISSING_REPORT_STORAGE_KEY, JSON.stringify(doc));
  window.location.href = MISSING_REPORT_PATH;
}
