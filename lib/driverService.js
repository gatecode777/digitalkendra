// The device drivers that can be applied for, each with its fixed price.
export const driverGroup = 'Driver';
export const drivers = [
  { name: 'Mantra L0 Driver', price: 999, img: '/mantra-lo.webp', bg: '#eff6ff' },
  { name: 'Mantra L1 Driver', price: 1499, img: '/mantra-lo.webp', bg: '#eff6ff' },
  { name: 'Morpho L0 Driver', price: 799, img: '/morpho.webp', bg: '#fef2f2' },
  { name: 'Morpho L1 Driver', price: 1099, img: '/morpho.webp', bg: '#fef2f2' },
  { name: 'Startek L0 Driver', price: 699, img: '/startek.webp', bg: '#eef2f5' },
  { name: 'Startek L1 Driver', price: 899, img: '/startek.webp', bg: '#eef2f5' }
];
export const driverListHref = (name) => `/admin/driver/list?device=${encodeURIComponent(name)}`;
