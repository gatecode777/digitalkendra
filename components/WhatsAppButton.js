import { site } from '../config/site';

// Stays in the bottom-left corner while the page scrolls, matching the reference website.
export default function WhatsAppButton({ whatsapp }) {
  const target = whatsapp || site.whatsapp;
  const href = target.startsWith('http') ? target : `https://wa.me/${target.replace(/\D/g, '')}`;
  return (
    <a className="a-whatsapp no-print" href={href} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp support" title="WhatsApp support">
      <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
        <path fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" />
        <path fill="#fff" d="M9.2 7.6c.3 0 .5 0 .7.5l.8 2c.1.2 0 .4-.1.6l-.6.7c.8 1.6 2 2.7 3.6 3.4l.7-.8c.2-.2.4-.2.6-.1l1.9.9c.2.1.3.3.3.5 0 1-.9 1.9-2 1.9-3.4-.2-7.2-3.8-7.4-6.8 0-1.3.8-2.8 1.5-2.8z" />
      </svg>
    </a>
  );
}
