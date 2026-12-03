import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { sentence } from './format.js';

const PATHS = {
  dashboard: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  patients: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  doctors: 'M12 8v8 M8 12h8 M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z',
  departments: 'M3 21h18 M5 21V7l7-4 7 4v14 M9 21v-6h6v6',
  appointments: 'M3 5h18v16H3z M3 10h18 M8 3v4 M16 3v4',
  billing: 'M2 6h20v12H2z M2 10h20 M6 15h4',
  inventory: 'M21 8l-9-5-9 5v8l9 5 9-5z M3 8l9 5 9-5 M12 13v8',
  reports: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',
  users: 'M17 21v-2a4 4 0 0 0-3-3.9 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2 M16 3.1a4 4 0 0 1 0 7.8',
  logout: 'M9 21H5V3h4 M16 17l5-5-5-5 M21 12H9',
  menu: 'M3 6h18 M3 12h18 M3 18h18',
  plus: 'M12 5v14 M5 12h14',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3',
  edit: 'M12 20h9 M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  trash: 'M3 6h18 M8 6V4h8v2 M6 6l1 14h10l1-14',
  x: 'M18 6L6 18 M6 6l12 12',
  check: 'M20 6L9 17l-5-5',
  eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
};

export function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

const TONES = {
  SCHEDULED: 'info', COMPLETED: 'ok', CANCELLED: 'muted',
  UNPAID: 'danger', PARTIAL: 'warn', PAID: 'ok',
  ADMIN: 'info', DOCTOR: 'ok', NURSE: 'teal', RECEPTIONIST: 'warn', ACCOUNTANT: 'muted',
  LOW: 'danger', OK: 'ok', ACTIVE: 'ok', DISABLED: 'muted',
};

export const Badge = ({ value, label }) => (
  <span className={`badge badge-${TONES[value] || 'muted'}`}>{label ?? sentence(value)}</span>
);

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal${wide ? ' modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        </header>
        {children}
      </div>
    </div>
  );
}

export function PageHead({ title, subtitle, children }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      <div className="page-actions">{children}</div>
    </div>
  );
}

export const Empty = ({ title, hint, children }) => (
  <div className="empty">
    <strong>{title}</strong>
    {hint && <p className="muted">{hint}</p>}
    {children}
  </div>
);

export const Loading = () => <div className="loading" role="status">Loading…</div>;

/** Simple accessible vertical bar chart. data: [{ label, value }] */
export function BarChart({ data, format = (v) => v, tone = 'teal' }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="bars" role="img" aria-label={data.map((d) => `${d.label}: ${format(d.value)}`).join(', ')}>
      {data.map((d) => (
        <div className="bar-col" key={d.label}>
          <span className="bar-val">{format(d.value)}</span>
          <div className="bar-track">
            <div className={`bar bar-${tone}`} style={{ height: `${(d.value / max) * 100}%` }} />
          </div>
          <span className="bar-label">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((message, type = 'ok') => {
    const id = Math.random();
    setItems((l) => [...l, { id, message, type }]);
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), 4500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>{t.message}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
