import React, { useEffect, useState } from 'react';
import { buildMissingReport } from '../utils/missing-report';
import type { ReportSticker } from '../utils/missing-report';
import { buildMissingReportDocument, openMissingReport } from '../utils/missing-report-html';

export const PRINT_MISSING_EVENT = 'print-missing:open';

interface Props {
  open: boolean;
  onClose: () => void;
  stickers: ReportSticker[];
  owned: Record<number, boolean>;
  albumVersion: string | null;
  sectionFilter: string;
  sectionLabel: string;
}

export default function PrintMissingDialog({ open, onClose, stickers, owned, albumVersion, sectionFilter, sectionLabel }: Props) {
  const [showNames, setShowNames] = useState(true);
  const [showCheckboxes, setShowCheckboxes] = useState(true);
  const [currentOnly, setCurrentOnly] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handlePrint = () => {
    const only = currentOnly && sectionFilter !== 'all' ? sectionFilter : undefined;
    const report = buildMissingReport(stickers, owned, albumVersion, only);
    onClose();
    openMissingReport(buildMissingReportDocument(report, { showNames, showCheckboxes, albumVersion }));
  };

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Print missing stickers">
      <div className="modal__backdrop" onClick={onClose} />
      <div className="modal__card" style={{ width: 'min(420px, 100%)' }}>
        <header className="modal__head">
          <div className="modal__head-left">
            <span className="modal__id">Print missing stickers</span>
          </div>
          <button className="modal__close" onClick={onClose} aria-label="Close">×</button>
        </header>
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label><input type="checkbox" checked={showNames} onChange={e => setShowNames(e.target.checked)} /> Show player names</label>
          <label><input type="checkbox" checked={showCheckboxes} onChange={e => setShowCheckboxes(e.target.checked)} /> Tick boxes</label>
          {sectionFilter !== 'all' && (
            <label><input type="checkbox" checked={currentOnly} onChange={e => setCurrentOnly(e.target.checked)} /> Only {sectionLabel}</label>
          )}
          <div className="modal__actions">
            <button className="btn btn--primary" onClick={handlePrint}>Print</button>
            <button className="btn btn--ghost" onClick={onClose}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
}
