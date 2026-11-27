import React, { useState } from 'react';
import { buildMissingReport } from '../utils/missing-report';
import type { ReportSticker } from '../utils/missing-report';
import { buildMissingReportHtml, printMissingReport } from '../utils/missing-report-html';

interface Props {
  stickers: ReportSticker[];
  owned: Record<number, boolean>;
  albumVersion: string | null;
  sectionFilter: string;
  sectionLabel: string;
  disabled?: boolean;
}

export default function PrintMissingButton({ stickers, owned, albumVersion, sectionFilter, sectionLabel, disabled }: Props) {
  const [open, setOpen] = useState(false);
  const [showNames, setShowNames] = useState(true);
  const [showCheckboxes, setShowCheckboxes] = useState(true);
  const [currentOnly, setCurrentOnly] = useState(false);

  const handlePrint = () => {
    const only = currentOnly && sectionFilter !== 'all' ? sectionFilter : undefined;
    const report = buildMissingReport(stickers, owned, albumVersion, only);
    printMissingReport(buildMissingReportHtml(report, { showNames, showCheckboxes, albumVersion }));
    setOpen(false);
  };

  return (
    <div style={{ position: 'relative' }}>
      <button className="btn btn--ghost" onClick={() => setOpen(o => !o)} disabled={disabled} aria-expanded={open}>
        Print missing
      </button>
      {open && (
        <div
          className="card"
          style={{
            position: 'absolute', right: 0, top: '100%', marginTop: 6, zIndex: 20, minWidth: 230,
            padding: 12, display: 'flex', flexDirection: 'column', gap: 8,
            background: 'var(--surface, #fff)', border: '1px solid rgba(128,128,128,.4)', borderRadius: 8,
          }}
        >
          <label><input type="checkbox" checked={showNames} onChange={e => setShowNames(e.target.checked)} /> Show player names</label>
          <label><input type="checkbox" checked={showCheckboxes} onChange={e => setShowCheckboxes(e.target.checked)} /> Tick boxes</label>
          {sectionFilter !== 'all' && (
            <label><input type="checkbox" checked={currentOnly} onChange={e => setCurrentOnly(e.target.checked)} /> Only {sectionLabel}</label>
          )}
          <button className="btn" onClick={handlePrint}>Print</button>
        </div>
      )}
    </div>
  );
}
