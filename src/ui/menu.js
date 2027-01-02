// Menu: classes, séries e opções.
import {$, esc} from '../nucleo/dom.js';
import {GRAN, MIRA, MIRAS_DE, PRIM, SEC, VANT, W} from '../regras/armas.ts';
import {SER} from '../regras/series.ts';
import {classes, opt} from '../regras/escolhas.ts';
import {qualidade} from '../render/imagem.js';
import {CORES, corRet} from '../armas/reticulas.js';
import {mesa} from '../audio/mesa.js';
import {view} from '../jogador/vista.js';
import {icon} from './icones.js';
import {ICO} from './fotos.js';
import {miniRet} from './mini-mira.js';
import {salva} from './opcoes.js';

const SLOTS = [
  ['p', 'Arma principal', W, PRIM],
  ['m', 'Mira', MIRA, c => MIRAS_DE[c.p]],
  ['s', 'Arma secundária', W, SEC],
  ['g', 'Arremesso', GRAN, Object.keys(GRAN)],
  ['v', 'Vantagem', VANT, Object.keys(VANT)],
];

let verSec = false;

const PAT = [
  'Aprendiz',
  'Foguista',
  'Rebitador',
  'Maquinista',
  'Mestre de caldeira',
  'Engenheiro-chefe',
  'Barão do vapor',
  'Lenda de latão',
];

export function menuUI() {
  const c = classes[opt.cls];
  $('lista').innerHTML = classes
    .map((k, i) => `<button data-c="${i}" aria-pressed="${i === opt.cls}">${esc(k.nome)}</button>`)
    .join('');
  $('slots').innerHTML = SLOTS.map(([k, r, T, L]) =>
    k === 'p' || k === 's'
      ? `<h2>${r}</h2><div class="grade">${L.map(i => `<button data-k="${k}" data-i="${i}" aria-pressed="${c[k] === i}"><img src="${ICO[i]}" alt=""><b>${esc(W[i].nome)}</b></button>`).join('')}</div>`
      : `<div class="linha"><button data-k="${k}" data-d="-1" aria-label="${r}: anterior">‹</button><div${k === 'm' ? ' class="mini"' : ''}><div><small>${r}</small><b>${esc(T[c[k]].nome)}</b><span>${esc(T[c[k]].tipo || T[c[k]].d)}</span></div>${k === 'm' ? `<img src="${miniRet(c.m)}" alt="">` : ''}</div><button data-k="${k}" data-d="1" aria-label="${r}: próxima">›</button></div>`,
  ).join('');
  const w = W[verSec ? c.s : c.p];
  $('barras').innerHTML = ['Dano', 'Cadência', 'Alcance', 'Agilidade']
    .map((n, i) => `<span>${n}</span><i style="--v:${w.eq[i]}%"></i>`)
    .join('');
  $('f-nome').textContent = w.nome;
  $('f-tipo').textContent = w.tipo;
  $('series').innerHTML = Object.keys(SER)
    .map(
      k =>
        `<button data-k="${k}" aria-pressed="${opt.ser.includes(k)}">${icon(k)}<span><b>${SER[k].nome}</b>${SER[k].n} abates. ${SER[k].d}</span></button>`,
    )
    .join('');
  const n = Math.floor(Math.sqrt(opt.xp / 400)),
    a = n * n * 400,
    b = (n + 1) ** 2 * 400;
  $('patente').innerHTML =
    `<b>Nível ${n + 1}, ${PAT[Math.min(PAT.length - 1, (n / 3) | 0)]}</b><br>${b - opt.xp} pontos para o próximo nível<i style="--v:${((opt.xp - a) / (b - a)) * 100}%"></i>`;
  view(verSec ? c.s : c.p, verSec ? 'ferro' : c.m);
}

$('lista').onclick = e => {
  const b = e.target.closest('button');
  if (b) {
    opt.cls = +b.dataset.c;
    verSec = false;
    menuUI();
    salva();
  }
};

$('slots').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const c = classes[opt.cls];
  let [k, , , L] = SLOTS.find(s => s[0] === b.dataset.k);
  if (typeof L === 'function') L = L(c);
  if (b.dataset.i) {
    c[k] = b.dataset.i;
    if (k === 'p') c.m = MIRAS_DE[c.p][0];
    verSec = k === 's';
    menuUI();
    salva();
    $('slots').querySelector(`[data-i="${b.dataset.i}"]`).focus({preventScroll: true});
    return;
  }
  c[k] = L[(L.indexOf(c[k]) + +b.dataset.d + L.length) % L.length];
  verSec = false;
  menuUI();
  salva();
  const f = $('slots').querySelector(`[data-k="${k}"][data-d="${b.dataset.d}"]`);
  if (f) f.focus({preventScroll: true});
};

$('series').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const k = b.dataset.k;
  if (opt.ser.includes(k)) {
    if (opt.ser.length > 1) opt.ser = opt.ser.filter(x => x !== k);
  } else {
    opt.ser.push(k);
    if (opt.ser.length > 3) opt.ser.shift();
  }
  menuUI();
  salva();
};

$('abas').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  for (const t of $('abas').children) {
    const on = t === b;
    t.setAttribute('aria-selected', on);
    $('aba-' + t.dataset.a).hidden = !on;
  }
};

for (const [id, k, f] of [
  ['o-dif', 'dif', Number],
  ['o-lim', 'lim', Number],
  ['o-sens', 'sens', Number],
  ['o-fov', 'fov', Number],
  ['o-sensm', 'sensM', Number],
  ['o-alt', 'alt', Number],
  ['o-cor', 'cor', String],
  ['o-ass', 'ass', String],
  ['o-vol', 'vol', Number],
  ['o-q', 'q', String],
]) {
  $(id).value = opt[k];
  $(id).oninput = () => {
    opt[k] = f($(id).value);
    if (k === 'vol' && mesa.master) mesa.master.gain.value = opt.vol;
    if (k === 'q') qualidade();
    if (k === 'cor') {
      corRet.value.set(CORES[opt.cor]);
      menuUI();
    }
    salva();
  };
}
