/**
 * Snippets for visualisers carry `//#name` (Java) or `#@name` (Python) markers at line ends.
 * marked() strips the markers and returns a name -> 1-based line map,
 * so frame generators can point at lines by name.
 */
export function marked(src: string) {
  const lines = src.replace(/^\n/, '').replace(/\s+$/, '').split('\n');
  const L: Record<string, number> = {};
  const out = lines.map((ln, i) => {
    const m = ln.match(/\s*(?:\/\/#|#@)(\w+)\s*$/);
    if (m && m.index !== undefined) {
      L[m[1]] = i + 1;
      return ln.slice(0, m.index).replace(/\s+$/, '');
    }
    return ln;
  });
  return { code: out.join('\n'), L };
}

export function parseNums(input: string, min = 1, max = 16): number[] | string {
  const parts = input
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length < min) return `Enter at least ${min} number${min > 1 ? 's' : ''}.`;
  if (parts.length > max) return `Keep it to ${max} numbers so the animation stays readable.`;
  const nums = parts.map(Number);
  if (nums.some((n) => !Number.isFinite(n) || !Number.isInteger(n))) return 'Use whole numbers separated by commas.';
  if (nums.some((n) => Math.abs(n) > 999)) return 'Keep numbers between -999 and 999.';
  return nums;
}

export function randInts(n: number, lo: number, hi: number): number[] {
  return Array.from({ length: n }, () => lo + Math.floor(Math.random() * (hi - lo + 1)));
}
