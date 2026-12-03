import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { errorMessage } from '../api.js';

const DEMO = [
  ['Admin', 'admin', 'Admin@123'], ['Doctor', 'doctor', 'Doctor@123'], ['Nurse', 'nurse', 'Nurse@123'],
  ['Reception', 'reception', 'Reception@123'], ['Accounts', 'accounts', 'Accounts@123'],
];

export default function Login() {
  const { session, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (session) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(username.trim(), password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <section className="login-brand">
        <div className="brand"><span className="brand-mark">+</span> CareDesk</div>
        <h1>Patients, appointments and billing in one calm place.</h1>
        <p>Front desk, wards and accounts work from the same record, so nobody re-types what someone else already entered.</p>
      </section>
      <section className="login-form">
        <form onSubmit={submit}>
          <h2>Sign in</h2>
          <div className="field">
            <label htmlFor="u">Username</label>
            <input id="u" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required autoFocus />
          </div>
          <div className="field">
            <label htmlFor="p">Password</label>
            <input id="p" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          </div>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          {import.meta.env.DEV && (
            <div className="demo">
              <span className="muted">Development accounts, tap to fill:</span>
              <div className="chips">
                {DEMO.map(([label, u, p]) => (
                  <button type="button" key={u} className="chip" onClick={() => { setUsername(u); setPassword(p); }}>{label}</button>
                ))}
              </div>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
