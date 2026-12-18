import { useEffect, useRef } from 'react';
import { ArrowUpRight, ChevronDown, LayoutGrid } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { tools } from '../config/tools';

export default function Header() {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function close(event: Event) {
      if (menu.current && !menu.current.contains(event.target as Node))
        menu.current.open = false;
    }
    document.addEventListener('pointerdown', close);
    document.addEventListener('focusin', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('focusin', close);
    };
  }, []);
  return (
    <header className="site-head">
      <Link to="/" className="brand">
        <img src="/brand/route.svg" alt="" />
        ByteBox
      </Link>
      <details
        ref={menu}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.currentTarget.open = false;
            e.currentTarget.querySelector('summary')?.focus();
          }
        }}
      >
        <summary>
          Tools <ChevronDown size={16} />
        </summary>
        <nav
          aria-label="Tools"
          onClick={() => {
            if (menu.current) menu.current.open = false;
          }}
        >
          <NavLink end to="/">
            <LayoutGrid size={18} /> All tools
          </NavLink>
          {tools.map((tool) => (
            <NavLink key={tool.id} to={tool.path}>
              <tool.icon size={18} />
              {tool.name}
            </NavLink>
          ))}
        </nav>
      </details>
      <a className="portfolio" href="https://sergiomoses.site/">
        Portfolio <ArrowUpRight size={17} />
      </a>
    </header>
  );
}
