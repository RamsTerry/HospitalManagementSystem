import { useCallback, useEffect, useMemo, useState } from 'react';
import api, { errorMessage } from './api.js';
import { useAuth } from './auth.jsx';
import { Empty, Icon, Loading, Modal, PageHead, useToast } from './ui.jsx';
import { toInputDateTime } from './format.js';

function initialForm(cfg, row) {
  const f = {};
  cfg.fields.forEach((field) => {
    if (row) {
      if (field.from) f[field.name] = field.from(row);
      else if (field.type === 'ref') f[field.name] = row[field.name]?.id ?? '';
      else if (field.type === 'datetime-local') f[field.name] = toInputDateTime(row[field.name]);
      else f[field.name] = row[field.name] ?? '';
    } else {
      f[field.name] = field.default ?? (field.type === 'checkbox' ? false : '');
    }
  });
  return f;
}

function buildPayload(cfg, form) {
  const out = {};
  cfg.fields.forEach((f) => {
    const v = form[f.name];
    if (f.type === 'ref') out[f.name] = v === '' ? null : f.asId ? Number(v) : { id: Number(v) };
    else if (f.type === 'number') out[f.name] = v === '' ? null : Number(v);
    else if (f.type === 'checkbox') out[f.name] = !!v;
    else out[f.name] = v === '' ? null : v;
  });
  return out;
}

