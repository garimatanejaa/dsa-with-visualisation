import { Link, useParams } from 'react-router-dom';
import { AI_BY_SLUG, AI_TOPICS, AI_VIZ_MAP, TRACKS, qaKey } from '../ai';
import { QACard } from '../components/QACard';
import { Visualizer } from '../components/Visualizer';
import { useDone } from '../lib/progress';
import { NotFound } from './NotFound';

export function AiTopicPage() {
  const { slug = '' } = useParams();
  const t = AI_BY_SLUG[slug];
  const done = useDone();
  if (!t) return <NotFound />;
  const idx = AI_TOPICS.indexOf(t);
  const prev = AI_TOPICS[idx - 1];
  const next = AI_TOPICS[idx + 1];
  const viz = t.viz ? AI_VIZ_MAP[t.viz] : undefined;
  const k = t.qa.filter((_, i) => done.has(qaKey(t.slug, i))).length;

  return (
    <div className="page topic ai-topic" style={{ ['--h' as string]: t.hue }}>
      <header className="topic-head">
        <div className="eyebrow">
          {TRACKS[t.track].label} · topic {idx + 1} of {AI_TOPICS.length}
        </div>
        <h1>{t.title}</h1>
        <p className="lede">{t.short}</p>
        <div className="topic-meta">
          <span className="pill">
            {k}/{t.qa.length} questions you can answer
          </span>
          <nav className="jump">
            <a href="#ideas">Ideas</a>
            {viz && <a href="#visualise">Visualise</a>}
            <a href="#questions">Questions</a>
          </nav>
        </div>
      </header>

      <section id="ideas" className="block">
        <h2 className="section-title">Core ideas</h2>
        <div className="card why">
          <h4>Why interviewers ask</h4>
          <p>{t.why}</p>
        </div>
        {t.ideas.map((it) => (
          <div key={it.h} className="idea-block">
            <h3>{it.h}</h3>
            <p>{it.body}</p>
            {it.points && (
              <ul>
                {it.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
        {t.formulas && t.formulas.length > 0 && (
          <>
            <h3 className="sub-title">Formulas worth knowing</h3>
            <div className="formulas">
              {t.formulas.map((f) => (
                <div key={f.name} className="formula">
                  <div className="formula-name">{f.name}</div>
                  <code>{f.expr}</code>
                  {f.note && <small>{f.note}</small>}
                </div>
              ))}
            </div>
          </>
        )}
        <div className="card">
          <h4>Common mistakes</h4>
          <ul className="warns">
            {t.pitfalls.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </section>

      {viz && (
        <section id="visualise" className="block">
          <h2 className="section-title">Visualise</h2>
          <Visualizer key={t.slug} def={viz} />
          <p className="hint">Tip: click the visualiser, then use ← → to step and space to play or pause.</p>
        </section>
      )}

      <section id="questions" className="block">
        <h2 className="section-title">Interview questions</h2>
        <p className="hint">Say your answer out loud first, then open the model answer. Tick the ones you can explain without looking.</p>
        {t.qa.map((q, i) => (
          <QACard key={q.q} qa={q} id={qaKey(t.slug, i)} />
        ))}
      </section>

      <section className="block">
        <h2 className="section-title">Further reading</h2>
        <ul className="reading">
          {t.reading.map((r) => (
            <li key={r.url}>
              <a href={r.url} target="_blank" rel="noreferrer">
                {r.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <nav className="pager">
        {prev ? (
          <Link to={`/ai/${prev.slug}`} className="pager-link">
            <small>← Previous</small>
            <span>{prev.title}</span>
          </Link>
        ) : (
          <Link to="/ai" className="pager-link">
            <small>← Back</small>
            <span>AI and RL home</span>
          </Link>
        )}
        {next ? (
          <Link to={`/ai/${next.slug}`} className="pager-link right">
            <small>Next →</small>
            <span>{next.title}</span>
          </Link>
        ) : (
          <Link to="/ai/questions" className="pager-link right">
            <small>Next →</small>
            <span>All interview questions</span>
          </Link>
        )}
      </nav>
    </div>
  );
}
