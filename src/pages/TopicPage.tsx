import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CodeBlock } from '../components/Code';
import { Visualizer } from '../components/Visualizer';
import { TOPICS, TOPIC_BY_SLUG, problemKey } from '../content';
import { toggleDone, useDone } from '../lib/progress';
import type { Level, Problem, Topic } from '../lib/types';
import { VIZ } from '../viz';
import { NotFound } from './NotFound';
import { PROBLEM_LINKS } from '../content/links';

const LEVEL_LABEL: Record<Level, string> = { brute: 'Brute force', better: 'Better', optimal: 'Optimal' };

export function TopicPage() {
  const { slug = '' } = useParams();
  const topic = TOPIC_BY_SLUG[slug];
  const done = useDone();
  if (!topic) return <NotFound />;

  const idx = TOPICS.indexOf(topic);
  const prev = TOPICS[idx - 1];
  const next = TOPICS[idx + 1];
  const viz = VIZ[topic.viz];
  const d = topic.problems.filter((p) => done.has(problemKey(topic, p.id))).length;
  const c = topic.concept;

  return (
    <div className="page topic" style={{ ['--h' as string]: topic.hue }}>
      <header className="topic-head">
        <div className="eyebrow">
          Topic {String(idx + 1).padStart(2, '0')} of {TOPICS.length}
        </div>
        <h1>{topic.title}</h1>
        <p className="lede">{topic.short}</p>
        <div className="topic-meta">
          <span className="pill">
            {d}/{topic.problems.length} done
          </span>
          <nav className="jump">
            <a href="#concept">Concept</a>
            <a href="#visualise">Visualise</a>
            <a href="#problems">Problems</a>
          </nav>
        </div>
      </header>

      <section id="concept" className="block">
        <h2 className="section-title">Concept</h2>
        <p className="idea">{c.idea}</p>
        <div className="two">
          <div className="card">
            <h4>Reach for it when</h4>
            <ul className="ticks">
              {c.when.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
          <div className="card">
            <h4>Common mistakes</h4>
            <ul className="warns">
              {c.pitfalls.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
        <h3 className="sub-title">Patterns to recognise</h3>
        <div className="patterns">
          {c.patterns.map((p) => (
            <div key={p.name} className="pattern">
              <div className="pattern-name">{p.name}</div>
              <div className="pattern-signal">{p.signal}</div>
              <p>{p.desc}</p>
            </div>
          ))}
        </div>
        <h3 className="sub-title">Template</h3>
        <CodeBlock code={c.template.code} title={c.template.title} />
        {c.java.length > 0 && (
          <div className="card java-tips">
            <h4>Java notes</h4>
            <ul>
              {c.java.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section id="visualise" className="block">
        <h2 className="section-title">Visualise</h2>
        {viz ? <Visualizer key={topic.slug} def={viz} /> : <p>No visualiser yet.</p>}
        <p className="hint">Tip: click the visualiser, then use ← → to step and space to play or pause.</p>
      </section>

      <section id="problems" className="block">
        <h2 className="section-title">Problems</h2>
        <SummaryTable topic={topic} />
        {topic.problems.map((p, n) => (
          <ProblemCard key={p.id} topic={topic} p={p} n={n + 1} isDone={done.has(problemKey(topic, p.id))} />
        ))}
      </section>

      <nav className="pager">
        {prev ? (
          <Link to={`/t/${prev.slug}`} className="pager-link">
            <small>← Previous</small>
            <span>{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={`/t/${next.slug}`} className="pager-link right">
            <small>Next →</small>
            <span>{next.title}</span>
          </Link>
        ) : (
          <Link to="/cheatsheet" className="pager-link right">
            <small>Next →</small>
            <span>Cheat sheet</span>
          </Link>
        )}
      </nav>
    </div>
  );
}

function SummaryTable({ topic }: { topic: Topic }) {
  const levels: Level[] = ['brute', 'better', 'optimal'];
  return (
    <div className="table-wrap">
      <table className="summary">
        <thead>
          <tr>
            <th>Problem</th>
            {levels.map((l) => (
              <th key={l}>{LEVEL_LABEL[l]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {topic.problems.map((p) => (
            <tr key={p.id}>
              <td>
                <a href={`#${p.id}`}>{p.title}</a>
              </td>
              {levels.map((l) => {
                const a = p.approaches.find((x) => x.level === l);
                return (
                  <td key={l} className={a ? `lv-${l}` : 'na'}>
                    {a ? (
                      <>
                        <code>{a.tc}</code>
                        <small>{a.sc}</small>
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="hint">Each cell shows time complexity, then space complexity.</p>
    </div>
  );
}

function ProblemCard({ topic, p, n, isDone }: { topic: Topic; p: Problem; n: number; isDone: boolean }) {
  const best = p.approaches[p.approaches.length - 1];
  const [sel, setSel] = useState<Level>(best.level);
  const a = p.approaches.find((x) => x.level === sel) ?? best;
  const key = problemKey(topic, p.id);

  return (
    <article id={p.id} className={`problem ${isDone ? 'is-done' : ''}`}>
      <header className="problem-head">
        <div>
          <div className="problem-kicker">
            <span>#{n}</span>
            <span className={`diff diff-${p.difficulty.toLowerCase()}`}>{p.difficulty}</span>
          </div>
          <h3>
            <a href={`#${p.id}`} className="anchor">
              {p.title}
            </a>
          </h3>
        </div>
        <button className={`done-btn ${isDone ? 'on' : ''}`} onClick={() => toggleDone(key)} aria-pressed={isDone}>
          {isDone ? '✓ Done' : 'Mark done'}
        </button>
      </header>
      <p className="statement">{p.statement}</p>
      {p.example && <pre className="example">{p.example}</pre>}
      <ProblemVisual id={p.id} topicViz={topic.viz} />

      <div className="levels" role="tablist" aria-label="Approaches">
        {p.approaches.map((x) => (
          <button key={x.level} role="tab" aria-selected={x.level === sel} className={`lvl lvl-${x.level} ${x.level === sel ? 'on' : ''}`} onClick={() => setSel(x.level)}>
            <span>{LEVEL_LABEL[x.level]}</span>
            <code>{x.tc}</code>
          </button>
        ))}
      </div>

      <div className={`approach lv-${a.level}`}>
        <div className="approach-head">
          <h4>{a.name}</h4>
          <div className="cx">
            <span className="cx-badge">
              <b>TC</b> {a.tc}
            </span>
            <span className="cx-badge">
              <b>SC</b> {a.sc}
            </span>
          </div>
        </div>
        <p className="approach-idea">{a.idea}</p>
        <CodeBlock code={a.code} title={`${LEVEL_LABEL[a.level]} · Java`} />
        <p className="why">
          <b>Why this complexity:</b> {a.why}
        </p>
      </div>
      {p.takeaway && (
        <p className="takeaway">
          <b>Interview takeaway:</b> {p.takeaway}
        </p>
      )}
    </article>
  );
}

function ProblemVisual({ id, topicViz }: { id: string; topicViz: string }) {
  const link = PROBLEM_LINKS[id];
  const def = link?.viz ? VIZ[link.viz] : undefined;
  const lesson = link?.lesson;
  const [open, setOpen] = useState(!!def && link?.viz !== topicViz);
  if (!def && !lesson) return null;
  return (
    <div className="problem-visual">
      <div className="problem-visual-bar">
        {def && (
          <button className="pv-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            {open ? '▾ Hide visualiser' : `▸ Visualise: ${def.title}`}
          </button>
        )}
        {lesson && (
          <Link className="pv-lesson" to={`/practice/${lesson}`}>
            Step-by-step dry run →
          </Link>
        )}
      </div>
      {def && open && <Visualizer key={id} def={def} />}
    </div>
  );
}
