import { useEffect } from 'react';

export default function Modal({ children, onClose, wide, small }) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div className="overlay">
      <div className={wide ? 'modal wide' : small ? 'modal small' : 'modal'} role="dialog" aria-modal="true">{children}</div>
    </div>
  );
}
