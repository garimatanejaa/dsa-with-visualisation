import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { VizDef } from '../lib/types';
import { CodeBlock } from './Code';

const SPEEDS = [0.5, 1, 1.5, 2, 3];

export function Visualizer({ def }: { def: VizDef }) {
  const [variant, setVariant] = useState(def.variants?.[0]?.key ?? '');
  const [draft, setDraft] = useState(def.input?.default ?? '');
  const [applied, setApplied] = useState(def.input?.default ?? '');
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);
  const rootRef = useRef<HTMLDivElement>(null);

  const result = useMemo(() => {
    try {
      return def.generate(applied, variant);
    } catch {
      return { frames: [], error: 'That input could not be visualised. Try the default.' };
    }
  }, [def, applied, variant]);

  const frames = result.frames;
  const n = frames.length;
  const f = frames[Math.min(i, n - 1)];
  const code = def.variants?.find((v) => v.key === variant)?.code ?? def.code ?? '';

  useEffect(() => {
    setI(0);
    setPlaying(false);
  }, [result]);

  useEffect(() => {
    if (!playing) return;
    if (i >= n - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setI((x) => Math.min(x + 1, n - 1)), 850 / SPEEDS[speedIdx]);
    return () => clearTimeout(t);
  }, [playing, i, n, speedIdx]);

  const step = useCallback(
    (d: number) => {
      setPlaying(false);
      setI((x) => Math.max(0, Math.min(n - 1, x + d)));
    },
    [n],
  );

  const togglePlay = useCallback(() => {
    if (i >= n - 1) {
      setI(0);
      setPlaying(true);
    } else setPlaying((p) => !p);
  }, [i, n]);

  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    } else if (e.key === ' ') {
      e.preventDefault();
      togglePlay();
    }
  };

  const apply = () => setApplied(draft.trim());
  const randomise = () => {
    if (!def.input?.random) return;
    const v = def.input.random();
    setDraft(v);
    setApplied(v);
  };

  return (
    <div className="viz" ref={rootRef} tabIndex={0} onKeyDown={onKey} aria-label={`${def.title} visualiser`}>
      <div className="viz-head">
        <div>
          <div className="eyebrow">Interactive dry run</div>
          <h3 className="viz-title">{def.title}</h3>
          <p className="viz-blurb">{def.blurb}</p>
        </div>
        {def.variants && (
          <div className="seg" role="tablist">
            {def.variants.map((v) => (
              <button key={v.key} role="tab" aria-selected={v.key === variant} className={v.key === variant ? 'on' : ''} onClick={() => setVariant(v.key)}>
                {v.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {def.input && (
        <form
          className="viz-input"
          onSubmit={(e) => {
            e.preventDefault();
            apply();
          }}
        >
          <label>
            <span>{def.input.label}</span>
            <input value={draft} onChange={(e) => setDraft(e.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" />
          </label>
          <div className="viz-input-btns">
            <button type="submit" className="btn">
              Run
            </button>
            {def.input.random && (
              <button type="button" className="btn btn-quiet" onClick={randomise}>
                Random
              </button>
            )}
          </div>
          {def.input.help && <small className="help">{def.input.help}</small>}
        </form>
      )}

      {result.error || !f ? (
        <div className="viz-error">{result.error ?? 'Nothing to show for this input.'}</div>
      ) : (
        <div className="viz-grid">
          <div className="viz-stage-col">
            <div className="viz-stage">
              <def.Render f={f} ctx={result.ctx} />
            </div>
            <div className="viz-msg" aria-live="polite">
              <span className="step-no">
                {i + 1}/{n}
              </span>
              <span>{f.msg}</span>
            </div>
            {f.vars && Object.keys(f.vars).length > 0 && (
              <div className="vars">
                {Object.entries(f.vars).map(([k, v]) => (
                  <span key={k} className="var">
                    <span className="var-k">{k}</span>
                    <span className="var-v">{String(v)}</span>
                  </span>
                ))}
              </div>
            )}
            <div className="controls">
              <button className="ctl" onClick={() => { setPlaying(false); setI(0); }} aria-label="Restart" title="Restart">
                <svg viewBox="0 0 24 24"><path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" /></svg>
              </button>
              <button className="ctl" onClick={() => step(-1)} disabled={i === 0} aria-label="Step back" title="Step back (←)">
                <svg viewBox="0 0 24 24"><path d="M18 5v14L7 12zM4 5h2v14H4z" /></svg>
              </button>
              <button className="ctl ctl-main" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'} title="Play / pause (space)">
                {playing ? (
                  <svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z" /></svg>
                )}
              </button>
              <button className="ctl" onClick={() => step(1)} disabled={i >= n - 1} aria-label="Step forward" title="Step forward (→)">
                <svg viewBox="0 0 24 24"><path d="M6 5v14l11-7zM18 5h2v14h-2z" /></svg>
              </button>
              <button className="ctl speed" onClick={() => setSpeedIdx((s) => (s + 1) % SPEEDS.length)} aria-label="Change speed" title="Speed">
                {SPEEDS[speedIdx]}×
              </button>
              <input
                className="scrub"
                type="range"
                min={0}
                max={Math.max(0, n - 1)}
                value={i}
                onChange={(e) => {
                  setPlaying(false);
                  setI(Number(e.target.value));
                }}
                aria-label="Scrub through steps"
              />
            </div>
          </div>
          <div className="viz-code-col">
            <CodeBlock code={code} active={f.line} title={`${def.lang ?? 'Java'} · current line highlighted`} lang={def.lang} compact />
          </div>
        </div>
      )}
    </div>
  );
}
