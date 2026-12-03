import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { Icon } from '../ui.jsx';
import { ROUTES } from '../routes.jsx';
import { sentence } from '../format.js';

const initials = (name) => name.split(' ').filter(Boolean).slice(0, 2).map((s) => s[0]).join('').toUpperCase();

export default function Layout() {
  const { session, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  const items = ROUTES.filter((r) => r.readRoles.includes(session.role));

  return (
    <div className="shell">
      <aside className={`sidebar${open ? ' open' : ''}`} aria-label="Main navigation">
        <div className="brand"><span className="brand-mark">+</span> CareDesk</div>
        <nav>
          {items.map((r) => (
            <NavLink key={r.path} to={`/${r.path}`} end={r.path === ''} className="nav-link">
              <Icon name={r.icon} /> {r.title}
            </NavLink>
          ))}
        </nav>
        <div className="me">
          <span className="avatar" aria-hidden="true">{initials(session.fullName)}</span>
          <div className="me-text">
            <strong>{session.fullName}</strong>
            <span>{sentence(session.role)}</span>
          </div>
          <button className="icon-btn on-dark" onClick={logout} aria-label="Sign out"><Icon name="logout" /></button>
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <div className="main">
        <header className="topbar">
          <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Icon name="menu" size={22} /></button>
          <span className="topbar-title">CareDesk</span>
        </header>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  );
}
