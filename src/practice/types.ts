export type SourceId = 'striver' | 'cp31' | 'cses' | 'company';

export interface CompanyTag {
  name: string;
  /** true when the tag came from a public company-wise list we could read */
  confirmed: boolean;
}

export interface PracticeItem {
  /** stable id used for progress, e.g. "cses-1068", "cf-1903A", "lc-two-sum" */
  id: string;
  title: string;
  url: string;
  platform: 'CSES' | 'Codeforces' | 'LeetCode' | 'GFG' | 'Other';
  sources: SourceId[];
  /** section inside the sheet, e.g. "Sorting and Searching" or "Rating 800" */
  group: string;
  /** section per source, for items that sit in several sheets */
  groupBy?: Partial<Record<SourceId, string>>;
  diff?: 'Easy' | 'Medium' | 'Hard';
  rating?: number;
  /** slug of a DryRun topic page when one fits */
  topic?: string;
  tags: string[];
  /** our own one-line summary; never the original statement */
  summary?: string;
  companies?: CompanyTag[];
  /** anchor on a DryRun topic page that has full brute → optimal solutions */
  solved?: string;
}

export const SOURCES: Record<SourceId, { label: string; short: string; about: string; home: string }> = {
  striver: {
    label: "Striver's A2Z DSA",
    short: 'Striver A2Z',
    about: 'Step-by-step DSA roadmap from takeUforward.',
    home: 'https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet',
  },
  cp31: {
    label: 'TLE Eliminators CP-31',
    short: 'TLE CP-31',
    about: '31 Codeforces problems at each rating from 800 to 1900.',
    home: 'https://www.tleeliminators.com/cp31',
  },
  cses: {
    label: 'CSES Problem Set',
    short: 'CSES',
    about: 'The classic competitive programming problem set from the University of Helsinki.',
    home: 'https://cses.fi/problemset/',
  },
  company: {
    label: 'Most asked by companies',
    short: 'Company-wise',
    about: 'LeetCode problems that appear most often in company-wise interview lists.',
    home: 'https://leetcode.com/problemset/',
  },
};
