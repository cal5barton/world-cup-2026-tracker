import type { MissingReport } from './missing-report';

export interface MissingReportOptions {
  showNames: boolean;
  showCheckboxes: boolean;
  albumVersion: string | null;
}

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const STYLES = `
  @page { margin: 14mm; }
  * { box-sizing: border-box; }
  /* Side padding keeps a margin even if the print dialog is set to "None" */
  body { font: 11pt/1.35 Arial, Helvetica, sans-serif; color: #000; background: #fff; margin: 0; padding: 0 8mm; }
  h1 { font-size: 18pt; margin: 0 0 2px; letter-spacing: .5px; }
  .meta { color: #444; font-size: 10pt; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 2px solid #000; }
  .cols { column-count: 2; column-gap: 8mm; }
  .team { break-inside: avoid; margin: 0 0 12px; }
  .team h2 { font-size: 11.5pt; margin: 0 0 3px; padding-bottom: 2px; border-bottom: 1px solid #000; display: flex; justify-content: space-between; gap: 8px; }
  .team h2 span { font-weight: normal; font-size: 9.5pt; color: #444; white-space: nowrap; }
  ul { list-style: none; margin: 0; padding: 0; }
  li { display: flex; gap: 6px; padding: 1px 0; font-size: 10pt; }
  .box { width: 9px; height: 9px; border: 1px solid #000; margin-top: 3px; flex: none; }
  .code { font-weight: bold; min-width: 46px; }
  .codes { font-size: 10pt; margin: 0; }
  .empty { font-size: 14pt; margin-top: 30px; text-align: center; }
`;

export function buildMissingReportHtml(report: MissingReport, opts: MissingReportOptions): string {
  const date = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  const pct = report.total > 0 ? Math.round(((report.total - report.totalMissing) / report.total) * 100) : 0;
  const version = opts.albumVersion ? `Album ${esc(opts.albumVersion)} · ` : '';

  const body = report.sections.length === 0
    ? '<p class="empty">Nothing missing 🎉</p>'
    : `<div class="cols">${report.sections.map(section => {
        const items = opts.showNames
          ? `<ul>${section.missing.map(m => `<li>${opts.showCheckboxes ? '<span class="box"></span>' : ''}<span class="code">${esc(m.displayCode)}</span><span>${esc(m.name)}</span></li>`).join('')}</ul>`
          : `<p class="codes">${section.missing.map(m => `${opts.showCheckboxes ? '☐ ' : ''}${esc(m.displayCode)}`).join(opts.showCheckboxes ? ' &nbsp; ' : ', ')}</p>`;
        return `<div class="team"><h2>${esc(section.label)}<span>${section.missing.length} missing of ${section.total}</span></h2>${items}</div>`;
      }).join('')}</div>`;

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Missing Stickers</title><style>${STYLES}</style></head><body>
<h1>WORLD CUP 2026 · MISSING STICKERS</h1>
<div class="meta">${version}${esc(date)} · ${report.totalMissing} missing of ${report.total} (${pct}% complete)</div>
${body}
</body></html>`;
}

export function printMissingReport(html: string): void {
  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument;
  const win = iframe.contentWindow;
  if (!doc || !win) {
    iframe.remove();
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();
  win.addEventListener('afterprint', () => iframe.remove());
  win.focus();
  win.print();
}
