export const PALETTES = {
  classic: { name: 'Stack Classic', bg: '#080f2b', surface: '#101a40', grid: '#18254f', line: '#39437b', text: '#fff4d9', muted: '#aba5e5', accent: '#ff6265', blocks: ['#ff6265', '#ff9a3d', '#27c1d1', '#49d58d', '#9872e3'] },
  sunset: { name: 'Sunset', bg: '#25102d', surface: '#391535', grid: '#4a1c3f', line: '#7d365b', text: '#fff1dc', muted: '#e7a9c2', accent: '#ff765c', blocks: ['#ff765c', '#ff9d43', '#ffd15c', '#f45d9b', '#ad50dc'] },
  ocean: { name: 'Ocean', bg: '#061d35', surface: '#0b2b48', grid: '#123b5c', line: '#1d6180', text: '#edfaff', muted: '#8bd1de', accent: '#26c5d9', blocks: ['#3975e8', '#22bdd5', '#25c7bb', '#7bd3ca', '#9ba9f0'] },
  forest: { name: 'Forest', bg: '#0e241d', surface: '#15362b', grid: '#1f4939', line: '#3c7054', text: '#f4f2d6', muted: '#a7c7a5', accent: '#8ad34f', blocks: ['#308b58', '#37b96f', '#8ad34f', '#c68f61', '#8d5e48'] },
  candy: { name: 'Candy', bg: '#281534', surface: '#3b204b', grid: '#4d2a60', line: '#73457d', text: '#fff4fa', muted: '#d7b6df', accent: '#ff78ad', blocks: ['#ff78ad', '#58ddc8', '#ffd653', '#f365b1', '#d879d7'] },
  mono: { name: 'Mono', bg: '#12151b', surface: '#1c212a', grid: '#292f3a', line: '#505866', text: '#ffffff', muted: '#b3bac5', accent: '#e4e7eb', blocks: ['#59616e', '#7d8591', '#a2a8b2', '#c9cdd3', '#ffffff'] },
  contrast: { name: 'High Contrast', bg: '#000000', surface: '#111111', grid: '#242424', line: '#ffffff', text: '#ffffff', muted: '#ffffff', accent: '#ffde00', blocks: ['#ffde00', '#376cf2', '#1bd6e2', '#ffffff', '#ff4f7c'] }
};

export function applyPalette(id) {
  const palette = PALETTES[id] || PALETTES.classic;
  const root = document.documentElement;
  Object.entries(palette).forEach(([key, value]) => {
    if (key === 'blocks' || key === 'name') return;
    root.style.setProperty(`--${key}`, value);
  });
  palette.blocks.forEach((color, index) => root.style.setProperty(`--block-${index}`, color));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', palette.bg);
  return palette;
}
