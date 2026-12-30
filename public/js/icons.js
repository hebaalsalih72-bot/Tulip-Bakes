const paths = {
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  back: '<path d="M21 12H4m7-7-7 7 7 7"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5.5 5.5"/>',
  heart: '<path d="M20.8 4.9a5.4 5.4 0 0 0-7.7 0L12 6 10.9 4.9a5.45 5.45 0 0 0-7.7 7.7L12 21.2l8.8-8.6a5.4 5.4 0 0 0 0-7.7Z"/>',
  bag: '<path d="M4 7h16l1 13a1.6 1.6 0 0 1-1.6 1.7H4.6A1.6 1.6 0 0 1 3 20L4 7Z"/><path d="M8.5 9V5.7a3.5 3.5 0 1 1 7 0V9"/>',
  plus: '<path d="M5 12h14m-7-7v14"/>',
  minus: '<path d="M5 12h14"/>',
  menu: '<path d="M2 5h20M2 12h20M2 19h20"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
  check: '<path d="m4 12 5 5 11-11"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  truck: '<path d="M3 18H2V5h13v13H8m7-10h4l3 5v5h-2m-5 0h1M2 13h20"/><circle cx="5.5" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/>',
  tulip: '<path d="M12 22v-9C5 13 5 7 5 3c3 1 6 3 7 6 1-3 4-5 7-6 0 4 0 10-7 10ZM9 5l3-4 3 4M2 14q8 1 10 8-8-1-10-8Zm20 0q-8 1-10 8 8-1 10-8Z"/>',
  whatsapp: '<path d="M21.6 11.8a9.6 9.6 0 0 1-14.1 8.5L2 21.9l1.5-5.3a9.6 9.6 0 1 1 18.1-4.8Z"/><path fill="currentColor" stroke="none" d="M8 6.8c.4-.4 1.2-.3 1.5.2l1 2.4c.2.4-.2.8-.8 1.5-.2.2-.1.4 0 .6.8 1.5 2 2.4 3.3 3 .3.1.4.1.6-.1l1-1.2c.2-.3.5-.3.8-.2l2.2 1.1c.3.2.3.3.3.6 0 1.1-.7 2-1.8 2.3-2.2.6-5.2-1.2-6.8-2.8C7.8 12.7 5 9.4 8 6.8Z"/>',
  expand: '<path d="M3 9V3h6m12 6V3h-6M3 15v6h6m12-6v6h-6"/>'
};

export function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths[name]}</svg>`;
}
