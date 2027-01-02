// O que vai acontecer daqui a pouco, no relógio da partida: para na pausa e fica lento junto com o jogo.

let fila: {t: number; f: () => void}[] = [];

export const daqui = (segundos: number, f: () => void) => {
  fila.push({t: segundos, f});
};

export const limpaAgenda = () => {
  fila = [];
};

export function stepAgenda(dt: number) {
  if (!fila.length) return;
  const agora = fila;
  fila = [];
  for (const e of agora) {
    e.t -= dt;
    if (e.t <= 1e-9) e.f();
    else fila.push(e);
  }
}
