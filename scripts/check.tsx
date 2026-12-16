/**
 * Headless check: runs every visualiser on its default input, every variant and
 * random inputs, renders every frame, and server-renders every page.
 * Build + run with `npm run check`.
 */
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { VIZ } from '../src/viz';
import { TOPICS } from '../src/content';
import { Layout } from '../src/components/Layout';
import { Home } from '../src/pages/Home';
import { TopicPage } from '../src/pages/TopicPage';
import { CheatSheet } from '../src/pages/CheatSheet';
import { NotFound } from '../src/pages/NotFound';
import { Practice } from '../src/pages/Practice';
import { PRACTICE } from '../src/practice';

let failures = 0;
const fail = (m: string) => {
  failures++;
  console.error('FAIL', m);
};

let framesChecked = 0;
for (const def of Object.values(VIZ)) {
  const variants = def.variants?.map((v) => v.key) ?? [''];
  const inputs = [def.input?.default ?? ''];
  if (def.input?.random) for (let k = 0; k < 25; k++) inputs.push(def.input.random());
  for (const variant of variants) {
    const code = def.variants?.find((v) => v.key === variant)?.code ?? def.code ?? '';
    const lines = code.split('\n').length;
    for (const input of inputs) {
      let res;
      try {
        res = def.generate(input, variant);
      } catch (e) {
        fail(`${def.id}/${variant} generate threw on "${input}": ${(e as Error).message}`);
        continue;
      }
      if (res.error) {
        fail(`${def.id}/${variant} error on "${input}": ${res.error}`);
        continue;
      }
      if (!res.frames.length) fail(`${def.id}/${variant} no frames on "${input}"`);
      res.frames.forEach((f, idx) => {
        if (!(f.line >= 1 && f.line <= lines)) fail(`${def.id}/${variant} frame ${idx} line ${f.line} outside 1..${lines}`);
        if (!f.msg) fail(`${def.id}/${variant} frame ${idx} has no message`);
        try {
          renderToString(<def.Render f={f} ctx={res.ctx} />);
          framesChecked++;
        } catch (e) {
          fail(`${def.id}/${variant} render frame ${idx} on "${input}": ${(e as Error).message}`);
        }
      });
    }
  }
  // Bad input must give a friendly error, not a crash.
  if (def.input) {
    try {
      const r = def.generate('abc, ???', def.variants?.[0]?.key ?? '');
      if (!r.error && !r.frames.length) fail(`${def.id} bad input gave neither error nor frames`);
    } catch (e) {
      fail(`${def.id} threw on bad input: ${(e as Error).message}`);
    }
  }
}

for (const t of TOPICS) {
  if (!VIZ[t.viz]) fail(`${t.slug} points at missing visualiser ${t.viz}`);
  for (const p of t.problems) {
    if (p.approaches.length < 2) fail(`${t.slug}/${p.id} has fewer than 2 approaches`);
    const order = p.approaches.map((a) => ['brute', 'better', 'optimal'].indexOf(a.level));
    if (order.some((v, i) => i > 0 && v <= order[i - 1])) fail(`${t.slug}/${p.id} approaches out of order`);
    if (p.approaches[p.approaches.length - 1].level !== 'optimal') fail(`${t.slug}/${p.id} last approach is not optimal`);
  }
}

const ids = new Set<string>();
for (const p of PRACTICE) {
  if (ids.has(p.id)) fail(`duplicate practice id ${p.id}`);
  ids.add(p.id);
  if (!/^https:\/\//.test(p.url)) fail(`bad url ${p.id}`);
  if (p.topic && !TOPICS.some((t) => t.slug === p.topic)) fail(`${p.id} unknown topic ${p.topic}`);
}
console.log(`${PRACTICE.length} practice problems`);

const routes = ['/', '/cheatsheet', '/practice', '/practice?source=cses', '/nope', ...TOPICS.map((t) => `/t/${t.slug}`)];
for (const path of routes) {
  try {
    const html = renderToString(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="t/:slug" element={<TopicPage />} />
            <Route path="cheatsheet" element={<CheatSheet />} />
            <Route path="practice" element={<Practice />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    if (html.length < 500) fail(`${path} rendered almost nothing`);
  } catch (e) {
    fail(`${path} page render: ${(e as Error).message}`);
  }
}

const problems = TOPICS.reduce((s, t) => s + t.problems.length, 0);
console.log(`${Object.keys(VIZ).length} visualisers, ${framesChecked} frames rendered, ${TOPICS.length} topics, ${problems} problems, ${routes.length} pages.`);
if (failures) {
  console.error(`${failures} failure(s)`);
  process.exit(1);
}
console.log('All checks passed.');
