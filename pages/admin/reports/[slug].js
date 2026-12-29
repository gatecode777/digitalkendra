import Link from 'next/link';
import { useRouter } from 'next/router';
import AdminLayout, { useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';
import RequestTable from '../../../components/RequestTable';
import { reportPages } from '../../../lib/reportPages';
import { reportTables } from '../../../lib/reportTables';
import { listHref } from '../../../lib/serviceActions';

function Picture({ card, round }) {
  const color = card.color || '#2563eb';
  if (card.img) return <div className={round ? 'a-rep-circle' : 'a-rep-banner'}><img src={card.img} alt={card.name} /></div>;
  return (
    <div className={round ? 'a-rep-circle' : 'a-rep-banner'} style={{ color, background: `${color}14` }}>
      {card.badge ? <b>{card.badge}</b> : <Icon name={card.icon} size={round ? 30 : 56} />}
    </div>
  );
}

// Buttons sit inside AdminLayout so they can use its message bar.
function Cards({ page }) {
  const note = useAdminNote();
  const router = useRouter();
  const banner = page.layout === 'banner';
  const statusFor = { Pending: 'pending', Success: 'success', Reject: 'rejected' };

  function open(card, button) {
    const view = `${card.name}|${button}`;
    if (card.service) router.push(listHref(card.service, statusFor[button]));
    else if (Object.hasOwn(reportTables, view)) router.push({ pathname: router.pathname, query: { slug: router.query.slug, view } });
    else if (card.href) router.push(card.href);
    else note(`No records to show for ${card.name}.`);
  }

  return (
    <div className={`a-rep-grid ${page.layout}`}>
      {page.cards.map((card) => (
        <div
          className="a-rep-card"
          key={card.name}
          role="button"
          tabIndex={0}
          onClick={() => open(card, card.buttons[0])}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(card, card.buttons[0]); } }}
        >
          {banner && <h4>{card.name}</h4>}
          <Picture card={card} round={!banner} />
          {!banner && <h4>{card.name}</h4>}
          <div className="a-svc-btns">
            {card.buttons.map((b) => (
              <button key={b} type="button" className={`btn xs ${banner ? 'navy' : 'blue'}`} onClick={(e) => { e.stopPropagation(); open(card, b); }}>{b}</button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Table({ page }) {
  return (
    <>
      <h2 className="a-rep-title">{page.title}</h2>
      <div className="a-panel a-table-wrap">
        <table className="a-table a-rep-table">
          <thead><tr>{page.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody><tr><td colSpan={page.columns.length} className="a-empty">No records yet.</td></tr></tbody>
        </table>
      </div>
    </>
  );
}

export default function AdminReportPage() {
  const { slug, view } = useRouter().query;
  const page = slug && Object.hasOwn(reportPages, slug) ? reportPages[slug] : null;
  const table = view && Object.hasOwn(reportTables, view) ? reportTables[view] : null;

  let content = null;
  if (page?.layout === 'message') content = <div className="a-panel a-empty">{page.message}</div>;
  else if (page?.layout === 'table') {
    content = page.group ? <><h2 className="a-rep-title">{page.title}</h2><RequestTable group={page.group} /></> : <Table page={page} />;
  }
  else if (page && table) {
    content = (
      <div className="a-pan">
        <Link href={`/admin/reports/${slug}`} className="a-pan-back">← Back</Link>
        <Table page={table} />
      </div>
    );
  } else if (page) content = <Cards page={page} />;

  return (
    <AdminLayout active={`/admin/reports/${slug}`}>
      <div className="a-page">
        {content}
        {slug && !page && <p>This report page does not exist.</p>}
      </div>
    </AdminLayout>
  );
}
