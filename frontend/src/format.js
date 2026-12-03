// Change CURRENCY / LOCALE here to localise every amount in the app.
const CURRENCY = 'ZAR';
const LOCALE = 'en-ZA';

const money = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: CURRENCY });
export const fmtMoney = (v) => (v == null ? '—' : money.format(Number(v)));

export const fmtDate = (v) =>
  v ? new Date(v).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export const fmtTime = (v) =>
  v ? new Date(v).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '—';

export const fmtDateTime = (v) => (v ? `${fmtDate(v)}, ${fmtTime(v)}` : '—');

export const ageOf = (dob) => {
  if (!dob) return '—';
  const d = new Date(dob);
  const now = new Date();
  let a = now.getFullYear() - d.getFullYear();
  if (now < new Date(now.getFullYear(), d.getMonth(), d.getDate())) a -= 1;
  return a;
};

export const sentence = (s) => (s ? s.charAt(0) + s.slice(1).toLowerCase() : '');
export const fullName = (p) => (p ? `${p.firstName} ${p.lastName}` : '—');
export const toInputDateTime = (v) => (v ? String(v).slice(0, 16) : '');
export const todayKey = () => new Date().toLocaleDateString('en-CA');
