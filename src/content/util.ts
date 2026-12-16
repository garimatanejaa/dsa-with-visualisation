/** Tag for Java snippets: keeps backslashes literal and trims the outer blank lines. */
export const java = (s: TemplateStringsArray, ...v: unknown[]) =>
  String.raw(s, ...v)
    .replace(/^\n/, '')
    .replace(/\s+$/, '');
