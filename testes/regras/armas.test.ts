// Cadência, dano e recarga de cada arma, medidos na partida e comparados com a tabela.
import assert from 'node:assert/strict';
import {describe, test} from 'node:test';
import {PRIM, SEC, W, type IdArma} from '../../src/regras/armas.ts';
import {shoot} from '../../src/regras/combate.ts';
import {recarrega} from '../../src/regras/gatilho.ts';
import {PASSO} from '../../src/regras/passo.ts';
import {V3} from '../../src/nucleo/util.ts';
import {duelo, empunha, mouse, ouve, P, passos} from './palco.ts';

const TODAS: IdArma[] = [...PRIM, ...SEC],
  perto = (a: number, b: number, folga: number, o: string) =>
    assert.ok(Math.abs(a - b) <= folga, `${o}: ${a.toFixed(3)}, esperado ${b.toFixed(3)} (folga ${folga.toFixed(3)})`);

describe('cadência', () => {
  for (const id of TODAS)
    test(id, () => {
      duelo(20).alive = false;
      empunha(id, 999);
      const w = W[id],
        quando: number[] = [];
      for (let i = 0; i < 60 * 9; i++) {
        mouse.l = w.auto ? 1 : i % 2; // semiautomática: solta e aperta sem parar
        if (ouve('disparo', () => passos(1)).length) quando.push(i);
      }
      const entre = quando.slice(1).map((t, i) => (t - quando[i]) * PASSO),
        media = entre.reduce((s, x) => s + x, 0) / entre.length,
        certo = w.manivela ? 0.22 + 0.15 + w.manivela : 60 / w.rpm;
      assert.ok(entre.length > 3, `só ${quando.length} disparos`);
      perto(media, certo, w.auto ? 2.2 * PASSO : 5 * PASSO, 'segundos entre disparos');
    });
});

describe('dano', () => {
  const um = (id: IdArma, metros: number, altura: number) => {
    const v = duelo(metros);
    v.hp = v.max = 1000;
    const o = V3(P.pos.x, altura, P.pos.z);
    shoot(P, id, o, V3(1, 0, 0), o);
    return 1000 - v.hp;
  };
  for (const id of TODAS.filter(i => !W[i].proj))
    test(id, () => {
      const w = W[id];
      perto(um(id, 3, 1.15), w.dano[0], 1e-6, 'no peito, de perto');
      perto(um(id, 3, 1.63), w.dano[0] * w.cab, 1e-6, 'na cabeça');
      perto(um(id, 3, 0.4), w.dano[0] * 0.85, 1e-6, 'na perna');
      const meio = (w.alc[0] + w.alc[1]) / 2;
      if (meio < 34)
        perto(um(id, Math.round(meio) + 0.29, 1.15), (w.dano[0] + w.dano[1]) / 2, w.dano[0] * 0.06, 'no meio da queda');
    });
});

describe('recarga', () => {
  const ate = (f: () => boolean) => {
    let n = 0;
    while (!f() && n++ < 60 * 20) passos(1);
    return n * PASSO;
  };
  for (const id of TODAS)
    test(id, () => {
      duelo(20).alive = false;
      P.cls.v = 'colete';
      const w = W[id];
      for (const resto of [0, Math.max(0, w.pente - 1)]) {
        const a = empunha(id, resto),
          total = a.mag + a.res;
        recarrega();
        const t = ate(() => P.rl <= 0),
          falta = w.pente - resto;
        assert.equal(a.mag, w.pente, 'pente cheio');
        assert.equal(a.mag + a.res, total, 'nenhuma bala some nem aparece');
        // sobrou bala, ou não há ferrolho a puxar: recarga curta
        const curta = (resto || w.manivela) && !w.abre,
          certo = w.um ? 0.34 + falta * w.rec + (resto ? 0.4 : 0.66) : w.rec * (curta ? 0.74 : 1);
        perto(t, certo, (w.um ? falta + 3 : 2) * PASSO, 'segundos de recarga');
      }
    });
});
