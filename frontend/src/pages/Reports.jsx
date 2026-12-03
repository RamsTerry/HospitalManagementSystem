import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api.js';
import { Badge, BarChart, Loading, PageHead } from '../ui.jsx';
import { fmtMoney } from '../format.js';

const compact = (v) => (v >= 1000 ? `${Math.round(v / 100) / 10}k` : String(v));

export default function Reports() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api.get('/reports/summary').then((r) => setS(r.data)).catch((e) => setError(errorMessage(e)));
  }, []);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!s) return <Loading />;

  const statusTotal = Math.max(1, Object.values(s.appointmentsByStatus).reduce((a, b) => a + b, 0));

  return (
    <>
      <PageHead title="Reports" subtitle="Revenue, collections and appointment activity." />
      <div className="tiles">
        <div className="tile"><span className="tile-value">{fmtMoney(s.totalRevenue)}</span><span className="tile-label">Collected to date</span></div>
        <div className="tile tile-warn"><span className="tile-value">{fmtMoney(s.outstandingBalance)}</span><span className="tile-label">Outstanding balance</span></div>
        <div className="tile"><span className="tile-value">{s.unpaidInvoices}</span><span className="tile-label">Invoices not fully paid</span></div>
        <div className="tile"><span className="tile-value">{s.patients}</span><span className="tile-label">Registered patients</span></div>
      </div>
      <div className="dash-grid">
        <section className="panel">
          <h2>Payments received by month</h2>
          <BarChart tone="green" format={compact}
                    data={s.revenueByMonth.map((m) => ({
                      label: new Date(`${m.month}-01`).toLocaleDateString('en-GB', { month: 'short' }),
                      value: Number(m.amount) }))} />
        </section>
        <section className="panel">
          <h2>Appointments by status</h2>
          <ul className="meters">
            {Object.entries(s.appointmentsByStatus).map(([k, v]) => (
              <li key={k}>
                <div className="meter-head"><Badge value={k} /><strong>{v}</strong></div>
                <div className="meter"><div style={{ width: `${(v / statusTotal) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
