import { Box, LayoutGrid } from 'lucide-react';
import { NavLink } from 'react-router-dom';

import { tools } from '../config/tools';

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <Box size={26} />
        <span>ByteBox</span>
      </div>

      <nav className="navigation">
        <span className="nav-label">Workspace</span>

        <NavLink to="/" end>
          <LayoutGrid size={18} />
          Overview
        </NavLink>

        <span className="nav-label">
          Developer Tools
        </span>

        {tools.map((tool) => {
          const Icon = tool.icon;

          return (
            <NavLink key={tool.id} to={tool.path}>
              <Icon size={18} />
              {tool.name}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}