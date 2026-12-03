import { useCallback, useEffect, useMemo, useState } from 'react';
import api, { errorMessage } from '../api.js';
import { Badge, Empty, Icon, Loading, Modal, PageHead, useToast } from '../ui.jsx';
import { fmtDate, fmtDateTime, fmtMoney, fullName } from '../format.js';

const METHODS = ['Cash', 'Card', 'EFT', 'Medical aid'];
const blankItem = () => ({ description: '', quantity: 1, unitPrice: '' });

function NewInvoice({ patients, onClose, onSaved }) {
  const [patientId, setPatientId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [insurance, setInsurance] = useState('');
  const [items, setItems] = useState([blankItem()]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const total = items.reduce((t, i) => t + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0), 0);
  const setItem = (idx, k, v) => setItems((l) => l.map((it, i) => (i === idx ? { ...it, [k]: v } : it)));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/billing', {
        patientId: Number(patientId), dueDate,
        insuranceCovered: insurance === '' ? 0 : Number(insurance),
        items: items.map((i) => ({ description: i.description, quantity: Number(i.quantity), unitPrice: Number(i.unitPrice) })),
      });
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="New invoice" onClose={onClose} wide>
      <form onSubmit={submit}>
        <div className="form-grid">
          <div className="field full">
            <label htmlFor="inv-patient">Patient *</label>
            <select id="inv-patient" value={patientId} required onChange={(e) => setPatientId(e.target.value)}>
              <option value="">Select…</option>
              {patients.map((p) => <option key={p.id} value={p.id}>{fullName(p)} ({p.patientNumber})</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="inv-due">Due date *</label>
            <input id="inv-due" type="date" value={dueDate} required onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="inv-ins">Covered by insurance</label>
            <input id="inv-ins" type="number" min="0" step="0.01" value={insurance} onChange={(e) => setInsurance(e.target.value)} />
          </div>
        </div>

        <h3 className="sub">Line items</h3>
        {items.map((it, idx) => (
          <div className="line" key={idx}>
            <input aria-label="Description" placeholder="Description" value={it.description} required
                   onChange={(e) => setItem(idx, 'description', e.target.value)} />
            <input aria-label="Quantity" type="number" min="1" value={it.quantity} required
                   onChange={(e) => setItem(idx, 'quantity', e.target.value)} />
            <input aria-label="Unit price" type="number" min="0" step="0.01" placeholder="Unit price" value={it.unitPrice} required
                   onChange={(e) => setItem(idx, 'unitPrice', e.target.value)} />
            <button type="button" className="icon-btn icon-danger" aria-label="Remove line" disabled={items.length === 1}
                    onClick={() => setItems((l) => l.filter((_, i) => i !== idx))}><Icon name="x" /></button>
          </div>
        ))}
        <button type="button" className="btn btn-small" onClick={() => setItems((l) => [...l, blankItem()])}>
          <Icon name="plus" size={14} /> Add line
        </button>
        <p className="total">Invoice total <strong>{fmtMoney(total)}</strong></p>

        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <footer className="modal-foot">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Creating…' : 'Create invoice'}</button>
        </footer>
      </form>
    </Modal>
  );
}

