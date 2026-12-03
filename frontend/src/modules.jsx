import api from './api.js';
import { Badge } from './ui.jsx';
import { ageOf, fmtDate, fmtDateTime, fmtMoney, fullName } from './format.js';

export const ALL = ['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'ACCOUNTANT'];
const CLINICAL = ['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST'];
const ADMIN = ['ADMIN'];

export const patients = {
  key: 'patients', path: 'patients', title: 'Patients', singular: 'Patient', endpoint: '/patients',
  subtitle: 'Registration, contact details and medical history.',
  readRoles: ALL, writeRoles: CLINICAL, deleteRoles: ADMIN,
  deleteLabel: (r) => fullName(r),
  empty: { title: 'No patients registered', hint: 'Add the first patient to start booking appointments.' },
  columns: [
    { label: 'ID', key: 'patientNumber' },
    { label: 'Name', render: (r) => <strong>{fullName(r)}</strong> },
    { label: 'Age', render: (r) => ageOf(r.dateOfBirth) },
    { label: 'Gender', key: 'gender' },
    { label: 'Phone', key: 'phone' },
    { label: 'Blood group', key: 'bloodGroup' },
    { label: 'Insurance', key: 'insuranceProvider' },
  ],
  fields: [
    { name: 'firstName', label: 'First name', required: true },
    { name: 'lastName', label: 'Last name', required: true },
    { name: 'dateOfBirth', label: 'Date of birth', type: 'date', required: true },
    { name: 'gender', label: 'Gender', type: 'select', options: ['Female', 'Male', 'Other'] },
    { name: 'phone', label: 'Phone', type: 'tel', required: true },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'bloodGroup', label: 'Blood group', type: 'select', options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
    { name: 'address', label: 'Address', full: true },
    { name: 'insuranceProvider', label: 'Insurance provider' },
    { name: 'insuranceNumber', label: 'Membership number' },
    { name: 'medicalHistory', label: 'Medical history', type: 'textarea', full: true },
  ],
};

const patientLabel = (p) => `${fullName(p)} (${p.patientNumber})`;
const doctorLabel = (d) => `Dr ${fullName(d)}, ${d.specialization}`;

const setStatus = (value) => (r) => api.patch(`/appointments/${r.id}/status`, null, { params: { value } });

export const appointments = {
  key: 'appointments', path: 'appointments', title: 'Appointments', singular: 'Appointment', endpoint: '/appointments',
  subtitle: 'Book, reschedule and close out visits.',
  readRoles: ALL, writeRoles: CLINICAL, deleteRoles: ['ADMIN', 'RECEPTIONIST'],
  deleteLabel: (r) => `The appointment for ${fullName(r.patient)}`,
  empty: { title: 'No appointments booked', hint: 'Book an appointment for a registered patient.' },
  extraActions: [
    { label: 'Complete', done: 'Appointment completed', show: (r) => r.status === 'SCHEDULED', run: setStatus('COMPLETED') },
    { label: 'Cancel', done: 'Appointment cancelled', show: (r) => r.status === 'SCHEDULED', run: setStatus('CANCELLED') },
  ],
  columns: [
    { label: 'When', render: (r) => <strong>{fmtDateTime(r.appointmentTime)}</strong> },
    { label: 'Patient', render: (r) => fullName(r.patient) },
    { label: 'Doctor', render: (r) => `Dr ${fullName(r.doctor)}` },
    { label: 'Reason', key: 'reason' },
    { label: 'Status', render: (r) => <Badge value={r.status} /> },
  ],
  fields: [
    { name: 'patientId', label: 'Patient', type: 'ref', ref: 'patients', asId: true, required: true,
      from: (r) => r.patient?.id ?? '', display: patientLabel },
    { name: 'doctorId', label: 'Doctor', type: 'ref', ref: 'doctors', asId: true, required: true,
      from: (r) => r.doctor?.id ?? '', display: doctorLabel },
    { name: 'appointmentTime', label: 'Date and time', type: 'datetime-local', required: true, full: true,
      hint: 'The server rejects a time the doctor is already booked for.' },
    { name: 'reason', label: 'Reason for visit', required: true, full: true },
    { name: 'notes', label: 'Notes', type: 'textarea', full: true },
  ],
};

export const doctors = {
  key: 'doctors', path: 'doctors', title: 'Doctors', singular: 'Doctor', endpoint: '/doctors',
  subtitle: 'Specialisations, departments and availability.',
  readRoles: ALL, writeRoles: ADMIN,
  deleteLabel: (r) => `Dr ${fullName(r)}`,
  columns: [
    { label: 'Name', render: (r) => <strong>Dr {fullName(r)}</strong> },
    { label: 'Specialisation', key: 'specialization' },
    { label: 'Department', render: (r) => r.department?.name ?? '—' },
    { label: 'Phone', key: 'phone' },
    { label: 'Available', key: 'availableDays' },
  ],
  fields: [
    { name: 'firstName', label: 'First name', required: true },
    { name: 'lastName', label: 'Last name', required: true },
    { name: 'specialization', label: 'Specialisation', required: true },
    { name: 'department', label: 'Department', type: 'ref', ref: 'departments', display: (d) => d.name },
    { name: 'phone', label: 'Phone', type: 'tel' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'availableDays', label: 'Available days', full: true, hint: 'For example: Mon to Fri, 08:00 to 16:00' },
  ],
};

export const departments = {
  key: 'departments', path: 'departments', title: 'Departments', singular: 'Department', endpoint: '/departments',
  subtitle: 'How the hospital is organised.',
  readRoles: ALL, writeRoles: ADMIN,
  deleteLabel: (r) => r.name,
  columns: [
    { label: 'Department', render: (r) => <strong>{r.name}</strong> },
    { label: 'Head', key: 'headOfDepartment' },
    { label: 'Location', key: 'location' },
    { label: 'Description', key: 'description' },
  ],
  fields: [
    { name: 'name', label: 'Department name', required: true },
    { name: 'headOfDepartment', label: 'Head of department' },
    { name: 'location', label: 'Location', full: true },
    { name: 'description', label: 'Description', type: 'textarea', full: true },
  ],
};

export const inventory = {
  key: 'inventory', path: 'inventory', title: 'Inventory', singular: 'Item', endpoint: '/inventory',
  subtitle: 'Supplies, medication and equipment. Low stock is flagged.',
  readRoles: ['ADMIN', 'NURSE', 'DOCTOR', 'ACCOUNTANT'], writeRoles: ['ADMIN', 'NURSE'],
  deleteLabel: (r) => r.name,
  columns: [
    { label: 'Item', render: (r) => <strong>{r.name}</strong> },
    { label: 'Category', key: 'category' },
    { label: 'In stock', render: (r) => (
      <span>{r.quantity} {r.unit || ''} {r.lowStock && <Badge value="LOW" label="Reorder" />}</span>
    ) },
    { label: 'Reorder at', key: 'reorderLevel' },
    { label: 'Unit price', render: (r) => fmtMoney(r.unitPrice) },
    { label: 'Expires', render: (r) => fmtDate(r.expiryDate) },
  ],
  fields: [
    { name: 'name', label: 'Item name', required: true, full: true },
    { name: 'category', label: 'Category', required: true },
    { name: 'unit', label: 'Unit', hint: 'For example: boxes, vials' },
    { name: 'quantity', label: 'Quantity in stock', type: 'number', min: 0, required: true, default: 0 },
    { name: 'reorderLevel', label: 'Reorder level', type: 'number', min: 0, required: true, default: 10 },
    { name: 'unitPrice', label: 'Unit price', type: 'number', min: 0, step: '0.01' },
    { name: 'expiryDate', label: 'Expiry date', type: 'date' },
  ],
};

export const users = {
  key: 'users', path: 'users', title: 'Users', singular: 'User', endpoint: '/users',
  subtitle: 'Staff accounts and the role that decides what each person can do.',
  readRoles: ADMIN, writeRoles: ADMIN,
  deleteLabel: (r) => r.fullName,
  columns: [
    { label: 'Name', render: (r) => <strong>{r.fullName}</strong> },
    { label: 'Username', key: 'username' },
    { label: 'Email', key: 'email' },
    { label: 'Role', render: (r) => <Badge value={r.role} /> },
    { label: 'Status', render: (r) => <Badge value={r.enabled ? 'ACTIVE' : 'DISABLED'} /> },
  ],
  fields: [
    { name: 'fullName', label: 'Full name', required: true },
    { name: 'username', label: 'Username', required: true, readOnlyOnEdit: true },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'role', label: 'Role', type: 'select', required: true,
      options: [{ value: 'ADMIN', label: 'Administrator' }, { value: 'DOCTOR', label: 'Doctor' },
        { value: 'NURSE', label: 'Nurse' }, { value: 'RECEPTIONIST', label: 'Receptionist' },
        { value: 'ACCOUNTANT', label: 'Accountant' }] },
    { name: 'password', label: 'Password', type: 'password', createOnlyRequired: true, full: true,
      hint: 'At least 8 characters. Leave blank when editing to keep the current password.' },
    { name: 'enabled', label: 'Account is active', type: 'checkbox', default: true },
  ],
};
