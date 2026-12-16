import { useEffect, useRef, useState, type ReactNode } from 'react';

const KW = new Set(
  (
    'abstract assert boolean break byte case catch char class continue default do double else enum extends final ' +
    'finally float for if implements import instanceof int interface long new null package private protected public ' +
    'return short static super switch this throw throws try void while var true false record'
  ).split(' '),
);

const KW_PY = new Set(
  (
    'def return if elif else for while in not and or is None True False import from as class with lambda yield ' +
    'pass break continue try except finally raise global nonlocal assert del'
  ).split(' '),
);

const TOKEN_PY = /(#.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?(?:e-?\d+)?\b)|(\b[A-Za-z_]\w*\b)|(\s+)|([^\s\w])/g;

const TOKEN =
  /(\/\/.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?[LlFfDd]?\b)|(\b[A-Za-z_]\w*\b)|(\s+)|([^\s\w])/g;

function highlightLine(line: string, py = false): ReactNode[] {
  const out: ReactNode[] = [];
  let m: RegExpExecArray | null;
  let k = 0;
  const re = py ? TOKEN_PY : TOKEN;
  const kw = py ? KW_PY : KW;
  re.lastIndex = 0;
  while ((m = re.exec(line))) {
    const [t, com, str, num, id] = m;
    if (com) out.push(<span key={k++} className="tk-com">{t}</span>);
    else if (str) out.push(<span key={k++} className="tk-str">{t}</span>);
    else if (num) out.push(<span key={k++} className="tk-num">{t}</span>);
    else if (id) {
      if (kw.has(t)) out.push(<span key={k++} className="tk-kw">{t}</span>);
      else if (/^[A-Z]/.test(t)) out.push(<span key={k++} className="tk-ty">{t}</span>);
      else if (line[re.lastIndex] === '(') out.push(<span key={k++} className="tk-fn">{t}</span>);
      else out.push(t);
    } else out.push(t);
  }
  return out;
}

export function CodeBlock({
  code,
  active,
  title,
  compact,
  lang = 'Java',
}: {
  code: string;
  active?: number;
  title?: string;
  compact?: boolean;
  lang?: 'Java' | 'Python';
}) {
  const lines = code.split('\n');
  const box = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  // Keep the active line visible inside the code box without scrolling the page.
  useEffect(() => {
    const el = box.current;
    if (!el || !active) return;
    const row = el.querySelector<HTMLElement>(`[data-line="${active}"]`);
    if (!row) return;
    const top = row.offsetTop;
    const bottom = top + row.offsetHeight;
    if (top < el.scrollTop + 8 || bottom > el.scrollTop + el.clientHeight - 8) {
      el.scrollTo({ top: Math.max(0, top - el.clientHeight / 3), behavior: 'smooth' });
    }
  }, [active]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <div className={`code ${compact ? 'code-compact' : ''}`}>
      <div className="code-bar">
        <span className="code-title">{title ?? lang}</span>
        <button className="ghost-btn" onClick={copy} aria-label="Copy code">
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div className="code-body" ref={box}>
        <pre>
          {lines.map((ln, i) => (
            <div key={i} data-line={i + 1} className={`code-line ${active === i + 1 ? 'is-active' : ''}`}>
              <span className="ln">{i + 1}</span>
              <span className="lc">{highlightLine(ln, lang === 'Python')}</span>
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}
