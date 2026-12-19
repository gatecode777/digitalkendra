// Small set of hand-drawn line icons (no external icon library / network dependency).
const paths = {
  home: 'M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10',
  users: 'M8 12a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 7.2a3 3 0 110 5.8M22 20c0-2.8-2-5.1-4.6-5.8',
  wallet: 'M3 7a2 2 0 012-2h13a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2zM16 12h3v2h-3a1.5 1.5 0 010-3z,M3 8h16',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  barChart: 'M4 20V10M11 20V4M18 20v-7',
  settings: 'M12 15.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM19.4 12a7.4 7.4 0 00-.1-1.2l2.1-1.6-2-3.5-2.5 1a7.6 7.6 0 00-2-1.2L14.5 3h-4l-.4 2.5a7.6 7.6 0 00-2 1.2l-2.5-1-2 3.5 2.1 1.6a7.4 7.4 0 000 2.4l-2.1 1.6 2 3.5 2.5-1a7.6 7.6 0 002 1.2L10.5 21h4l.4-2.5a7.6 7.6 0 002-1.2l2.5 1 2-3.5-2.1-1.6c.07-.4.1-.8.1-1.2z',
  download: 'M12 3v12m0 0l-4-4m4 4l4-4M4 19h16',
  logOut: 'M15 4H7a2 2 0 00-2 2v12a2 2 0 002 2h8M11 12h10m0 0l-3-3m3 3l-3 3',
  userPlus: 'M9 12a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2 20c0-3.3 2.6-6 6-6s6 2.7 6 6M19 8v6M22 11h-6',
  fileText: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  messageSquare: 'M4 4h16v12H8l-4 4z',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-4.3-4.3',
  send: 'M3 11l18-8-8 18-2-8-8-2z',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 3',
  tag: 'M3 11.5V5a2 2 0 012-2h6.5L21 11.5 12.5 20 3 11.5zM8 8h.01',
  lock: 'M6 11V7a6 6 0 1112 0v4M5 11h14v9H5z',
  dollar: 'M12 2v20M17 6.5c0-2-2-3-5-3s-5 1.2-5 3.2 2 2.8 5 3.3 5 1.4 5 3.3-2 3.2-5 3.2-5-1-5-3',
  plusCircle: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 8v8M8 12h8',
  rotate: 'M3 12a9 9 0 1 1 3 6.7M3 12V7m0 5h5',
  creditCard: 'M3 6h18v12H3zM3 10h18',
  shield: 'M12 3l8 3v6c0 4.8-3.4 8.2-8 9-4.6-.8-8-4.2-8-9V6z',
  repeat: 'M4 7h12l-3-3M20 17H8l3 3M4 7v6h4M20 17v-6h-4',
  bell: 'M6 9a6 6 0 1112 0c0 5 2 6 2 6H4s2-1 2-6zM10 20a2 2 0 004 0',
  mail: 'M4 5h16v14H4zM4 6l8 7 8-7',
  userCircle: 'M12 21a9 9 0 100-18 9 9 0 000 18zM7.5 18a4.8 4.8 0 019-0M12 12a3 3 0 100-6 3 3 0 000 6z',
  key: 'M14.5 9.5a4 4 0 11-5.7 5.6L3 21l-1-2 2-1-.5-1.6L5 15l1-2.5L9.5 11a4 4 0 015-1.5z',
  menu: 'M4 6h16M4 12h16M4 18h16',
  x: 'M6 6l12 12M18 6L6 18',
  phone: 'M5 4h4l1 5-2.5 1.5a12 12 0 006 6L15 14l5 1v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z',
  idCard: 'M3 5h18v14H3zM7 10a2 2 0 104 0 2 2 0 00-4 0zM5 17c.3-2 2-3 4-3s3.7 1 4 3M14 9h6M14 13h4',
  printer: 'M6 9V4h12v5M6 18H4V9h16v9h-2M6 14h12v6H6z',
  heart: 'M12 20s-7-4.4-9.4-9A5.4 5.4 0 0112 6a5.4 5.4 0 019.4 5c-2.4 4.6-9.4 9-9.4 9z',
  fingerprint: 'M12 3a9 9 0 00-9 9c0 2 .3 3.6 1 5M12 3a9 9 0 019 9c0 1-.1 2-.3 2.8M7 20a9 9 0 004 1M12 7a5 5 0 00-5 5c0 3 1 5 2 6.5M12 7a5 5 0 015 5c0 1.6-.2 2.8-.6 4M9 18c-1-1.8-1.5-3.5-1.5-6a4.5 4.5 0 019 0c0 .8-.05 1.5-.15 2.2',
  bank: 'M3 10l9-6 9 6M5 10v9M19 10v9M9 10v9M15 10v9M2 21h20',
  camera: 'M4 8h3l2-2h6l2 2h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z',
  edit: 'M4 20h4l11-11-4-4L4 16z',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
  fileCheck: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13l2 2 4-4',
  zap: 'M13 2L4 13h6l-1 9 9-11h-6z',
  compass: 'M12 21a9 9 0 100-18 9 9 0 000 18zM15 9l-2 6-6 2 2-6z',
  stroller: 'M3 4h3l2 9h10M7 8h14a7 7 0 01-7 7M14 8V3a7 7 0 017 5M9 20h.01M17 20h.01',
  fileSign: 'M13 3H5v18h9M13 3l5 5M13 3v5h5v2M8 16h3M14 19l6-6 2 2-6 6h-2z',
  award: 'M12 15a6 6 0 100-12 6 6 0 000 12zM8.5 14L7 22l5-3 5 3-1.5-8',
  searchPin: 'M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5M11 14s-3-2.5-3-4.500a3 3 0 016 0c0 2-3 4.500-3 4.500z',
  lineChart: 'M4 4v16h17M7 15l4-5 3 3 5-6',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7zM12 15a3 3 0 100-6 3 3 0 000 6z',
  eyeOff: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7zM12 15a3 3 0 100-6 3 3 0 000 6zM4 3l16 18',
  chevronDown: 'M6 9l6 6 6-6'
};

export default function Icon({ name, size = 18, ...rest }) {
  if (name === 'key') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...rest}>
        <circle cx="7.5" cy="15.5" r="3.2" />
        <path d="M9.8 13.2L18.5 4.5M15 8l2.5 2.5M18 5l2 2" />
      </svg>
    );
  }
  const d = paths[name];
  if (!d) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...rest}>
      {d.split(',').map((seg) => <path key={seg} d={seg} />)}
    </svg>
  );
}
