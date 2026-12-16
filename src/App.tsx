import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { TopicPage } from './pages/TopicPage';
import { CheatSheet } from './pages/CheatSheet';
import { NotFound } from './pages/NotFound';

const Practice = lazy(() => import('./pages/Practice').then((m) => ({ default: m.Practice })));
const LessonPage = lazy(() => import('./pages/LessonPage').then((m) => ({ default: m.LessonPage })));
const AiHome = lazy(() => import('./pages/AiHome').then((m) => ({ default: m.AiHome })));
const AiTopicPage = lazy(() => import('./pages/AiTopicPage').then((m) => ({ default: m.AiTopicPage })));
const AiQuestions = lazy(() => import('./pages/AiQuestions').then((m) => ({ default: m.AiQuestions })));

const wrap = (el: React.ReactNode) => <Suspense fallback={<div className="page loading">Loading…</div>}>{el}</Suspense>;

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="t/:slug" element={<TopicPage />} />
          <Route path="cheatsheet" element={<CheatSheet />} />
          <Route path="practice" element={wrap(<Practice />)} />
          <Route path="practice/:id" element={wrap(<LessonPage />)} />
          <Route path="ai" element={wrap(<AiHome />)} />
          <Route path="ai/questions" element={wrap(<AiQuestions />)} />
          <Route path="ai/:slug" element={wrap(<AiTopicPage />)} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
