import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import { ROUTES } from './routes.jsx';
import { Empty } from './ui.jsx';

function Protected({ children }) {
  const { session } = useAuth();
  return session ? children : <Navigate to="/login" replace />;
}

function Guard({ roles, children }) {
  const { session } = useAuth();
  return roles.includes(session.role) ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Protected><Layout /></Protected>}>
        {ROUTES.map((r) => (
          <Route key={r.path} index={r.path === ''} path={r.path === '' ? undefined : r.path}
                 element={<Guard roles={r.readRoles}>{r.element}</Guard>} />
        ))}
        <Route path="*" element={<Empty title="Page not found" hint="Use the menu to get back on track." />} />
      </Route>
    </Routes>
  );
}
