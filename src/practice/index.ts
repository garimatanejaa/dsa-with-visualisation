import { COMPANY } from './company';
import { CP31 } from './cp31';
import { CSES } from './cses';
import { STRIVER } from './striver';
import type { PracticeItem } from './types';

export { SOURCES } from './types';
export type { PracticeItem, SourceId } from './types';

/** Merge lists; a problem that appears in several sheets keeps one entry with all its sources. */
function merge(...lists: PracticeItem[][]): PracticeItem[] {
  const byUrl = new Map<string, PracticeItem>();
  for (const list of lists)
    for (const it of list) {
      const key = it.url.replace(/\/+$/, '').toLowerCase();
      const prev = byUrl.get(key);
      if (!prev)
        byUrl.set(key, { ...it, tags: [...it.tags], sources: [...it.sources], groupBy: { [it.sources[0]]: it.group, ...it.groupBy } });
      else {
        prev.sources = [...new Set([...prev.sources, ...it.sources])];
        prev.groupBy = { ...prev.groupBy, ...it.groupBy };
        for (const s of it.sources) prev.groupBy[s] ??= it.group;
        prev.tags = [...new Set([...prev.tags, ...it.tags])];
        prev.summary ??= it.summary;
        prev.diff ??= it.diff;
        prev.topic ??= it.topic;
        prev.solved ??= it.solved;
        if (it.companies) prev.companies = [...(prev.companies ?? []), ...it.companies];
      }
    }
  return [...byUrl.values()];
}

export const PRACTICE: PracticeItem[] = merge(STRIVER, CSES, CP31, COMPANY);
/** The section an item sits in for one source (or its first source). */
export const groupOf = (it: PracticeItem, s?: string) => (s && it.groupBy?.[s as keyof typeof it.groupBy]) || it.group;
export const practiceKey = (it: PracticeItem) => `p/${it.id}`;
