import Icon from './Icon';

export default function RowActions({ onEdit, onDelete }) {
  return (
    <span style={{ display: 'inline-flex', gap: 8 }}>
      <button type="button" className="icon-btn-plain" onClick={onEdit} aria-label="Edit" title="Edit"><Icon name="edit" size={15} /></button>
      <button type="button" className="icon-btn-plain" onClick={onDelete} aria-label="Delete" title="Delete"><Icon name="trash" size={15} /></button>
    </span>
  );
}
