import ResourcePage from './ResourcePage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Billing from './pages/Billing.jsx';
import Reports from './pages/Reports.jsx';
import { ALL, appointments, departments, doctors, inventory, patients, users } from './modules.jsx';

const page = (cfg) => ({
  path: cfg.path, title: cfg.title, icon: cfg.key, readRoles: cfg.readRoles,
  element: <ResourcePage key={cfg.key} cfg={cfg} />,
});

export const ROUTES = [
  { path: '', title: 'Dashboard', icon: 'dashboard', readRoles: ALL, element: <Dashboard /> },
  page(patients),
  page(appointments),
  page(doctors),
  page(departments),
  { path: 'billing', title: 'Billing', icon: 'billing', readRoles: ['ADMIN', 'ACCOUNTANT', 'RECEPTIONIST'], element: <Billing /> },
  page(inventory),
  { path: 'reports', title: 'Reports', icon: 'reports', readRoles: ['ADMIN', 'ACCOUNTANT'], element: <Reports /> },
  page(users),
];
