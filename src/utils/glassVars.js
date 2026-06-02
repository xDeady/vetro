export function applyGlassVars(glassEffect = 0) {
  const f = Math.max(0, Math.min(100, glassEffect)) / 100;
  const root = document.documentElement;
  root.style.setProperty('--gl-blur',       `${Math.round(20 - 18 * f)}px`);   // 20px → 2px
  root.style.setProperty('--gl-saturate',   `${Math.round(180 + 40 * f)}%`);
  root.style.setProperty('--gl-brightness', (1 + 0.04 * f).toFixed(3));
  root.style.setProperty('--gl-bg',         `rgba(255,255,255,${(0.08  - 0.065 * f).toFixed(4)})`); // 0.08 → 0.015
  root.style.setProperty('--gl-bg-sec',     `rgba(255,255,255,${(0.03  - 0.025 * f).toFixed(4)})`); // 0.03 → 0.005
  root.style.setProperty('--gl-border',     `rgba(255,255,255,${(0.05  + 0.22  * f).toFixed(3)})`);
  root.style.setProperty('--gl-border-med', `rgba(255,255,255,${(0.10  + 0.18  * f).toFixed(3)})`);
  root.style.setProperty('--gl-specular',   (0.18 * f).toFixed(3));
  root.style.setProperty('--gl-inset',      (0.22 * f).toFixed(3));
}
