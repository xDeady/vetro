// Built-in theme presets. Each preset overrides the flavour accent palette,
// text colors and (optionally) the UI font — all via existing CSS variables.
export const THEME_PRESETS = {
  default: {
    name: 'Gruvbox',
    flavors: ['#7daea3', '#e78a4e', '#ea6962', '#d3869b', '#a9b665', '#89b482'],
    text: ['#e0e0e0', '#a0a0a0', '#707070'],
  },
  nord: {
    name: 'Nord',
    flavors: ['#88c0d0', '#d08770', '#bf616a', '#b48ead', '#a3be8c', '#8fbcbb'],
    text: ['#eceff4', '#d8dee9', '#7b88a1'],
  },
  catppuccin: {
    name: 'Catppuccin',
    flavors: ['#89dceb', '#fab387', '#f38ba8', '#cba6f7', '#a6e3a1', '#94e2d5'],
    text: ['#cdd6f4', '#a6adc8', '#6c7086'],
  },
  tokyonight: {
    name: 'Tokyo Night',
    flavors: ['#7dcfff', '#ff9e64', '#f7768e', '#bb9af7', '#9ece6a', '#73daca'],
    text: ['#c0caf5', '#a9b1d6', '#565f89'],
  },
  dracula: {
    name: 'Dracula',
    flavors: ['#8be9fd', '#ffb86c', '#ff5555', '#ff79c6', '#50fa7b', '#bd93f9'],
    text: ['#f8f8f2', '#bfbfbf', '#6272a4'],
  },
};

export const FONT_OPTIONS = ['Roboto', 'Nunito', 'Inter', 'Open Sans', 'JetBrains Mono', 'Fira Code'];

export function applyTheme(presetId = 'default', font = 'Roboto') {
  const preset = THEME_PRESETS[presetId] || THEME_PRESETS.default;
  const root = document.documentElement;

  preset.flavors.forEach((color, i) => root.style.setProperty(`--flavour-${i + 1}`, color));
  root.style.setProperty('--text-primary', preset.text[0]);
  root.style.setProperty('--text-secondary', preset.text[1]);
  root.style.setProperty('--text-muted', preset.text[2]);

  const family = FONT_OPTIONS.includes(font) ? font : 'Roboto';
  root.style.setProperty('--font-family', `'${family}', sans-serif`);
  if (!document.getElementById(`theme-font-${family}`)) {
    const link = document.createElement('link');
    link.id = `theme-font-${family}`;
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@400;600;700&display=swap`;
    document.head.appendChild(link);
  }
}
