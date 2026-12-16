import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { QA } from '../ai';
import { toggleDone, useDone } from '../lib/progress';

const KIND: Record<string, string> = { core: 'Core', deep: 'Follow-up', design: 'Design' };

export function QACard({ qa, id, topic }: { qa: QA; id: string; topic?: { title: string; to: string } }) {
  const [open, setOpen] = useState(false);
  const done = useDone();
  const isDone = done.has(id);
  return (
    <div className={`qa ${open ? 'open' : ''} ${isDone ? 'is-done' : ''}`}>
      <div className="qa-head">
        <button className="qa-q" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          <span className={`qa-kind k-${qa.kind ?? 'core'}`}>{KIND[qa.kind ?? 'core']}</span>
          <span className="qa-text">{qa.q}</span>
          <span className="qa-chev" aria-hidden="true">
            {open ? '−' : '+'}
          </span>
        </button>
        <button className={`check ${isDone ? 'on' : ''}`} onClick={() => toggleDone(id)} aria-label={isDone ? 'Mark as not yet' : 'I can answer this'} title="I can answer this">
          ✓
        </button>
      </div>
      {topic && (
        <Link className="qa-topic" to={topic.to}>
          {topic.title}
        </Link>
      )}
      {open && <p className="qa-a">{qa.a}</p>}
    </div>
  );
}
