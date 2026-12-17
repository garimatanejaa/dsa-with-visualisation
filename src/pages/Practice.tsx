import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { TOPICS } from '../content';
import { toggleDone, useDone } from '../lib/progress';
import { PRACTICE, SOURCES, groupOf, practiceKey, type PracticeItem, type SourceId } from '../practice';
import { COMPANY } from '../practice/company';

/** Company list order (most-asked first), by URL, so merged Striver items sort with their company rank. */
const COMPANY_RANK = new Map(COMPANY.map((c, i) => [c.url.toLowerCase(), i]));
const companyRank = (p: PracticeItem) => COMPANY_RANK.get(p.url.toLowerCase()) ?? 1e9;
import { LESSONS, hasLesson } from '../practice/lessons';

const PAGE = 60;
const TOPIC_TITLE: Record<string, string> = Object.fromEntries(TOPICS.map((t) => [t.slug, t.title]));

export function Practice() {
  const [params, setParams] = useSearchParams();
  const done = useDone();
  const [limit, setLimit] = useState(PAGE);

  const source = (params.get('source') ?? '') as SourceId | '';
  const topic = params.get('topic') ?? '';
  const diff = params.get('diff') ?? '';
  const group = params.get('group') ?? '';
  const company = params.get('company') ?? '';
  const status = params.get('status') ?? '';
  const q = params.get('q') ?? '';
  const showAll = params.get('show') === 'all';

  const set = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    if (k === 'source') next.delete('group');
    setParams(next, { replace: true });
    setLimit(PAGE);
  };

  const groups = useMemo(() => {
    if (!source) return [];
    const items = PRACTICE.filter((p) => p.sources.includes(source));
    if (source === 'company') items.sort((a, b) => companyRank(a) - companyRank(b));
    return [...new Set(items.map((p) => groupOf(p, source)))];
  }, [source]);

  const companies = useMemo(() => [...new Set(PRACTICE.flatMap((p) => p.companies?.map((c) => c.name) ?? []))].sort(), []);
  const topicsUsed = useMemo(() => TOPICS.filter((t) => PRACTICE.some((p) => p.topic === t.slug)), []);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const out = PRACTICE.filter((p) => {
      if (!showAll && !hasLesson(p.id)) return false;
      if (source && !p.sources.includes(source)) return false;
      if (group && groupOf(p, source) !== group) return false;
      if (topic && p.topic !== topic) return false;
      if (diff && p.diff !== diff) return false;
      if (company && !p.companies?.some((c) => c.name === company)) return false;
      const isDone = done.has(practiceKey(p));
      if (status === 'done' && !isDone) return false;
      if (status === 'todo' && isDone) return false;
      if (s && !`${p.title} ${p.summary ?? ''} ${p.tags.join(' ')}`.toLowerCase().includes(s)) return false;
      return true;
    });
    if (source === 'company' || company) out.sort((a, b) => companyRank(a) - companyRank(b));
    return out;
  }, [source, group, topic, diff, company, status, q, done, showAll]);

  const doneInList = list.filter((p) => done.has(practiceKey(p))).length;
  const totals = (Object.keys(SOURCES) as SourceId[]).map((id) => {
    const items = PRACTICE.filter((p) => p.sources.includes(id));
    return { id, total: items.length, done: items.filter((p) => done.has(practiceKey(p))).length };
  });

  return (
    <div className="page">
      <header className="topic-head">
        <div className="eyebrow">Practice sheets</div>
        <h1>Learn every sheet, one problem at a time</h1>
        <p className="lede">
          Each lesson teaches the problem: the intuition, how to spot the pattern, a step-by-step dry run, brute force to optimal with why each step is better, full Java with TC and SC, edge cases and related problems. Everything is written in our own words; open the original for the full statement.
        </p>
      </header>

      <div className="sheet-cards">
        {totals.map((t) => (
          <button key={t.id} className={`sheet-card ${source === t.id ? 'on' : ''}`} onClick={() => set('source', source === t.id ? '' : t.id)}>
            <b>{SOURCES[t.id].short}</b>
            <span>{t.total ? `${t.done}/${t.total} done` : 'coming soon'}</span>
            <div className="progress">
              <span style={{ width: t.total ? `${(t.done / t.total) * 100}%` : 0 }} />
            </div>
          </button>
        ))}
      </div>

      <div className="show-toggle" role="group" aria-label="Which problems to show">
        <button className={!showAll ? 'on' : ''} onClick={() => set('show', '')}>
          Lessons ready ({LESSONS.length})
        </button>
        <button className={showAll ? 'on' : ''} onClick={() => set('show', 'all')}>
          Full sheets ({PRACTICE.length}, most coming soon)
        </button>
      </div>

      <div className="filters">
        <input className="f-search" value={q} onChange={(e) => set('q', e.target.value)} placeholder="Search title, summary or tag" aria-label="Search problems" />
        {source && groups.length > 1 && (
          <select value={group} onChange={(e) => set('group', e.target.value)} aria-label="Section">
            <option value="">All sections</option>
            {groups.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        )}
        <select value={topic} onChange={(e) => set('topic', e.target.value)} aria-label="Topic">
          <option value="">All topics</option>
          {topicsUsed.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.title}
            </option>
          ))}
        </select>
        <select value={diff} onChange={(e) => set('diff', e.target.value)} aria-label="Difficulty">
          <option value="">Any difficulty</option>
          <option>Easy</option>
          <option>Medium</option>
          <option>Hard</option>
        </select>
        {companies.length > 0 && (
          <select value={company} onChange={(e) => set('company', e.target.value)} aria-label="Company">
            <option value="">Any company</option>
            {companies.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        )}
        <select value={status} onChange={(e) => set('status', e.target.value)} aria-label="Status">
          <option value="">Done and to do</option>
          <option value="todo">To do</option>
          <option value="done">Done</option>
        </select>
      </div>

      <p className="hint">
        {list.length} problems shown, {doneInList} done.
        {source && (
          <>
            {' '}
            {SOURCES[source].about}{' '}
            <a href={SOURCES[source].home} target="_blank" rel="noreferrer">
              Original sheet ↗
            </a>
          </>
        )}
      </p>

      <ul className="plist">
        {list.slice(0, limit).map((p) => (
          <Row key={p.id} p={p} source={source} isDone={done.has(practiceKey(p))} />
        ))}
      </ul>
      {list.length > limit && (
        <button className="btn btn-quiet more-btn" onClick={() => setLimit((l) => l + PAGE * 2)}>
          Show more ({list.length - limit} left)
        </button>
      )}
      {list.length === 0 && <p className="hint">Nothing matches these filters.</p>}
    </div>
  );
}

