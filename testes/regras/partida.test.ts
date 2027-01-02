// Partidas inteiras: acabam, ninguém sai do mapa e a mesma semente repete tudo.
import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {HX, HZ} from '../../src/regras/medidas.ts';
import {A, G, keys, mouse, P, partida, passos, retrato} from './palco.ts';

/** Roteiro qualquer, mas sempre o mesmo: anda, atira, pula, recarrega e joga granada. */
const roteiro = (i: number) => {
  keys.KeyW = i % 200 < 150 ? 1 : 0;
  keys.KeyD = i % 330 < 90 ? 1 : 0;
  keys.ShiftLeft = i % 500 < 120 ? 1 : 0;
  keys.Space = 1;
  mouse.l = i % 90 < 25 ? 1 : 0;
  mouse.r = i % 400 < 80 ? 1 : 0;
  if (i % 130 === 0) keys._j = 1;
  if (i % 410 === 0) keys._g = 1;
  if (i % 300 === 0) keys._r = 1;
  P.yaw += Math.sin(i * 0.01) * 0.02;
};

describe('partida', () => {
  test('a mesma semente e os mesmos comandos repetem tudo', () => {
    const joga = (semente: number) => {
      partida({semente});
      passos(60 * 60, roteiro);
      return retrato();
    };
    const a = joga(1234);
    assert.equal(joga(1234), a);
    assert.notEqual(joga(1235), a);
  });
  for (const dif of [0, 1, 2] as const)
    test(`dificuldade ${dif}: chega ao fim com todos no mapa`, () => {
      partida({dif, semente: 40 + dif, lim: 30});
      let n = 0;
      while (G.estado === 'jogo' && n++ < 60 * 601) {
        roteiro(n);
        passos(1);
        for (const a of A) {
          const p = a.pos;
          assert.ok(
            Math.abs(p.x) <= HX && Math.abs(p.z) <= HZ && p.y > -0.1 && p.y < 5,
            `${a.nome} em ${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)}`,
          );
        }
      }
      assert.equal(G.estado, 'acaba');
      assert.ok(Math.max(...G.pts) === 30 || G.resta === 0);
      assert.equal(
        A.reduce((s, a) => s + a.d, 0),
        G.pts[0] + G.pts[1],
        'cada morte vale um ponto',
      );
    });
});
