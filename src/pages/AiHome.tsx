import { Link } from 'react-router-dom';
import { AI_TOPICS, AI_VIZ_MAP, ROLE_PATHS, TOTAL_QA, TRACKS, qaKey, type Track } from '../ai';
import { useDone } from '../lib/progress';

export function AiHome() {
  const done = useDone();
  const known = AI_TOPICS.reduce((s, t) => s + t.qa.filter((_, i) => done.has(qaKey(t.slug, i))).length, 0);
  const tracks = Object.keys(TRACKS) as Track[];
  return (
    <div className="page ai-home" style={{ ['--h' as string]: 290 }}>
      <section className="hero">
        <div className="eyebrow">AI and RL engineer interview prep</div>
        <h1>
          Understand the ideas.
          <br />
          <span className="grad">Then answer like you built it.</span>
        </h1>
        <p className="lede">
          {AI_TOPICS.length} topics from ML basics to PPO and sim-to-real. Each one has the core ideas in plain words, the formulas worth knowing, an interactive
          visualiser where it helps, and the interview questions that come up most, with answers you can check yourself against.
        </p>
        <div className="hero-stats">
          <div>
            <b>{AI_TOPICS.length}</b>
            <span>topics</span>
          </div>
          <div>
            <b>{Object.keys(AI_VIZ_MAP).length}</b>
            <span>visualisers</span>
          </div>
          <div>
            <b>{TOTAL_QA}</b>
            <span>interview questions</span>
          </div>
          <div>
            <b>
              {known}/{TOTAL_QA}
            </b>
            <span>you can answer</span>
          </div>
        </div>
        <div className="hero-cta">
          <Link className="btn" to="/ai/questions">
            Practise questions
          </Link>
          <Link className="btn btn-quiet" to="/ai/questions?mode=mock">
            Mock interview
          </Link>
        </div>
      </section>

      <section className="block">
        <h2 className="section-title">Pick your path</h2>
        <div className="role-grid">
          {ROLE_PATHS.map((r) => (
            <div key={r.id} className="card role">
              <h3>{r.title}</h3>
              <p>{r.blurb}</p>
              <ol>
                {r.steps.map((s) => {
                  const t = AI_TOPICS.find((x) => x.slug === s.slug)!;
                  return (
                    <li key={s.slug}>
                      <Link to={`/ai/${s.slug}`}>{t.title}</Link>
                      <small>{s.focus}</small>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      </section>

      {tracks.map((tr) => (
        <section key={tr} className="block">
          <h2 className="section-title">{TRACKS[tr].label}</h2>
          <p className="hint">{TRACKS[tr].blurb}</p>
          <div className="ai-cards">
            {AI_TOPICS.filter((t) => t.track === tr).map((t) => {
              const k = t.qa.filter((_, i) => done.has(qaKey(t.slug, i))).length;
              return (
                <Link key={t.slug} to={`/ai/${t.slug}`} className="ai-card" style={{ ['--h' as string]: t.hue }}>
                  <span className="ai-mono">{t.mono}</span>
                  <span className="ai-card-title">{t.title}</span>
                  <span className="ai-card-short">{t.short}</span>
                  <span className="ai-card-meta">
                    {t.viz && <span className="pill">visualiser</span>}
                    <span className={`pill ${k === t.qa.length ? 'full' : ''}`}>
                      {k}/{t.qa.length} questions
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
