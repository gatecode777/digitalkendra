import { useState } from 'react';
import Modal from './Modal';

// A popup form that starts with the row's current values. onSave returns an error message, or ''.
export default function EditModal({ title, fields, values, onSave, onClose }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError('');
    const failed = await onSave(data);
    if (failed) { setError(failed); setBusy(false); }
  }

  return (
    <Modal onClose={onClose}>
      <form className="a-pan-card" onSubmit={submit}>
        <h2 className="a-pan-title">{title}</h2>
        {fields.map(({ key, label, options, multiline, radio, full, ...props }) => (
          <div className="a-field" key={key}>
            <label htmlFor={`edit-${key}`}>{label} {props.required && <span className="a-req">*</span>}</label>
            {options ? (
              <select id={`edit-${key}`} name={key} required={props.required} defaultValue={values[key] || ''}>
                <option value="">Select {label}</option>
                {options.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : multiline ? (
              <textarea id={`edit-${key}`} name={key} rows={5} defaultValue={values[key]} {...props} />
            ) : (
              <input id={`edit-${key}`} name={key} defaultValue={values[key]} {...props} />
            )}
          </div>
        ))}
        {error && <p className="a-pan-error" role="alert">{error}</p>}
        <button type="submit" className="btn block" disabled={busy}>{busy ? 'Saving...' : 'Save Changes'}</button>
        <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
      </form>
    </Modal>
  );
}
