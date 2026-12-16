import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { TOPICS, problemKey } from '../content';
import { AI_TOPICS, qaKey } from '../ai';
import { useDone } from '../lib/progress';
import { useTheme } from '../lib/theme';

export function Layout() {
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const loc = useLocation();
  const done = useDone();
  const inAi = loc.pathname.startsWith('/ai');

  useEffect(() => {
    setOpen(false);
    if (!loc.hash) window.scrollTo(0, 0);
  }, [loc.pathname, loc.hash]);

  useEffect(() => {
    if (!loc.hash) return;
    // Lazy pages render a moment later, so keep looking for the anchor briefly.
    const id = decodeURIComponent(loc.hash.slice(1));
    let tries = 0;
    let timer = 0;
    const find = () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (++tries < 20) timer = window.setTimeout(find, 100);
    };
    timer = window.setTimeout(find, 60);
    return () => window.clearTimeout(timer);
  }, [loc.pathname, loc.hash]);

  useEffect(() => {
    document.body.classList.toggle('no-scroll', open);
  }, [open]);

  return (
    <div className="shell">
      <header className="top">
        <div className="top-in">
          <button className="icon-btn menu-btn" onClick={() => setOpen((o) => !o)} aria-label="Topics menu" aria-expanded={open}>
            <svg viewBox="0 0 24 24">{open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>
          </button>
          <Link to="/" className="brand">
            <span className="brand-mark">{'{ }'}</span>
            <span>
              DryRun <span className="brand-sub">DSA in Java</span>
            </span>
          </Link>
          <nav className="top-nav">
            <NavLink to="/" end>
              Topics
            </NavLink>
            <NavLink to="/practice">Practice</NavLink>
            <NavLink to="/ai">AI &amp; RL</NavLink>
            <NavLink to="/cheatsheet">Cheat sheet</NavLink>
          </nav>
          <button className="icon-btn" onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
            <svg viewBox="0 0 24 24">
              {theme === 'dark' ? (
                <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" />
              ) : (
                <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
              )}
            </svg>
          </button>
        </div>
      </header>

      <div className="body">
        <aside className={`side ${open ? 'open' : ''}`} aria-label="Topics">
          <div className="side-in">
            {inAi ? (
              <>
            <div className="side-group">AI and RL</div>
            <NavLink to="/ai" end className="side-link">
              <span className="side-num">◆</span>
              <span className="side-title">Overview and paths</span>
            </NavLink>
            <NavLink to="/ai/questions" className="side-link">
              <span className="side-num">?</span>
              <span className="side-title">Question bank</span>
            </NavLink>
            {AI_TOPICS.map((t) => {
              const d = t.qa.filter((_, i) => done.has(qaKey(t.slug, i))).length;
              return (
                <NavLink key={t.slug} to={`/ai/${t.slug}`} className="side-link" style={{ ['--h' as string]: t.hue }}>
                  <span className="side-num">{t.mono}</span>
                  <span className="side-title">{t.title}</span>
                  <span className={`side-count ${d === t.qa.length ? 'full' : ''}`}>
                    {d}/{t.qa.length}
                  </span>
                </NavLink>
              );
            })}
            <div className="side-group">DSA</div>
            <NavLink to="/" className="side-link">
              <span className="side-num">{'{}'}</span>
              <span className="side-title">DSA roadmap</span>
            </NavLink>
              </>
            ) : (
              <>
            <div className="side-group">Roadmap</div>
            {TOPICS.map((t, idx) => {
              const d = t.problems.filter((p) => done.has(problemKey(t, p.id))).length;
              return (
                <NavLink key={t.slug} to={`/t/${t.slug}`} className="side-link" style={{ ['--h' as string]: t.hue }}>
                  <span className="side-num">{String(idx + 1).padStart(2, '0')}</span>
                  <span className="side-title">{t.title}</span>
                  <span className={`side-count ${d === t.problems.length ? 'full' : ''}`}>
                    {d}/{t.problems.length}
                  </span>
                </NavLink>
              );
            })}
            <div className="side-group">AI and RL</div>
            <NavLink to="/ai" className="side-link">
              <span className="side-num">AI</span>
              <span className="side-title">AI and RL interview prep</span>
            </NavLink>
              </>
            )}
            <div className="side-group">Practice</div>
            <NavLink to="/practice" className="side-link">
              <span className="side-num">▦</span>
              <span className="side-title">All sheets</span>
            </NavLink>
            <div className="side-group">Reference</div>
            <NavLink to="/cheatsheet" className="side-link">
              <span className="side-num">★</span>
              <span className="side-title">Cheat sheet</span>
            </NavLink>
          </div>
        </aside>
        {open && <div className="scrim" onClick={() => setOpen(false)} />}
        <main className="main">
          <Outlet />
          <footer className="foot">
            Built for interview prep. Practise each problem on your own after reading it, then mark it done. Progress is saved in this browser.
          </footer>
        </main>
      </div>
    </div>
  );
}
