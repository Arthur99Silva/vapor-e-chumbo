// Ícones desenhados em SVG.
// Ícones das séries, no mesmo traço de estêncil.
export const IC = {
  coruja:
    '<path d="M10 9c5 1 7 3 10 3s5-2 10-3c1 4 1 7 0 10 3 5 2 12-3 16l-7 3-7-3c-5-4-6-11-3-16-1-3-1-6 0-10z"/><circle cx="15" cy="18" r="4.3" fill="var(--f,#14171a)"/><circle cx="25" cy="18" r="4.3" fill="var(--f,#14171a)"/><circle cx="15" cy="18" r="1.8"/><circle cx="25" cy="18" r="1.8"/><path d="m18 22 2 4 2-4z" fill="var(--f,#14171a)"/>',
  sentinela:
    '<path d="M4 13h17v-3h9v12h-9v-2H4zM17 23h7l2 5 8 9h-5l-7-7v7h-4v-7l-7 7H6l9-9z"/><path d="M4 15.5h14v2H4z" fill="var(--f,#14171a)"/>',
  morteiro:
    '<path d="M27 4l7 7-3 1-13 13-5-5L26 7zM11 22l5 5-3 3-5-5zM6 27l5 5-6 3z"/><path d="M4 38h32v-2H4zM8 12l2 2-6 6-1-3zM16 5l2 2-6 5-1-2z"/>',
  zepelim:
    '<path d="M3 16c4-8 12-10 19-10 8 0 13 5 15 10-2 5-7 10-15 10-7 0-15-2-19-10zM14 28h12l-2 6h-8z"/><path d="M2 8l6 4v8l-6 4zM15 25h1v4h-1zm9 0h1v4h-1z"/><path d="M12 8c-3 5-3 11 0 16M24 7c3 6 3 12 0 18" stroke="var(--f,#14171a)" stroke-width="1.6" fill="none"/>',
  colosso:
    '<path d="M13 4h14l2 8h6v14h-5V17h-2v10h2l1 10h-8l-1-9h-4l-1 9H9l1-10h2V17h-2v9H5V12h6z"/><path d="M15 8h10v3H15z" fill="var(--f,#14171a)"/><circle cx="20" cy="20" r="4" fill="var(--f,#14171a)"/>',
  badalada:
    '<path d="M18 3h4v4c7 1 9 7 9 14 0 5 2 7 4 10H5c2-3 4-5 4-10C9 14 11 8 18 7z"/><circle cx="20" cy="35" r="3.6"/><path d="M10 26h20" stroke="var(--f,#14171a)" stroke-width="2"/>',
};

export const icon = k => `<svg viewBox="0 0 40 40" fill="var(--i,#e8e6e1)" aria-hidden="true">${IC[k]}</svg>`;
