// Velocidade, pulo, mira e granada do jogador.
import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {MIRA, W} from '../../src/regras/armas.ts';
import {PASSO} from '../../src/regras/passo.ts';
import {duelo, empunha, keys, mouse, ouve, P, passos} from './palco.ts';

const anda = (o: Record<string, number>) => {
  duelo(24).alive = false;
  P.cls.v = 'colete';
  empunha('bacamarte'); // fator de velocidade 1
  Object.assign(keys, {KeyW: 1, ...o});
  passos(60);
  const x = P.pos.x;
  passos(60);
  return P.pos.x - x;
};

describe('andar', () => {
  test('andando, 4,75 m/s', () => assert.ok(Math.abs(anda({}) - 4.75) < 0.01));
  test('correndo, 50% mais', () => assert.ok(Math.abs(anda({ShiftLeft: 1}) - 4.75 * 1.5) < 0.01));
  test('agachado, 52%', () => assert.ok(Math.abs(anda({_c: 1}) - 4.75 * 0.52) < 0.01));
  test('pula 1,1 m e volta ao chão', () => {
    duelo(10).alive = false;
    P.cls.v = 'colete';
    keys._j = 1;
    let alto = 0;
    const L = ouve('pousa', () => passos(60, () => (alto = Math.max(alto, P.pos.y))));
    assert.ok(alto > 1.05 && alto < 1.2, `${alto} m`);
    assert.equal(P.pos.y, 0);
    assert.equal(L.length, 1);
  });
});

describe('mirar', () => {
  for (const m of ['ferro', 'colimador', 'prisma'] as const)
    test(`${m} leva o tempo da arma vezes o da mira`, () => {
      duelo(10).alive = false;
      P.cls.v = 'colete';
      empunha('rifle');
      P.cls.m = m;
      mouse.r = 1;
      let n = 0;
      while (P.ads < 1 && n < 200) {
        passos(1);
        n++;
      }
      assert.ok(Math.abs(n * PASSO - W.rifle.tAds * MIRA[m].t) <= PASSO + 1e-9);
    });
});

test('granada sai da mão depois de 0,48 s e explode em 2,5', () => {
  duelo(20).alive = false;
  P.cls.g = 'frag';
  const quando = (nome: 'lanca' | 'explosao') => {
    let n = 0;
    while (!ouve(nome, () => passos(1)).length && n++ < 400);
    return n * PASSO;
  };
  keys._g = 1;
  const t = quando('lanca');
  assert.ok(Math.abs(t - 0.48) < 2 * PASSO, `${t} s`);
  const e = quando('explosao');
  assert.ok(Math.abs(e - 2.5) < 2 * PASSO, `${e} s`);
  assert.equal(P.gr, 1);
});
