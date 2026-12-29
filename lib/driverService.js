// The device drivers that can be applied for or downloaded directly.
export const driverGroup = 'Driver';
export const drivers = [
  { name: 'Mantra L0 Driver', price: 999, img: '/mantra-lo.webp', bg: '#eff6ff', file: '/drivers/Mantra-L0.zip', filename: 'Mantra-L0.zip' },
  { name: 'Mantra L1 Driver', price: 1499, img: '/mantra-lo.webp', bg: '#eff6ff', file: '/drivers/Mantra-L1.zip', filename: 'Mantra-L1.zip' },
  { name: 'Morpho L0 Driver', price: 799, img: '/morpho.webp', bg: '#fef2f2', file: '/drivers/Morpho-L0.zip', filename: 'Morpho-L0.zip' },
  { name: 'Morpho L1 Driver', price: 1099, img: '/morpho.webp', bg: '#fef2f2', file: '/drivers/Morpho-L1.zip', filename: 'Morpho-L1.zip' },
  { name: 'Startek L0 Driver', price: 699, img: '/startek.webp', bg: '#eef2f5', file: '/drivers/Setup_FM220_RDservice.zip', filename: 'Setup_FM220_RDservice.zip' },
  { name: 'Startek L1 Driver', price: 899, img: '/startek.webp', bg: '#eef2f5', file: '/drivers/Setup_ACPL_L1_RDservice.msi', filename: 'Setup_ACPL_L1_RDservice.msi' }
];
export const driverListHref = (name) => `/admin/driver/list?device=${encodeURIComponent(name)}`;