function Payment({ invoice, onClose, onSaved }) {
  const [amount, setAmount] = useState(String(Number(invoice.balance)));
  const [method, setMethod] = useState('Card');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post(`/billing/${invoice.id}/payments`, { amount: Number(amount), method });
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={`Record payment for ${invoice.invoiceNumber}`} onClose={onClose}>
      <form onSubmit={submit}>
        <p className="muted">Balance due {fmtMoney(invoice.balance)}</p>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="pay-amt">Amount *</label>
            <input id="pay-amt" type="number" min="0.01" step="0.01" value={amount} required onChange={(e) => setAmount(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="pay-m">Method *</label>
            <select id="pay-m" value={method} onChange={(e) => setMethod(e.target.value)}>
              {METHODS.map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
        </div>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <footer className="modal-foot">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Record payment'}</button>
        </footer>
      </form>
    </Modal>
  );
}

function Details({ invoice, onClose }) {
  const [pays, setPays] = useState(null);
  useEffect(() => {
    api.get(`/billing/${invoice.id}/payments`).then((r) => setPays(r.data)).catch(() => setPays([]));
  }, [invoice.id]);

  return (
    <Modal title={`${invoice.invoiceNumber}, ${fullName(invoice.patient)}`} onClose={onClose} wide>
      <div className="table-wrap flat">
        <table className="table">
          <thead><tr><th>Item</th><th>Qty</th><th>Unit price</th><th>Line total</th></tr></thead>
          <tbody>
            {invoice.items.map((i, idx) => (
              <tr key={idx}>
                <td data-label="Item">{i.description}</td><td data-label="Qty">{i.quantity}</td>
                <td data-label="Unit price">{fmtMoney(i.unitPrice)}</td><td data-label="Line total">{fmtMoney(i.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="sums">
        <div><dt>Total</dt><dd>{fmtMoney(invoice.totalAmount)}</dd></div>
        <div><dt>Insurance</dt><dd>{fmtMoney(invoice.insuranceCovered)}</dd></div>
        <div><dt>Paid</dt><dd>{fmtMoney(invoice.paidAmount)}</dd></div>
        <div className="sum-due"><dt>Balance due</dt><dd>{fmtMoney(invoice.balance)}</dd></div>
      </dl>
      <h3 className="sub">Payments</h3>
      {pays === null ? <Loading /> : pays.length === 0 ? <p className="muted">No payments recorded.</p> : (
        <ul className="paylist">
          {pays.map((p) => <li key={p.id}><span>{fmtDateTime(p.paidAt)}, {p.method}</span><strong>{fmtMoney(p.amount)}</strong></li>)}
        </ul>
      )}
    </Modal>
  );
}

export default function Billing() {
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [patients, setPatients] = useState([]);
  const [q, setQ] = useState('');
  const [modal, setModal] = useState(null); // { type, invoice }
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api.get('/billing').then((r) => { setRows(r.data); setError(''); })
      .catch((e) => { setRows([]); setError(errorMessage(e)); });
  }, []);
  useEffect(() => {
    load();
    api.get('/patients').then((r) => setPatients(r.data)).catch(() => {});
  }, [load]);

  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    return (rows || []).filter((r) => !n || `${r.invoiceNumber} ${fullName(r.patient)} ${r.status}`.toLowerCase().includes(n));
  }, [rows, q]);

  const done = (msg) => { setModal(null); toast(msg); load(); };

  return (
    <>
      <PageHead title="Billing" subtitle="Invoices, insurance cover and payments.">
        <div className="search">
          <Icon name="search" size={16} />
          <input type="search" placeholder="Search invoices" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search invoices" />
        </div>
        <button className="btn btn-primary" onClick={() => setModal({ type: 'new' })}>
          <Icon name="plus" size={16} /> New invoice
        </button>
      </PageHead>
      {error && <div className="alert alert-error">{error}</div>}
      {rows === null ? <Loading /> : shown.length === 0 ? (
        <Empty title={q ? 'No matches' : 'No invoices yet'} hint={q ? 'Try a different search.' : 'Create an invoice for a patient to start billing.'} />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr>
              <th>Invoice</th><th>Patient</th><th>Due</th><th>Total</th><th>Balance</th><th>Status</th>
              <th className="col-actions"><span className="sr-only">Actions</span></th>
            </tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td data-label="Invoice"><strong>{r.invoiceNumber}</strong></td>
                  <td data-label="Patient">{fullName(r.patient)}</td>
                  <td data-label="Due">{fmtDate(r.dueDate)}</td>
                  <td data-label="Total">{fmtMoney(r.totalAmount)}</td>
                  <td data-label="Balance">{fmtMoney(r.balance)}</td>
                  <td data-label="Status"><Badge value={r.status} /></td>
                  <td className="col-actions" data-label="Actions">
                    <div className="row-actions">
                      {Number(r.balance) > 0 && (
                        <button className="btn btn-small" onClick={() => setModal({ type: 'pay', invoice: r })}>Record payment</button>
                      )}
                      <button className="icon-btn" aria-label="View invoice" onClick={() => setModal({ type: 'view', invoice: r })}><Icon name="eye" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {modal?.type === 'new' && <NewInvoice patients={patients} onClose={() => setModal(null)} onSaved={() => done('Invoice created')} />}
      {modal?.type === 'pay' && <Payment invoice={modal.invoice} onClose={() => setModal(null)} onSaved={() => done('Payment recorded')} />}
      {modal?.type === 'view' && <Details invoice={modal.invoice} onClose={() => setModal(null)} />}
    </>
  );
}
