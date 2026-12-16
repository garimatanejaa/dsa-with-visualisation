import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AI_TOPICS, TOTAL_QA, TRACKS, qaKey, type QA, type Track } from '../ai';
import { QACard } from '../components/QACard';
import { toggleDone, useDone } from '../lib/progress';

interface Item {
  qa: QA;
  id: string;
  slug: string;
  title: string;
  track: Track;
}

const ALL: Item[] = AI_TOPICS.flatMap((t) => t.qa.map((qa, i) => ({ qa, id: qaKey(t.slug, i), slug: t.slug, title: t.title, track: t.track })));

export function AiQuestions() {
  const [sp, setSp] = useSearchParams();
  const done = useDone();
  const track = sp.get('track') ?? '';
  const kind = sp.get('kind') ?? '';
  const status = sp.get('status') ?? '';
  const q = sp.get('q') ?? '';
  const mode = sp.get('mode') ?? '';

  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v);
    else n.delete(k);
    setSp(n, { replace: true });
  };

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return ALL.filter(
      (it) =>
        (!track || it.track === track) &&
        (!kind || (it.qa.kind ?? 'core') === kind) &&
        (!status || (status === 'known' ? done.has(it.id) : !done.has(it.id))) &&
        (!s || it.qa.q.toLowerCase().includes(s) || it.qa.a.toLowerCase().includes(s)),
    );
  }, [track, kind, status, q, done]);

  const known = ALL.filter((it) => done.has(it.id)).length;

  return (
    <div className="page ai-questions" style={{ ['--h' as string]: 290 }}>
      <header className="topic-head">
        <div className="eyebrow">
          <Link to="/ai">AI and RL</Link> · question bank
        </div>
        <h1>Interview questions</h1>
        <p className="lede">
          {TOTAL_QA} questions across {AI_TOPICS.length} topics. You can answer {known} of them so far.
        </p>
        <div className="seg" role="tablist">
          <button role="tab" aria-selected={mode !== 'mock'} className={mode !== 'mock' ? 'on' : ''} onClick={() => set('mode', '')}>
            Browse
          </button>
          <button role="tab" aria-selected={mode === 'mock'} className={mode === 'mock' ? 'on' : ''} onClick={() => set('mode', 'mock')}>
            Mock interview
          </button>
        </div>
      </header>

      <div className="filters">
        <select value={track} onChange={(e) => set('track', e.target.value)} aria-label="Track">
          <option value="">All tracks</option>
          {(Object.keys(TRACKS) as Track[]).map((t) => (
            <option key={t} value={t}>
              {TRACKS[t].label}
            </option>
          ))}
        </select>
        <select value={kind} onChange={(e) => set('kind', e.target.value)} aria-label="Question type">
          <option value="">All types</option>
          <option value="core">Core</option>
          <option value="deep">Follow-up</option>
          <option value="design">Design</option>
        </select>
        <select value={status} onChange={(e) => set('status', e.target.value)} aria-label="Status">
          <option value="">Any status</option>
          <option value="todo">Still practising</option>
          <option value="known">Can answer</option>
        </select>
        <input value={q} onChange={(e) => set('q', e.target.value)} placeholder="Search questions and answers…" aria-label="Search questions" />
      </div>

      {mode === 'mock' ? (
        <Mock items={list} doneSet={done} />
      ) : (
        <section className="block">
          <p className="hint">
            Showing {list.length} of {TOTAL_QA}.
          </p>
          {list.map((it) => (
            <QACard key={it.id} qa={it.qa} id={it.id} topic={{ title: it.title, to: `/ai/${it.slug}#questions` }} />
          ))}
          {list.length === 0 && <p className="hint">No questions match these filters.</p>}
        </section>
      )}
    </div>
  );
}

function Mock({ items, doneSet }: { items: Item[]; doneSet: Set<string> }) {
  const [seed, setSeed] = useState(0);
  const [shown, setShown] = useState(false);
  if (!items.length) return <p className="hint">No questions match these filters.</p>;
  const pool = items.filter((it) => !doneSet.has(it.id));
  const from = pool.length ? pool : items;
  const it = from[(seed * 7919) % from.length];
  const nextQ = () => {
    setShown(false);
    setSeed((s) => s + 1 + Math.floor(Math.random() * 5));
  };
  return (
    <section className="block mock">
      <div className="card mock-card">
        <div className="eyebrow">
          {it.title} · {TRACKS[it.track].label}
        </div>
        <h2 className="mock-q">{it.qa.q}</h2>
        {!shown ? (
          <>
            <p className="hint">Answer out loud as you would in the interview, in about a minute. Then reveal the model answer.</p>
            <button className="btn" onClick={() => setShown(true)}>
              Show model answer
            </button>
          </>
        ) : (
          <>
            <p className="qa-a">{it.qa.a}</p>
            <div className="mock-btns">
              <button
                className="btn"
                onClick={() => {
                  if (!doneSet.has(it.id)) toggleDone(it.id);
                  nextQ();
                }}
              >
                I had it, next
              </button>
              <button className="btn btn-quiet" onClick={nextQ}>
                Practise again later
              </button>
            </div>
          </>
        )}
      </div>
      <p className="hint">
        {pool.length} of {items.length} questions in this set are still to practise. Questions you can answer are skipped until you have done them all.
      </p>
    </section>
  );
}
