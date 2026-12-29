import { useRouter } from 'next/router';
import { useState } from 'react';
import AdminLayout, { useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';
import ServiceThumb from '../../../components/ServiceThumb';
import Modal from '../../../components/Modal';
import RequestForm from '../../../components/RequestForm';
import { findService } from '../../../lib/requestServices';
import { serviceSubpages } from '../../../lib/serviceSubpages';
import { slugify } from '../../../lib/slug';
import { actionFor } from '../../../lib/serviceActions';

const LABELS = Object.keys(serviceSubpages);

export default function ServiceCategoryPage() {
  const router = useRouter();
  const { slug } = router.query;
  const note = useAdminNote();

  const label = LABELS.find((l) => slugify(l) === slug) || '';
  const data = serviceSubpages[label];
  const comingSoon = data && !Array.isArray(data);
  const cards = Array.isArray(data) ? data : [];

  const [popup, setPopup] = useState('');

  function open(card, button) {
    // Bank accounts open in a popup on this page.
    if (findService(card.name)?.kind === 'bank') { setPopup(card.name); return; }
    const action = actionFor(card, button);
    if (action.href) router.push(action.href);
    else note(action.note);
  }

  return (
    <AdminLayout active={slug ? `/admin/services/${slug}` : ''}>
      <div className="a-page">
        {comingSoon ? (
          <div className="a-coming-soon">
            <h2>🚧 {label} Coming Soon</h2>
            <p>We&apos;re working hard to bring you something amazing. Stay tuned!</p>
            <button type="button" className="btn" onClick={() => note('This service will go live soon.')}>🚀 We&apos;re Live Now!</button>
          </div>
        ) : (
          <div className="a-panel">
            <div className="a-panel-head">
              <Icon name="grid" size={18} />
              {label || 'Service'}
            </div>
            <div className="a-svc-grid">
              {cards.length === 0 && (
                <p style={{ padding: '24px', color: '#64748b' }}>No services configured here yet.</p>
              )}
              {cards.map((card) => (
                <div
                  className="a-svc-card"
                  key={card.name}
                  role="button"
                  tabIndex={0}
                  onClick={() => open(card, card.buttons[0])}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(card, card.buttons[0]); } }}
                >
                  <ServiceThumb icon={card.icon} color={card.color} badge={card.badge} />
                  <h4>{card.name}</h4>
                  {card.desc && <p className="a-svc-desc">{card.desc}</p>}
                  {card.tag && <span className="pill info">{card.tag}</span>}
                  <div className="a-svc-btns">
                    {card.buttons.map((b) => (
                      <button key={b} type="button" className="btn xs sky" onClick={(e) => { e.stopPropagation(); open(card, b); }}>{b}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      {popup && (
        <Modal onClose={() => setPopup('')}>
          <RequestForm service={popup} info={findService(popup)} onCancel={() => setPopup('')} />
        </Modal>
      )}
    </AdminLayout>
  );
}
