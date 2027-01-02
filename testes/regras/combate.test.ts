// Dano, proteção, assistência, explosão e fim de partida.
import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {barrels} from '../../src/regras/barris.ts';
import {explode, hitBarrel, hurt, kill} from '../../src/regras/combate.ts';
import {DIF} from '../../src/regras/dificuldade.ts';
import {V3} from '../../src/nucleo/util.ts';
import {A, duelo, G, keys, ouve, P, partida, passos} from './palco.ts';

const inimigo = (i = 0) => A.filter(a => a.team === 1)[i],
  aliado = () => A.filter(a => a.team === 0 && !a.isP)[0];

describe('quem fere quem', () => {
  test('o próprio time não se fere', () => {
    duelo(10);
    const v = aliado();
    Object.assign(v, {alive: true, prot: 0, hp: 100});
    hurt(v, 50, P, 'rifle');
    assert.equal(v.hp, 100);
  });
  test('quem acabou de nascer está protegido por 1,2 s', () => {
    partida();
    const v = inimigo(),
      hp = v.hp;
    hurt(v, 50, P, 'rifle');
    assert.equal(v.hp, hp);
    passos(80);
    v.hp = hp;
    hurt(v, 50, P, 'rifle');
    assert.equal(v.hp, hp - 50);
  });
  test('o jogador recebe o dano da dificuldade, e tiro de precisão no corpo tem teto', () => {
    const v = duelo(10);
    for (const d of [0, 1, 2] as const) {
      G.dif = d;
      P.hp = P.max = 300;
      hurt(P, 100, v, 'rifle');
      assert.equal(P.hp, 300 - 100 * DIF[d].dm);
      P.hp = 300;
      hurt(P, 150, v, 'agulha');
      assert.equal(300 - P.hp, d < 2 ? Math.min(85, 150 * DIF[d].dm) : 150 * DIF[d].dm);
    }
  });
});

describe('abate', () => {
  test('conta para quem derrubou, e a assistência para quem feriu mais de 25', () => {
    const v = duelo(10),
      b = aliado();
    hurt(v, 30, b, 'rifle');
    hurt(v, 20, A.filter(a => a.team === 0 && !a.isP)[1], 'rifle');
    const [e] = ouve('abate', () => hurt(v, 60, P, 'rifle', {hd: true, dist: 40}));
    assert.ok(e.v === v && e.src === P && e.hd && e.dist === 40);
    assert.deepEqual([P.k, b.as, A.filter(a => a.team === 0 && !a.isP)[1].as, v.d], [1, 1, 0, 1]);
    assert.deepEqual(G.pts, [1, 0]);
  });
  test('cair sozinho dá ponto ao outro time', () => {
    duelo(10);
    kill(P, null, 'zepelim');
    assert.deepEqual(G.pts, [0, 1]);
    assert.equal(P.killer, null);
  });
  test('o jogador volta quando pede, depois de 4,5 s', () => {
    const v = duelo(10);
    kill(P, v, 'rifle');
    keys.Space = 1;
    passos(260);
    assert.equal(P.alive, false);
    passos(20);
    assert.equal(P.alive, true);
  });
  test('o abate do limite encerra a partida uma vez só', () => {
    const v = duelo(10);
    G.pts = [G.lim - 1, 0];
    const L = ouve('acabou', () => {
      kill(v, P, 'rifle');
      passos(5);
    });
    assert.equal(L.length, 1);
    assert.equal(G.estado, 'acaba');
    assert.deepEqual(G.pts, [G.lim, 0]);
  });
});

describe('explosão', () => {
  test('fere menos na borda e nada atrás de parede ou fora do raio', () => {
    const v = duelo(10),
      em = (d: number) => {
        v.hp = v.max = 1000;
        explode(V3(v.pos.x - d, 1.15, v.pos.z), 6, 125, P, 'frag');
        return 1000 - v.hp;
      };
    assert.ok(Math.abs(em(0.001) - 125) < 0.1);
    assert.ok(Math.abs(em(3) - 125 * (1 - 0.5 * 0.72)) < 0.01);
    assert.equal(em(6.1), 0);
  });
  test('barril explode no relógio da partida, e um puxa o outro', () => {
    duelo(10);
    const [a, b] = barrels,
      {x, z} = b;
    Object.assign(b, {x: a.x + 3, z: a.z}); // no pátio eles ficam longe demais um do outro
    const cedo = ouve('explosao', () => {
      hitBarrel(0, 99, P);
      passos(3);
    });
    assert.deepEqual([a.alive, cedo.length], [false, 0], 'faltam 60 ms');
    const L = ouve('explosao', () => passos(60));
    Object.assign(b, {x, z});
    assert.ok(L.length >= 2);
    assert.equal(b.alive, false);
  });
});
