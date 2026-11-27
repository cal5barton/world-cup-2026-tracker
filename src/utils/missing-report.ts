import {
  SECTION_ORDER,
  SECTION_LABELS,
  getStickerSectionKey,
} from '../data/album-structure';

export interface ReportSticker {
  id: number;
  number: number;
  name: string;
  countryCode: string;
  ccVersion?: string;
  displayCode: string;
}

export interface MissingSection {
  key: string;
  label: string;
  total: number;
  missing: { displayCode: string; name: string }[];
}

export interface MissingReport {
  sections: MissingSection[];
  totalMissing: number;
  total: number;
}

export function buildMissingReport(
  stickers: ReportSticker[],
  owned: Record<number, boolean>,
  albumVersion: string | null,
  onlySection?: string,
): MissingReport {
  const byKey = new Map<string, MissingSection>();
  let total = 0;
  let totalMissing = 0;

  for (const s of stickers) {
    if (s.ccVersion && s.ccVersion !== albumVersion) continue;
    const key = getStickerSectionKey(s.countryCode, s.number);
    total++;
    let section = byKey.get(key);
    if (!section) {
      section = { key, label: SECTION_LABELS[key] || key, total: 0, missing: [] };
      byKey.set(key, section);
    }
    section.total++;
    if (!owned[s.id]) {
      section.missing.push({ displayCode: s.displayCode, name: s.name });
      totalMissing++;
    }
  }

  const sections = SECTION_ORDER
    .map(key => byKey.get(key))
    .filter((s): s is MissingSection => !!s && s.missing.length > 0)
    .filter(s => !onlySection || s.key === onlySection);

  return { sections, totalMissing, total };
}
