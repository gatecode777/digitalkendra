import Icon from './Icon';

// Disabled buttons stay on screen: the entry was made by someone else, or can no longer change.
export default function RowActions({ onEdit, onDelete, disabled }) {
  return (
    <span style={{ display: 'inline-flex', gap: 8 }}>
      <button type="button" className="icon-btn-plain" onClick={onEdit} disabled={disabled} aria-label="Edit" title="Edit"><Icon name="edit" size={15} /></button>
      <button type="button" className="icon-btn-plain" onClick={onDelete} disabled={disabled} aria-label="Delete" title="Delete"><Icon name="trash" size={15} /></button>
    </span>
  );
}
