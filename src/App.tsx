import { Routes, Route } from 'react-router-dom';

import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import ToolPage from './pages/ToolPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />

        <Route
          path="tools/:toolId"
          element={<ToolPage />}
        />

        <Route
          path="*"
          element={<h1>Page not found</h1>}
        />
      </Route>
    </Routes>
  );
}