function Row({ p, source, isDone }: { p: PracticeItem; source: string; isDone: boolean }) {
  const cos = p.companies ?? [];
  return (
    <li className={`prow ${isDone ? 'is-done' : ''}`}>
      <button className={`check ${isDone ? 'on' : ''}`} onClick={() => toggleDone(practiceKey(p))} aria-pressed={isDone} aria-label={isDone ? `Mark ${p.title} not done` : `Mark ${p.title} done`}>
        {isDone ? '✓' : ''}
      </button>
      <div className="prow-main">
        <div className="prow-top">
          {hasLesson(p.id) ? (
            <Link to={`/practice/${p.id}`} className="prow-title">
              {p.title}
            </Link>
          ) : (
            <span className="prow-title soon">{p.title}</span>
          )}
          {p.diff && <span className={`diff diff-${p.diff.toLowerCase()}`}>{p.diff}</span>}
          {p.rating && <span className="tag">{p.rating}</span>}
        </div>
        {p.summary && <p className="prow-sum">{p.summary}</p>}
        <div className="prow-meta">
          {p.sources.map((s) => (
            <span key={s} className={`src src-${s}`}>
              {SOURCES[s].short}
            </span>
          ))}
          <span className="tag">{groupOf(p, source)}</span>
          {p.topic && (
            <Link to={`/t/${p.topic}`} className="tag tag-link">
              {TOPIC_TITLE[p.topic]}
            </Link>
          )}
          {cos.slice(0, 4).map((c) => (
            <span key={c.name} className={`tag co ${c.confirmed ? '' : 'unconfirmed'}`} title={c.confirmed ? 'From a public company-wise list' : 'Not confirmed from a source we could read'}>
              {c.name}
              {c.confirmed ? '' : '?'}
            </span>
          ))}
          {cos.length > 4 && (
            <span className="tag co" title={cos.slice(4).map((c) => c.name).join(', ')}>
              +{cos.length - 4} more
            </span>
          )}
          {hasLesson(p.id) ? (
            <Link to={`/practice/${p.id}`} className="tag tag-lesson">
              Open lesson →
            </Link>
          ) : (
            <span className="tag tag-soon">Lesson coming soon</span>
          )}
          <a href={p.url} target="_blank" rel="noreferrer" className="prow-orig">
            {p.platform} ↗
          </a>
          {p.solved && (
            <Link to={p.solved} className="tag tag-solved">
              Brute → optimal on DryRun
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}