function Field({ f, value, onChange, refs, editing }) {
  const id = `f-${f.name}`;
  const required = f.required || (f.createOnlyRequired && !editing);
  let control;
  if (f.type === 'textarea') {
    control = <textarea id={id} rows={3} value={value} onChange={(e) => onChange(e.target.value)} />;
  } else if (f.type === 'select') {
    control = (
      <select id={id} value={value} required={required} onChange={(e) => onChange(e.target.value)}>
        <option value="">Select…</option>
        {f.options.map((o) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
      </select>
    );
  } else if (f.type === 'ref') {
    const list = refs[f.ref] || [];
    control = (
      <select id={id} value={value} required={required} onChange={(e) => onChange(e.target.value)}>
        <option value="">{list.length ? 'Select…' : 'Loading…'}</option>
        {list.map((o) => <option key={o.id} value={o.id}>{f.display(o)}</option>)}
      </select>
    );
  } else if (f.type === 'checkbox') {
    return (
      <label className="check full" htmlFor={id}>
        <input id={id} type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
        {f.label}
      </label>
    );
  } else {
    control = (
      <input id={id} type={f.type || 'text'} value={value} required={required}
             disabled={f.readOnlyOnEdit && editing} min={f.min} step={f.step} autoComplete="off"
             onChange={(e) => onChange(e.target.value)} />
    );
  }
  return (
    <div className={`field${f.full ? ' full' : ''}`}>
      <label htmlFor={id}>{f.label}{required && <span aria-hidden="true"> *</span>}</label>
      {control}
      {f.hint && <small className="muted">{f.hint}</small>}
    </div>
  );
}

export default function ResourcePage({ cfg }) {
  const { session } = useAuth();
  const toast = useToast();
  const role = session.role;
  const canWrite = cfg.writeRoles.includes(role);
  const canDelete = (cfg.deleteRoles || cfg.writeRoles).includes(role);

  const [rows, setRows] = useState(null);
  const [refs, setRefs] = useState({});
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null); // { row } — row null means "new"
  const [form, setForm] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [loadError, setLoadError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(cfg.endpoint);
      setRows(data);
      setLoadError('');
    } catch (e) {
      setRows([]);
      setLoadError(errorMessage(e));
    }
  }, [cfg.endpoint]);

  useEffect(() => {
    load();
    const names = [...new Set(cfg.fields.filter((f) => f.type === 'ref').map((f) => f.ref))];
    names.forEach(async (n) => {
      try {
        const { data } = await api.get(`/${n}`);
        setRefs((r) => ({ ...r, [n]: data }));
      } catch { /* dropdown stays empty; the server message appears on save */ }
    });
  }, [cfg, load]);

  const shown = useMemo(() => {
    if (!rows) return [];
    const needle = q.trim().toLowerCase();
    return needle ? rows.filter((r) => JSON.stringify(r).toLowerCase().includes(needle)) : rows;
  }, [rows, q]);

  const openForm = (row) => {
    setEditing({ row });
    setForm(initialForm(cfg, row));
    setFormError('');
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = buildPayload(cfg, form);
      if (editing.row) await api.put(`${cfg.endpoint}/${editing.row.id}`, payload);
      else await api.post(cfg.endpoint, payload);
      toast(editing.row ? `${cfg.singular} updated` : `${cfg.singular} added`);
      setEditing(null);
      load();
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    try {
      await api.delete(`${cfg.endpoint}/${deleting.id}`);
      toast(`${cfg.singular} deleted`);
      setDeleting(null);
      load();
    } catch (err) {
      toast(errorMessage(err), 'error');
      setDeleting(null);
    }
  };

  const runAction = async (action, row) => {
    try {
      await action.run(row);
      toast(action.done);
      load();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };

  const actions = (cfg.extraActions || []);

  return (
    <>
      <PageHead title={cfg.title} subtitle={cfg.subtitle}>
        <div className="search">
          <Icon name="search" size={16} />
          <input type="search" placeholder={`Search ${cfg.title.toLowerCase()}`} value={q}
                 onChange={(e) => setQ(e.target.value)} aria-label={`Search ${cfg.title.toLowerCase()}`} />
        </div>
        {canWrite && (
          <button className="btn btn-primary" onClick={() => openForm(null)}>
            <Icon name="plus" size={16} /> Add {cfg.singular.toLowerCase()}
          </button>
        )}
      </PageHead>

      {loadError && <div className="alert alert-error">{loadError}</div>}

      {rows === null ? <Loading /> : shown.length === 0 ? (
        <Empty title={q ? 'No matches' : cfg.empty?.title || `No ${cfg.title.toLowerCase()} yet`}
               hint={q ? 'Try a different search.' : cfg.empty?.hint} />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                {cfg.columns.map((c) => <th key={c.label}>{c.label}</th>)}
                {(canWrite || canDelete || actions.length > 0) && <th className="col-actions"><span className="sr-only">Actions</span></th>}
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  {cfg.columns.map((c) => (
                    <td key={c.label} data-label={c.label}>{c.render ? c.render(r) : (r[c.key] ?? '—')}</td>
                  ))}
                  {(canWrite || canDelete || actions.length > 0) && (
                    <td className="col-actions" data-label="Actions">
                      <div className="row-actions">
                        {actions.filter((a) => a.show(r) && (!a.roles || a.roles.includes(role))).map((a) => (
                          <button key={a.label} className="btn btn-small" onClick={() => runAction(a, r)}>{a.label}</button>
                        ))}
                        {canWrite && (
                          <button className="icon-btn" onClick={() => openForm(r)} aria-label="Edit"><Icon name="edit" /></button>
                        )}
                        {canDelete && (
                          <button className="icon-btn icon-danger" onClick={() => setDeleting(r)} aria-label="Delete"><Icon name="trash" /></button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <Modal title={editing.row ? `Edit ${cfg.singular.toLowerCase()}` : `Add ${cfg.singular.toLowerCase()}`} onClose={() => setEditing(null)}>
          <form onSubmit={save}>
            <div className="form-grid">
              {cfg.fields.map((f) => (
                <Field key={f.name} f={f} value={form[f.name]} refs={refs} editing={!!editing.row}
                       onChange={(v) => setForm((s) => ({ ...s, [f.name]: v }))} />
              ))}
            </div>
            {formError && <div className="alert alert-error" role="alert">{formError}</div>}
            <footer className="modal-foot">
              <button type="button" className="btn" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : editing.row ? 'Save changes' : `Add ${cfg.singular.toLowerCase()}`}
              </button>
            </footer>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title={`Delete ${cfg.singular.toLowerCase()}?`} onClose={() => setDeleting(null)}>
          <p>{cfg.deleteLabel ? cfg.deleteLabel(deleting) : 'This record'} will be removed permanently.</p>
          <footer className="modal-foot">
            <button className="btn" onClick={() => setDeleting(null)}>Keep it</button>
            <button className="btn btn-danger" onClick={remove}>Delete {cfg.singular.toLowerCase()}</button>
          </footer>
        </Modal>
      )}
    </>
  );
}
