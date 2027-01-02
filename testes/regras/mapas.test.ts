// Os mapas: todo lugar de nascer serve, peça girada leva a colisão junto, e uma partida anda em qualquer um deles.
import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {CORPOS} from '../../src/mapas/corpos/todos.ts';
import {espelho, peca, type Giro, type Lado, type NomePeca, type Partes} from '../../src/mapas/formato.ts';
import {degraus, planta, type NaPlanta} from '../../src/mapas/planta.ts';
import {MAPA_PADRAO, MAPAS} from '../../src/mapas/todos.ts';
import {ajustes} from '../../src/regras/ajustes.ts';
import {COL} from '../../src/regras/colisao.ts';
import {A, G} from '../../src/regras/estado.ts';
import {usaMapa} from '../../src/regras/mapa.ts';
import {findPath, NAV, nearNode} from '../../src/regras/navegacao.ts';
import {montaPartida} from '../../src/regras/partida.ts';
import {V3} from '../../src/nucleo/util.ts';
import {passos, retrato} from './palco.ts';

const partesDe = (partes: Partes) => planta({...MAPA_PADRAO, partes});

/** O chão que cada parte sólida ocupa: [x0, z0, x1, z1]. */
const pegadas = (L: NaPlanta[]) =>
  L.flatMap(p => {
    if (p.tipo === 'escada') return degraus(p).map(d => [d[0], d[2], d[3], d[5]]);
    if (p.tipo === 'poste' || p.tipo === 'tanque') return [[p.x - p.r, p.z - p.r, p.x + p.r, p.z + p.r]];
    if (p.tipo === 'bloco' || p.tipo === 'barreira') return [[p.x0, p.z0, p.x1, p.z1]];
    return [];
  })
    .map(([a, b, c, d]) => [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)].map(v => +v.toFixed(6) + 0))
    .sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2] || p[3] - q[3]);

/** O que peças de medida variável precisam para existir. */
const MEDIDAS: Partial<Record<NomePeca, object>> = {
  trilhos: {meio: 20},
  beco: {canto: 1},
  muro: {comp: 6},
  bobina: {r: 0.6, w: 0.8},
  bancada: {comp: 4},
};
const poe = (nome: NomePeca, x: number, z: number, giro: Giro, lado: Lado = 1) =>
  peca(nome as 'caldeira', x, 0, z, {giro, lado, ...MEDIDAS[nome]});

for (const m of Object.values(MAPAS))
  describe(m.nome, () => {
    test('cada lugar de nascer fica no chão e alcança todos os outros', () => {
      usaMapa(m);
      const nos = m.nascimentos.map(([x, z]) => {
        const n = nearNode(V3(x, 0, z));
        assert.ok(NAV[n].ok && Math.hypot(NAV[n].x - x, NAV[n].z - z) < 3, `sem chão em ${x}, ${z}`);
        return n;
      });
      for (const n of nos.slice(1)) assert.ok(findPath(nos[0], n), `sem caminho até ${NAV[n].x}, ${NAV[n].z}`);
    });

    test('cada time tem onde começar', () => {
      for (const t of [0, 1] as const)
        assert.ok(m.nascimentos.filter(q => q[2] === t).length >= m.times[t] + (t ? 0 : 1));
    });

    test('dois minutos de partida: ninguém sai do mapa, e a mesma semente repete tudo', () => {
      const joga = () => {
        usaMapa(m);
        ajustes.bots = 'normal';
        montaPartida({lim: 50, dif: 1, semente: 21});
        passos(7200);
        for (const a of A)
          assert.ok(Math.abs(a.pos.x) <= m.tamanho.leste && Math.abs(a.pos.z) <= m.tamanho.sul && a.pos.y > -0.01);
        assert.ok(G.pts[0] + G.pts[1] > 0);
        return retrato();
      };
      assert.equal(joga(), joga());
    });
  });

describe('peças', () => {
  for (const nome of Object.keys(CORPOS) as NomePeca[]) {
    test(`${nome}: girada, a colisão gira em volta do mesmo ponto`, () => {
      for (const lado of [1, -1] as const) {
        const reta = pegadas(partesDe([poe(nome, 0, 0, 0, lado)]));
        for (const giro of [90, 180, 270] as const) {
          const volta = ([x, z]: number[]) => (giro === 90 ? [z, -x] : giro === 180 ? [-x, -z] : [-z, x]),
            espera = reta
              .map(([a, b, c, d]) => {
                const [p, q] = volta([a, b]),
                  [r, s] = volta([c, d]);
                return [Math.min(p, r), Math.min(q, s), Math.max(p, r), Math.max(q, s)].map(v => +v.toFixed(6) + 0);
              })
              .sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2] || p[3] - q[3]);
          assert.deepEqual(pegadas(partesDe([poe(nome, 0, 0, giro, lado)])), espera);
        }
      }
    });
  }

  test('no espelho, a colisão é a imagem da outra', () => {
    for (const nome of Object.keys(CORPOS) as NomePeca[])
      for (const giro of [0, 90] as const) {
        const L = pegadas(partesDe([espelho(poe(nome, 60, 3, giro))])),
          outra = L.map(([a, b, c, d]) => [-c + 0, b, -a + 0, d]).sort(
            (p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2] || p[3] - q[3],
          );
        assert.deepEqual(L, outra);
      }
  });
});

test('ir a outro mapa e voltar deixa o pátio igual', () => {
  const foto = () => JSON.stringify([COL, NAV]);
  usaMapa(MAPA_PADRAO);
  const antes = foto();
  usaMapa(MAPAS['campo-de-tiro']);
  assert.notEqual(foto(), antes);
  usaMapa(MAPA_PADRAO);
  assert.equal(foto(), antes);
});
