// Copy or download rows. The first row is the headings.
// A cell starting with = + - or @ would run as a formula in a spreadsheet, so it is quoted off.
const safe = (value) => String(value ?? '').replace(/^[=+\-@\t\r]/, "'$&").replace(/[\t\r\n]+/g, ' ');

export const copyRows = (rows) => navigator.clipboard.writeText(rows.map((r) => r.map(safe).join('\t')).join('\n'));

export function downloadCsv(filename, rows) {
  const csv = rows.map((r) => r.map((v) => `"${safe(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  // The leading mark makes Excel read Hindi and ₹ correctly.
  const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
