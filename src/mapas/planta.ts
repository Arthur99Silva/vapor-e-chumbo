// Da lista do mapa para a planta: abre os espelhos, põe cada peça no lugar e junta o corpo dela. Tudo sai em coordenadas do mundo.
import {CORPOS} from './corpos/todos.ts';
import {
  NORMAL,
  type Face,
  type Giro,
  type Lado,
  type Mapa,
  type P2,
  type P3,
  type Parte,
  type Partes,
  type Peca,
} from './formato.ts';

/** Como levar uma peça do desenho dela para o mundo: gira em volta de y e depois soma. */
export interface Pose {
  giro: Giro;
  x: number;
  y: number;
  z: number;
}

/** O que sobra depois de abrir os espelhos. Toda peça vem com a pose, e o corpo dela vem logo antes. */
export type NaPlanta = Exclude<Parte, {tipo: 'espelho'} | Peca> | (Peca & {pose: Pose});

// As contas usam troca de eixo e sinal, e não seno e cosseno: giro não pode tirar uma parede do lugar nem por um fio.
const roda = (x: number, z: number, g: Giro): P2 =>
    g === 90 ? [z, -x] : g === 180 ? [-x, -z] : g === 270 ? [-z, x] : [x, z],
  FACES: Face[] = ['sul', 'leste', 'norte', 'oeste'],
  rodaFace = (f: Face, g: Giro) => FACES[(FACES.indexOf(f) + g / 90) % 4],
  TROCA: Record<Face, Face> = {leste: 'oeste', oeste: 'leste', norte: 'norte', sul: 'sul'};

/** Aplica a uma parte uma conta de ponto, uma de direção e uma de face. Vale para qualquer tipo: os campos têm sempre o mesmo nome. */
function mexe<T extends object>(
  p: T,
  ponto: (x: number, y: number, z: number) => P3,
  direcao: (x: number, z: number) => P2,
  face: (f: Face) => Face,
): T {
  const q = {...p} as Record<string, unknown>,
    n = q as Record<string, number>;
  if ('x0' in q) {
    const [x0, y0, z0] = ponto(n.x0, n.y0 ?? n.y ?? 0, n.z0),
      [x1, y1, z1] = ponto(n.x1, n.y1 ?? n.y2 ?? 0, n.z1);
    Object.assign(q, {x0, x1, z0, z1});
    if ('y0' in q) Object.assign(q, {y0, y1});
    if ('y' in q) n.y = y0;
    if ('y2' in q) n.y2 = y1;
  } else if ('x' in q) {
    const [x, y, z] = ponto(n.x, n.y ?? 0, n.z);
    Object.assign(q, {x, z});
    if ('y' in q) n.y = y;
    if ('y0' in q) Object.assign(q, {y0: ponto(0, n.y0, 0)[1], y1: ponto(0, n.y1, 0)[1]}); // poste
  }
  if ('pontos' in q) q.pontos = (q.pontos as P3[]).map(c => ponto(...c));
  if ('face' in q) q.face = face(q.face as Face);
  if ('dir' in q) {
    const [x, y, z] = q.dir as P3,
      [a, b] = direcao(x, z);
    q.dir = [a, y, b];
  }
  return q as T;
}

const espelha = (p: Parte): Parte => {
  if (p.tipo === 'espelho') return {...p, partes: viraTodas(p.partes)};
  const q = mexe(
    p,
    (x, y, z) => [-x, y, z],
    (x, z) => [-x, z],
    f => TROCA[f],
  );
  if (q.tipo === 'peca') {
    const volta = CORPOS[q.nome]?.meiaVolta ? 180 : 0;
    q.giro = ((360 - q.giro + volta) % 360) as Giro;
    if (!volta) q.lado = -q.lado as Lado;
  }
  return q;
};
const viraTodas = (L: Partes): Partes => L.map(p => (Array.isArray(p) ? viraTodas(p) : espelha(p)));

const leva = <T extends Parte>(p: T, m: Pose): T => {
  const q = mexe(
    p,
    (x, y, z) => {
      const [a, b] = roda(x, z, m.giro);
      return [a + m.x, y + m.y, b + m.z];
    },
    (x, z) => roda(x, z, m.giro),
    f => rodaFace(f, m.giro),
  );
  if (q.tipo === 'peca') q.giro = ((q.giro + m.giro) % 360) as Giro;
  return q;
};

function abre(L: Partes, m: Pose | null, out: NaPlanta[]) {
  for (const p of L) {
    if (Array.isArray(p)) {
      abre(p, m, out);
      continue;
    }
    if (p.tipo === 'espelho') {
      abre(p.partes, m, out);
      abre(viraTodas(p.partes), m, out);
      continue;
    }
    const q = m ? leva(p, m) : p;
    if (q.tipo !== 'peca') {
      out.push(q as NaPlanta);
      continue;
    }
    const c = CORPOS[q.nome],
      [px, py, pz] = c?.pivo?.(q as never) ?? [0, 0, 0],
      [a, b] = roda(px, pz, q.giro),
      pose = {giro: q.giro, x: q.x - a, y: q.y - py, z: q.z - b},
      parada = !pose.giro && !pose.x && !pose.y && !pose.z;
    if (c?.corpo) abre(c.corpo(q as never), parada ? null : pose, out);
    out.push({...q, pose});
  }
}

export function planta(mapa: Mapa): NaPlanta[] {
  const out: NaPlanta[] = [];
  abre(mapa.partes, null, out);
  return out;
}

/** As caixas dos degraus, de baixo para cima: [x0, y0, z0, x1, y1, z1]. */
export function degraus(p: Extract<Parte, {tipo: 'escada'}>) {
  const [nx, nz] = NORMAL[p.face],
    L: [number, number, number, number, number, number][] = [];
  for (let i = 0; i < p.n; i++) {
    const a = p.passo * i,
      b = p.passo * (i + 1),
      y = p.y + p.sobe * (i + 1);
    L.push(
      nx ? [p.x0 + nx * a, p.y, p.z0, p.x0 + nx * b, y, p.z1] : [p.x0, p.y, p.z0 + nz * a, p.x1, y, p.z0 + nz * b],
    );
  }
  return L;
}
