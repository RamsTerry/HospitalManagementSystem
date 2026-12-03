import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Badge, BarChart, Loading, PageHead } from '../ui.jsx';
import { fmtMoney, fmtTime, fullName, todayKey } from '../format.js';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

export default function Dashboard() {
  const { session } = useAuth();
  const [summary, setSummary] = useState(null);
  const [appts, setAppts] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/reports/summary'), api.get('/appointments')])
      .then(([s, a]) => { setSummary(s.data); setAppts(a.data); })
      .catch((e) => setError(errorMessage(e)));
  }, []);

  const role = session.role;
  const sees = (roles) => roles.includes(role);
  const today = appts
    .filter((a) => String(a.appointmentTime).slice(0, 10) === todayKey())
    .sort((a, b) => String(a.appointmentTime).localeCompare(String(b.appointmentTime)));

  const tiles = summary && [
    { label: 'Patients', value: summary.patients, to: '/patients' },
    { label: 'Appointments today', value: summary.appointmentsToday, to: '/appointments' },
    { label: 'Doctors', value: summary.doctors, to: '/doctors' },
    sees(['ADMIN', 'NURSE', 'DOCTOR', 'ACCOUNTANT']) && { label: 'Items low on stock', value: summary.lowStockItems, to: '/inventory', warn: summary.lowStockItems > 0 },
    sees(['ADMIN', 'ACCOUNTANT', 'RECEPTIONIST']) && { label: 'Outstanding balance', value: fmtMoney(summary.outstandingBalance), to: '/billing', warn: summary.unpaidInvoices > 0 },
  ].filter(Boolean);

  return (
    <>
      <PageHead title={greeting()} subtitle={new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} />
      {error && <div className="alert alert-error">{error}</div>}
      {!summary && !error ? <Loading /> : summary && (
        <>
          <div className="tiles">
            {tiles.map((t) => (
              <Link key={t.label} to={t.to} className={`tile${t.warn ? ' tile-warn' : ''}`}>
                <span className="tile-value">{t.value}</span>
                <span className="tile-label">{t.label}</span>
              </Link>
            ))}
          </div>

          <div className="dash-grid">
            <section className="panel schedule">
              <h2>Today's schedule</h2>
              {today.length === 0 ? (
                <p className="muted pad">No appointments today. <Link to="/appointments">Book one</Link>.</p>
              ) : (
                <ol className="timeline">
                  {today.map((a) => (
                    <li key={a.id}>
                      <time>{fmtTime(a.appointmentTime)}</time>
                      <div>
                        <strong>{fullName(a.patient)}</strong>
                        <span className="muted">with Dr {fullName(a.doctor)}, {a.reason}</span>
                      </div>
                      <Badge value={a.status} />
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section className="panel">
              <h2>Appointments, last 7 days</h2>
              <BarChart data={summary.appointmentsLast7Days.map((d) => ({
                label: new Date(d.date).toLocaleDateString('en-GB', { weekday: 'short' }), value: d.count }))} />
            </section>
          </div>
        </>
      )}
    </>
  );
}
