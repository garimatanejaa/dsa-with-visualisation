import { useSyncExternalStore } from 'react';

const KEY = 'dryrun-progress-v1';
const listeners = new Set<() => void>();

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

let cache = read();

function emit() {
  for (const l of listeners) l();
}

export function toggleDone(id: string) {
  const set = new Set(cache);
  if (set.has(id)) set.delete(id);
  else set.add(id);
  cache = [...set];
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* storage unavailable: keep in memory */
  }
  emit();
}

export function useDone(): Set<string> {
  const list = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => cache,
    () => cache,
  );
  return new Set(list);
}
