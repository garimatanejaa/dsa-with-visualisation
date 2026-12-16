import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { TOPICS, TOTAL_PROBLEMS, problemKey } from '../content';
import { useDone } from '../lib/progress';
import { VIZ } from '../viz';

export function Home() {
  const done = useDone();
  const [q, setQ] = useState('');
  const doneCount = TOPICS.reduce((s, t) => s + t.problems.filter((p) => done.has(problemKey(t, p.id))).length, 0);

  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    const out: { to: string; title: string; topic: string; kind: string }[] = [];
    for (const t of TOPICS) {
      if (t.title.toLowerCase().includes(s)) out.push({ to: `/t/${t.slug}`, title: t.title, topic: 'Topic', kind: 'topic' });
      for (const pt of t.concept.patterns)
        if (pt.name.toLowerCase().includes(s)) out.push({ to: `/t/${t.slug}#concept`, title: pt.name, topic: `${t.title} · pattern`, kind: 'pattern' });
      for (const p of t.problems)
        if (p.title.toLowerCase().includes(s)) out.push({ to: `/t/${t.slug}#${p.id}`, title: p.title, topic: `${t.title} · ${p.difficulty}`, kind: 'problem' });
    }
    return out.slice(0, 12);
  }, [q]);

  return (
    <div className="page">
      <section className="hero">
        <div className="eyebrow">Data structures &amp; algorithms · Java</div>
        <h1>
          See the algorithm run.
          <br />
          <span className="grad">Then write it in Java.</span>
        </h1>
        <p className="lede">
          {TOPICS.length} topics in roadmap order. Every topic has the core idea, the patterns to spot, a step-by-step visualiser synced to Java code, and
          classic problems solved three ways: brute force, better, and optimal, each with time and space complexity.
        </p>
        <div className="hero-stats">
          <div>
            <b>{TOPICS.length}</b>
            <span>topics</span>
          </div>
          <div>
            <b>{TOTAL_PROBLEMS}</b>
            <span>problems</span>
          </div>
          <div>
            <b>{Object.keys(VIZ).length}</b>
            <span>visualisers</span>
          </div>
          <div>
            <b>
              {doneCount}/{TOTAL_PROBLEMS}
            </b>
            <span>done by you</span>
          </div>
        </div>
        <div className="search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 4a7 7 0 1 0 4.4 12.4L20 21l1-1-4.6-4.6A7 7 0 0 0 11 4z" />
          </svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a problem, topic or pattern… (try “window” or “Dijkstra”)" aria-label="Search" />
          {hits.length > 0 && (
            <ul className="search-hits">
              {hits.map((h) => (
                <li key={h.to + h.title}>
                  <Link to={h.to}>
                    <span>{h.title}</span>
                    <small>{h.topic}</small>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {q.trim() && hits.length === 0 && <div className="search-hits empty">No match. Try a shorter word.</div>}
        </div>
      </section>

      <section className="block">
        <div className="card cross-link">
          <div>
            <h4>Preparing for AI or RL engineer interviews too?</h4>
            <p>Transformers, RAG, agents, PPO and sim-to-real, with visualisers and a mock-interview question bank.</p>
          </div>
          <Link className="btn" to="/ai">
            Open AI &amp; RL
          </Link>
        </div>
      </section>

      <section className="how">
        <div>
          <b>1 · Concept</b>
          <span>The one idea behind the topic, when to reach for it, and the template.</span>
        </div>
        <div>
          <b>2 · Dry run</b>
          <span>Play, pause and step through the algorithm on your own input.</span>
        </div>
        <div>
          <b>3 · Brute → optimal</b>
          <span>Interview problems solved three ways with TC, SC and why.</span>
        </div>
      </section>

      <h2 className="section-title">Roadmap</h2>
      <div className="topic-grid">
        {TOPICS.map((t, idx) => {
          const d = t.problems.filter((p) => done.has(problemKey(t, p.id))).length;
          const pct = Math.round((d / t.problems.length) * 100);
          return (
            <Link key={t.slug} to={`/t/${t.slug}`} className="topic-card" style={{ ['--h' as string]: t.hue }}>
              <div className="tc-top">
                <span className="mono-badge">{t.mono}</span>
                <span className="tc-num">{String(idx + 1).padStart(2, '0')}</span>
              </div>
              <h3>{t.title}</h3>
              <p>{t.short}</p>
              <div className="tc-meta">
                <span>{t.problems.length} problems</span>
                <span>▶ {VIZ[t.viz]?.title ?? 'Visualiser'}</span>
              </div>
              <div className="progress" aria-label={`${d} of ${t.problems.length} done`}>
                <span style={{ width: `${pct}%` }} />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
