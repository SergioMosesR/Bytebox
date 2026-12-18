import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Header from '../components/Header';

export default function MainLayout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="shell">
      <Header />
      <main>
        <Outlet />
      </main>
      <footer>
        <a href="https://sergiomoses.site/">Sergio Moses Riyanto</a>
        <span>Processed locally in your browser</span>
      </footer>
    </div>
  );
}
