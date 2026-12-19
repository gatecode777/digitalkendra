import Icon from './Icon';

// A bigger, more "image-like" thumbnail for service cards: a colored rounded
// rectangle with either a large icon or a short badge, instead of a plain
// small line icon. All original artwork - no copied logos or product photos.
export default function ServiceThumb({ icon, color = '#0f7a63', badge }) {
  return (
    <div className="a-svc-thumb" style={{ background: `linear-gradient(135deg, ${color}22, ${color}0d)`, borderColor: `${color}33`, color }}>
      {badge ? (
        <span className="a-svc-badge" style={{ background: color }}>{badge}</span>
      ) : (
        <Icon name={icon} size={38} className="a-svc-thumb-icon" />
      )}
    </div>
  );
}
