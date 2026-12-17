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
import { AI_BY_SLUG, AI_TOPICS, AI_VIZ_MAP, ROLE_PATHS } from '../src/ai';
import { EXTRA_QA } from '../src/ai/extra';
import { AiHome } from '../src/pages/AiHome';
import { AiTopicPage } from '../src/pages/AiTopicPage';
import { AiQuestions } from '../src/pages/AiQuestions';
import { LessonPage } from '../src/pages/LessonPage';
import { LESSONS } from '../src/practice/lessons';

let failures = 0;
const fail = (m: string) => {
  failures++;
  console.error('FAIL', m);
};

let framesChecked = 0;
for (const def of [...Object.values(VIZ), ...Object.values(AI_VIZ_MAP)]) {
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

const lessonIds = new Set<string>();
for (const l of LESSONS) {
  if (lessonIds.has(l.id)) fail(`duplicate lesson ${l.id}`);
  lessonIds.add(l.id);
  if (!ids.has(l.id)) fail(`lesson ${l.id} has no practice item`);
  if (l.viz && !VIZ[l.viz]) fail(`lesson ${l.id} points at missing visualiser ${l.viz}`);
  if (!l.approaches.length) fail(`lesson ${l.id} has no approaches`);
  if (l.approaches[l.approaches.length - 1].level !== 'optimal') fail(`lesson ${l.id} last approach is not optimal`);
  if (!l.dryRun.steps.length) fail(`lesson ${l.id} has an empty dry run`);
  if (!l.edgeCases.length) fail(`lesson ${l.id} has no edge cases`);
  if (!l.related.length) fail(`lesson ${l.id} has no related problems`);
  if (!l.pattern.signals.length) fail(`lesson ${l.id} has no pattern signals`);
  for (const r of l.related) {
    if (r.startsWith('/t/')) {
      if (!TOPICS.some((t) => `/t/${t.slug}` === r.split('#')[0])) fail(`lesson ${l.id} related topic ${r} missing`);
    } else if (!ids.has(r)) fail(`lesson ${l.id} related ${r} missing`);
  }
}
console.log(`${LESSONS.length} lessons`);

const aiSlugs = new Set<string>();
for (const t of AI_TOPICS) {
  if (aiSlugs.has(t.slug)) fail(`duplicate AI topic ${t.slug}`);
  aiSlugs.add(t.slug);
  if (t.viz && !AI_VIZ_MAP[t.viz]) fail(`AI topic ${t.slug} points at missing visualiser ${t.viz}`);
  if (t.qa.length < 5) fail(`AI topic ${t.slug} has only ${t.qa.length} questions`);
  for (const r of t.reading) if (!/^https?:\/\//.test(r.url)) fail(`AI topic ${t.slug} bad link ${r.url}`);
}
for (const k of Object.keys(EXTRA_QA)) if (!AI_BY_SLUG[k]) fail(`extra questions for unknown AI topic ${k}`);
for (const r of ROLE_PATHS) for (const st of r.steps) if (!AI_BY_SLUG[st.slug]) fail(`role path ${r.id} points at unknown AI topic ${st.slug}`);
if (new Set(AI_TOPICS.map((t) => t.slug)).size !== AI_TOPICS.length) fail('duplicate AI topic slug');
console.log(`${AI_TOPICS.length} AI topics, ${AI_TOPICS.reduce((s, t) => s + t.qa.length, 0)} questions, ${Object.keys(AI_VIZ_MAP).length} AI visualisers`);

const routes = ['/', '/cheatsheet', '/practice', '/practice?source=cses', '/practice?show=all', '/practice/cses-unknown', '/nope', '/ai', '/ai/questions', '/ai/questions?mode=mock', ...TOPICS.map((t) => `/t/${t.slug}`), ...AI_TOPICS.map((t) => `/ai/${t.slug}`), ...LESSONS.map((l) => `/practice/${l.id}`)];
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
            <Route path="practice/:id" element={<LessonPage />} />
            <Route path="ai" element={<AiHome />} />
            <Route path="ai/questions" element={<AiQuestions />} />
            <Route path="ai/:slug" element={<AiTopicPage />} />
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
console.log(`${Object.keys(VIZ).length + Object.keys(AI_VIZ_MAP).length} visualisers, ${framesChecked} frames rendered, ${TOPICS.length} topics, ${problems} problems, ${routes.length} pages.`);
if (failures) {
  console.error(`${failures} failure(s)`);
  process.exit(1);
}
console.log('All checks passed.');
