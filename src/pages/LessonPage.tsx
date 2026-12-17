import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CodeBlock } from '../components/Code';
import { Visualizer } from '../components/Visualizer';
import { TOPICS } from '../content';
import { toggleDone, useDone } from '../lib/progress';
import type { Level } from '../lib/types';
import { PRACTICE, SOURCES, practiceKey } from '../practice';
import { LESSONS, LESSON_BY_ID, type Lesson } from '../practice/lessons';
import { VIZ } from '../viz';
import { InputView, StateView } from '../components/StateView';
import { NotFound } from './NotFound';

const LEVEL_LABEL: Record<Level, string> = { brute: 'Brute force', better: 'Better', optimal: 'Optimal' };
const ITEM_BY_ID = Object.fromEntries(PRACTICE.map((p) => [p.id, p]));
const TOPIC_BY_SLUG = Object.fromEntries(TOPICS.map((t) => [t.slug, t]));

export function LessonPage() {
  const { id = '' } = useParams();
  const lesson = LESSON_BY_ID[id];
  const item = ITEM_BY_ID[id];
  const done = useDone();
  if (!lesson || !item) return <NotFound />;
  const key = practiceKey(item);
  const isDone = done.has(key);
  const idx = LESSONS.findIndex((l) => l.id === id);
  const prev = LESSONS[idx - 1];
  const next = LESSONS[idx + 1];
  const viz = lesson.viz ? VIZ[lesson.viz] : undefined;

  return (
    <div className="page lesson">
      <header className="topic-head">
        <div className="eyebrow">
          {item.sources.map((s) => SOURCES[s].short).join(' · ')} · {item.group}
          {item.companies && item.companies.length > 0 && <> · Asked at {item.companies.slice(0, 6).map((c) => c.name).join(', ')}{item.companies.length > 6 ? ` and ${item.companies.length - 6} more` : ''}</>}
        </div>
        <h1>{item.title}</h1>
        <p className="lede">{lesson.gist}</p>
        <div className="topic-meta">
          <button className={`done-btn ${isDone ? 'on' : ''}`} onClick={() => toggleDone(key)} aria-pressed={isDone}>
            {isDone ? '✓ Solved' : 'Mark solved'}
          </button>
          <a className="btn btn-quiet" href={item.url} target="_blank" rel="noreferrer">
            {item.platform === 'Other' && item.sources.includes('striver') ? 'Find it on Striver’s sheet' : `Full statement on ${item.platform}`} ↗
          </a>
          <Link className="btn btn-quiet" to={`/practice?source=${item.sources[0]}`}>
            Back to sheet
          </Link>
        </div>
      </header>

      {lesson.example && <pre className="example">{lesson.example}</pre>}

      <section className="lesson-sec">
        <h2>Intuition</h2>
        <div className="card why">
          <p>{lesson.intuition}</p>
        </div>
      </section>

      <section className="lesson-sec">
        <h2>Spot the pattern</h2>
        <div className="card pattern-card">
          <div className="pattern-name">{lesson.pattern.name}</div>
          <ul className="ticks">
            {lesson.pattern.signals.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="lesson-sec" id="dry-run">
        <h2>Dry run</h2>
        <DryRun lesson={lesson} />
        {viz && (
          <div className="lesson-viz">
            <p className="hint">The same technique, on your own input:</p>
            <Visualizer def={viz} />
          </div>
        )}
      </section>

      <section className="lesson-sec" id="approaches">
        <h2>From brute force to optimal</h2>
        <div className="ladder">
          {lesson.approaches.map((a, i) => (
            <div key={a.level} className="ladder-step">
              {i > 0 && a.gain && (
                <div className="gain">
                  <span>↓ What improves</span> {a.gain}
                </div>
              )}
              <div className={`approach lv-${a.level}`}>
                <div className="approach-head">
                  <h4>
                    <span className={`lvl-tag lvl-${a.level}`}>{LEVEL_LABEL[a.level]}</span> {a.name}
                  </h4>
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
                <CodeBlock code={a.code} title={a.code.includes('public class Main') ? `${LEVEL_LABEL[a.level]} · full Java program` : `${LEVEL_LABEL[a.level]} · Java`} />
                <p className="why">
                  <b>Why this complexity:</b> {a.why}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="lesson-sec">
        <h2>Edge cases</h2>
        <div className="card">
          <ul className="warns">
            {lesson.edgeCases.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      </section>

      {lesson.related.length > 0 && (
        <section className="lesson-sec">
          <h2>Practise the same idea</h2>
          <div className="related">
            {lesson.related.map((r) => (
              <Related key={r} r={r} />
            ))}
          </div>
        </section>
      )}

      <nav className="pager">
        {prev ? (
          <Link className="pager-link" to={`/practice/${prev.id}`}>
            <small>← Previous lesson</small>
            <span>{ITEM_BY_ID[prev.id]?.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link className="pager-link right" to={`/practice/${next.id}`}>
            <small>Next lesson →</small>
            <span>{ITEM_BY_ID[next.id]?.title}</span>
          </Link>
        )}
      </nav>
    </div>
  );
}

function Related({ r }: { r: string }) {
  if (r.startsWith('/t/')) {
    const slug = r.slice(3).split('#')[0];
    const t = TOPIC_BY_SLUG[slug];
    return (
      <Link className="rel rel-topic" to={r}>
        <small>DryRun topic</small>
        {t?.title ?? slug}
      </Link>
    );
  }
  const it = ITEM_BY_ID[r];
  if (!it) return null;
  if (LESSON_BY_ID[r])
    return (
      <Link className="rel" to={`/practice/${r}`}>
        <small>Lesson</small>
        {it.title}
      </Link>
    );
  return (
    <a className="rel rel-soon" href={it.url} target="_blank" rel="noreferrer">
      <small>Lesson coming soon · open on {it.platform} ↗</small>
      {it.title}
    </a>
  );
}

function DryRun({ lesson }: { lesson: Lesson }) {
  const steps = lesson.dryRun.steps;
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => setI(0), [lesson.id]);
  useEffect(() => {
    if (!playing) return;
    if (i >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setI((x) => x + 1), 1400);
    return () => window.clearTimeout(t);
  }, [playing, i, steps.length]);
  const s = steps[i];
  return (
    <div
      className="card dryrun"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') setI((x) => Math.min(x + 1, steps.length - 1));
        if (e.key === 'ArrowLeft') setI((x) => Math.max(x - 1, 0));
      }}
    >
      <div className="dr-input">
        <span>Input</span>
        <div className="dr-visual">
          <InputView input={lesson.dryRun.input} />
        </div>
      </div>
      <ol className="dr-steps">
        {steps.map((st, k) => (
          <li key={k} className={k === i ? 'on' : k < i ? 'past' : ''} onClick={() => setI(k)}>
            <span className="dr-n">{k + 1}</span>
            <span>{st.note}</span>
          </li>
        ))}
      </ol>
      <div className="dr-state">
        <span>After step {i + 1}</span>
        <div className="dr-visual">
          <StateView key={i} state={s.state} note={s.note} prev={i > 0 ? steps[i - 1].state : undefined} />
        </div>
      </div>
      <div className="dr-controls">
        <button className="btn btn-quiet" onClick={() => setI((x) => Math.max(x - 1, 0))} disabled={i === 0}>
          ← Back
        </button>
        <button
          className="btn"
          onClick={() => {
            if (i >= steps.length - 1) setI(0);
            setPlaying((p) => !p);
          }}
        >
          {playing ? 'Pause' : i >= steps.length - 1 ? 'Replay' : 'Play'}
        </button>
        <button className="btn btn-quiet" onClick={() => setI((x) => Math.min(x + 1, steps.length - 1))} disabled={i === steps.length - 1}>
          Next →
        </button>
        <span className="dr-count">
          {i + 1}/{steps.length}
        </span>
      </div>
    </div>
  );
}
