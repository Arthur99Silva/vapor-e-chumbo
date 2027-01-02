// Séries de abates: quando são ganhas, o que fazem e quando acabam.
import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {kill} from '../../src/regras/combate.ts';
import {serOrd} from '../../src/regras/escolhas.ts';
import {SER, type IdSerie} from '../../src/regras/series.ts';
import {usaSerie} from '../../src/regras/usa-serie.ts';
import {Zepelim} from '../../src/regras/zepelim.ts';
import {A, duelo, G, opt, ouve, P, partida, passos} from './palco.ts';

const TODAS = Object.keys(SER) as IdSerie[],
  abates = (n: number) => {
    for (let i = 0; i < n; i++) {
      const v = A.filter(a => a.team === 1)[i % 6];
      v.alive = true;
      kill(v, P, 'rifle');
    }
  },
  da = (k: IdSerie) => {
    opt.ser = [k];
    P.pr[k] = 1;
    return () => usaSerie(0);
  };

describe('ganhar', () => {
  for (const k of TODAS)
    test(k, () => {
      opt.ser = [k];
      duelo(10);
      P.cls.v = 'colete';
      abates(SER[k].n - 1);
      assert.equal(P.pr[k] ?? 0, 0);
      const L = ouve('seriePronta', () => abates(1));
      assert.deepEqual([P.pr[k], L.length], [1, 1]);
    });
  test('a caldeira extra poupa um abate', () => {
    opt.ser = ['coruja'];
    duelo(10);
    P.cls.v = 'caldeira';
    abates(SER.coruja.n - 1);
    assert.equal(P.pr.coruja, 1);
  });
  test('na tela, as séries vão da mais barata à mais cara', () => {
    opt.ser = ['badalada', 'coruja', 'zepelim'];
    assert.deepEqual(serOrd(), ['coruja', 'zepelim', 'badalada']);
  });
});

describe('usar', () => {
  test('sem ter a série, recusa e diz quantos abates faltam', () => {
    opt.ser = ['coruja'];
    duelo(10);
    P.cls.v = 'colete';
    abates(1);
    const [e] = ouve('serieNegada', () => usaSerie(0));
    assert.deepEqual([e.motivo, e.faltam], ['faltam', 2]);
  });
  test('coruja mostra os inimigos por 25 s', () => {
    duelo(10);
    da('coruja')();
    assert.ok(Math.abs(G.uav[0] - G.t - 25) < 1e-9);
    passos(60 * 24);
    assert.equal(G.ent.length, 1);
    passos(90);
    assert.equal(G.ent.length, 0);
  });
  test('sentinela derruba quem passa na frente e sai depois de 45 s', () => {
    const v = duelo(12);
    da('sentinela')();
    passos(180);
    assert.equal(v.alive, false);
    passos(60 * 43);
    assert.equal(G.ent.length, 0);
  });
  test('barragem só é gasta com os três alvos marcados', () => {
    duelo(10);
    const L = ouve('mapa', da('morteiro'));
    assert.deepEqual([L[0].on, P.mapa, P.pr.morteiro], [true, true, 1]);
  });
  test('zepelim com vida zerada cai, explode e sai', () => {
    duelo(10);
    const z = new Zepelim(1, A.filter(a => a.team === 1)[0]),
      xp = P.xp;
    z.hurt(2000, P, 'rifle');
    assert.equal(P.xp, xp + 200);
    const L = ouve('explosao', () => passos(60 * 5));
    assert.equal(L.filter(e => e.r === 7).length, 1); // as outras são barris que ela alcança
    assert.equal(z.alive, false);
  });
  test('colosso absorve o dano e devolve o jogador inteiro', () => {
    const v = duelo(10);
    da('colosso')();
    assert.ok(P.mech);
    passos(60 * 41);
    assert.equal(P.mech, null);
    assert.equal(P.hp, P.max);
    void v;
  });
  test('a badalada derruba o time inimigo inteiro', () => {
    partida();
    passos(90);
    da('badalada')();
    const antes = A.filter(a => a.team === 1).map(a => a.d);
    passos(60 * 5);
    A.filter(a => a.team === 1).forEach((a, i) => assert.ok(a.d > antes[i], a.nome));
  });
});
