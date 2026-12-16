import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { TopicPage } from './pages/TopicPage';
import { CheatSheet } from './pages/CheatSheet';
import { NotFound } from './pages/NotFound';
import { Practice } from './pages/Practice';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="t/:slug" element={<TopicPage />} />
          <Route path="cheatsheet" element={<CheatSheet />} />
          <Route path="practice" element={<Practice />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
