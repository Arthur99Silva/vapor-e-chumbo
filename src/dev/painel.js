// Menu dev: abas e controles.
import {$, esc} from '../nucleo/dom.js';
import {G, mouse, P} from '../regras/estado.ts';
import {MAPA_PADRAO, MAPAS} from '../mapas/todos.ts';
import {MAPA} from '../regras/mapa.ts';
import {CLS_PADRAO, MIRAS_DE, PRIM, SEC, VANT, W} from '../regras/armas.ts';
import {ray} from '../regras/colisao.ts';
import {SER} from '../regras/series.ts';
import {arma} from '../regras/arma-na-mao.ts';
import {nasceP} from '../regras/nasce-jogador.ts';
import {opt} from '../regras/escolhas.ts';
import {qualidade} from '../render/imagem.js';
import {somCarga} from '../audio/mesa.js';
import {CICLASSE, corpoGeo} from '../atores/soldados.js';
import {vm} from '../jogador/vm.js';
import {icon} from '../ui/icones.js';
import {ICO} from '../ui/fotos.js';
import {salva} from '../ui/opcoes.js';
import {DEV} from './estado.js';
import {ANIMS, mil, nTri} from './dados.js';
import {ACAO, APOS, noJogador, SONS_DEV} from './acoes.js';

/* Painel */
const chave = (k, t) => `<button class="ch" data-t="${k}" aria-pressed="${!!DEV[k]}"><span>${t}</span><i></i></button>`,
  seg = (k, L, v = DEV[k]) =>
    `<div class="sg" role="group">${(Array.isArray(L) ? L : Object.entries(L)).map(([a, t]) => `<button data-s="${k}" data-v="${a}" aria-pressed="${String(v) === a}">${t}</button>`).join('')}</div>`,
  acoes = (L, n = 2) =>
    `<div class="ac" style="--n:${n}">${Object.entries(L)
      .map(([a, t]) => `<button data-a="${a}">${t}</button>`)
      .join('')}</div>`,
  faixa = (k, t, a, b, s) =>
    `<label class="fx"><span>${t}</span><input type="range" data-f="${k}" min="${a}" max="${b}" step="${s}" value="${DEV[k]}"></label>`;

const HM = {H: 'humano', M: 'mecânico'},
  HF = {H: 'humana', M: 'mecânica'};

const ABAS = {
  armas: [
    'Armas',
    () => {
      const a = P.mech ? P.arm[P.cur] : arma(),
        id = a.id,
        w = W[id],
        v = vm.cur,
        pt = v.partes ? Object.values(v.partes).reduce((s, m) => s + nTri(m.geometry), 0) : 0;
      return `<div class="grade">${PRIM.concat(SEC)
        .map(
          i =>
            `<button data-w="${i}" aria-pressed="${i === id}"><img src="${ICO[i]}" alt=""><b>${esc(W[i].nome)}</b></button>`,
        )
        .join('')}</div>
    <p class="nt">Dano ${w.dano[0]}${w.dano[1] !== w.dano[0] ? ` a ${w.dano[1]}` : ''}, ${w.rpm} tiros por minuto, pente de ${w.pente}. Modelo com ${mil(pt)} triângulos.</p>
    ${MIRAS_DE[id].length > 1 ? `<h2>Mira</h2>${seg('mira', Object.fromEntries(MIRAS_DE[id].map(m => [m, {ferro: 'Iron', colimador: 'Reflex', galvanica: 'Galvanic', prisma: 'Prism', luneta: 'Scope'}[m]])), P.cls.m)}` : ''}
    <h2>Animações</h2>${acoes({recarrega: 'Recarregar', vazia: 'Recarregar vazia', inspeciona: 'Inspecionar', troca: 'Trocar de arma', golpe: 'Golpe', arremessa: 'Arremessar'}, 3)}<div class="ac" style="--n:2"><button data-fogo>Atirar (segure)</button><button data-t="mirando" aria-pressed="${!!DEV.mirando}">Mirar</button></div>
    <h2>Arremesso</h2>${seg('gran', {frag: 'Gear', vapor: 'Steam', mina: 'Mine'}, P.cls.g)}
    <h2>Exame</h2>${chave('noAr', 'Arma no ar, sem as mãos')}<p class="nt">Com ela no ar, arraste para girar e use a roda para aproximar.</p>${seg('modelos', {novos: 'Modelos do Blender', antigos: 'Modelos anteriores'})}`;
    },
  ],
  soldados: [
    'Soldados',
    () => {
      if (DEV.cam !== 'vitrine')
        return '<p class="nt">A vitrine mostra os seis soldados lado a lado, longe da partida.</p><div class="ac" style="--n:1"><button data-vit>Abrir a vitrine</button></div>';
      const u = DEV.L.length === 1 && DEV.L[0],
        c = u && CICLASSE[u.cls.hat];
      return `<div class="ac" style="--n:4">${[['todos', 'Todos'], ...CLS_PADRAO.map(x => [x.hat, x.nome])].map(([k, n]) => `<button data-s="quem" data-v="${k}" aria-pressed="${DEV.quem === k}">${n}</button>`).join('')}</div>
    ${seg('time', {0: 'Brass Guild', 1: 'Soot Order'})}<p class="nt">${u ? `Braços: direito ${HM[c.b[0]]}, esquerdo ${HM[c.b[1]]}. Pernas: direita ${HF[c.p[0]]}, esquerda ${HF[c.p[1]]}. ${mil(nTri(corpoGeo(u.cls.hat, DEV.lod === 1 ? 1 : 0)))} triângulos.` : 'Escolha um para ver de perto.'} Arraste para girar, roda para aproximar, H esconde o menu.</p>
    ${u ? `<h2>Enquadrar</h2>${seg('foco', {corpo: 'Corpo', rosto: 'Rosto', arma: 'Arma', pernas: 'Pernas'})}` : ''}
    <h2>Animação</h2><div class="ac" style="--n:3">${Object.entries(ANIMS)
      .map(([k, t]) => `<button data-s="anim" data-v="${k}" aria-pressed="${DEV.anim === k}">${t}</button>`)
      .join('')}</div>${chave('gira', 'Girar sozinho')}
    <h2>Arma</h2><select data-e="armaV"><option value="classe">A da classe</option>${PRIM.map(i => `<option value="${i}"${DEV.armaV === i ? ' selected' : ''}>${esc(W[i].nome)}</option>`).join('')}</select>
    <h2>Lugar</h2>${seg('lugar', Object.fromEntries(Object.entries(MAPA.vitrine).map(([k, l]) => [k, l.nome])))}<h2>Nível de detalhe</h2>${seg(
      'lod',
      [
        ['auto', 'Automático'],
        ['0', 'De perto'],
        ['1', 'De longe'],
      ],
    )}`;
    },
  ],
  series: [
    'Séries',
    () =>
      `<p class="nt">Aciona na hora, sem precisar dos abates.</p>${Object.entries(SER)
        .map(
          ([k, s]) =>
            `<div class="sr">${icon(k)}<span><b>${s.nome}</b>${s.n} abates</span><button data-k="${k}" data-q="0">Sua</button>${k === 'colosso' ? '<i></i>' : `<button data-k="${k}" data-q="1">Inimiga</button>`}</div>`,
        )
        .join('')}<h2>Na partida</h2>${chave('prontas', 'Suas três séries sempre prontas')}`,
  ],
  partida: [
    'Partida',
    () => `<h2>Você</h2>${chave('imortal', 'Invencível')}${chave('fantasma', 'Invisível para os inimigos')}<h2>Munição</h2>${seg('muni', {normal: 'Normal', reserva: 'Reserva infinita', pente: 'Sem recarga'})}<h2>Vantagem</h2><div class="ac" style="--n:2">${Object.entries(
      VANT,
    )
      .map(([k, v]) => `<button data-s="vant" data-v="${k}" aria-pressed="${P.cls.v === k}">${v.nome}</button>`)
      .join('')}</div>${acoes({morrer: 'Morrer', renascer: 'Renascer'})}
    <h2>Autômatos</h2>${seg('bots', {normal: 'Normais', mansos: 'Não atiram', parados: 'Parados', fora: 'Ausentes'})}${seg('dif', {0: 'Aprendizes', 1: 'Oficiais', 2: 'Veteranos'}, G.dif)}${acoes({traz: 'Trazer um inimigo', renasce: 'Renascer todos', matai: 'Abater inimigos', mataa: 'Abater aliados'})}
    <h2>Fim de jogo</h2>${chave('semFim', 'Partida sem fim')}${acoes({vence: 'Terminar em vitória', perde: 'Terminar em derrota'})}<p class="nt">Partidas com o menu dev não somam experiência.</p><h2>Sorteio</h2>${acoes({repete: 'Repetir esta partida'}, 1)}<p class="nt">Semente ${G.semente}. Começa de novo com as mesmas classes, os mesmos pontos de nascimento e o mesmo sorteio.</p>`,
  ],
  cenario: [
    'Cenário',
    () =>
      `<h2>Mapa</h2><div class="ac" style="--n:2">${Object.values(MAPAS)
        .map(m => `<button data-m="${m.id}" aria-pressed="${m === MAPA}">${m.nome}</button>`)
        .join(
          '',
        )}</div><p class="nt">Trocar de mapa começa outra partida.</p>${MAPA === MAPA_PADRAO ? '' : `<h2>Alvos</h2>${seg('bots', {fora: 'Só as chapas', parados: 'Soldados nas marcas'})}${acoes({marcas: 'Apagar as marcas de tiro'}, 1)}`}<h2>Ir para</h2><div class="ac" style="--n:2">${Object.entries(
        MAPA.visitas,
      )
        .map(([k, p]) => `<button data-p="${k}">${p[0]}</button>`)
        .join(
          '',
        )}</div><h2>Acionar</h2>${acoes({valvulas: 'Abrir as válvulas', estoura: 'Explodir os barris', repoe: 'Repor os barris'}, 3)}<h2>Mostrar</h2>${chave('caixas', 'Caixas de colisão')}${chave('rotas', 'Rotas dos autômatos')}`,
  ],
  som: [
    'Som',
    () =>
      `${seg('som', {gravado: 'Gravações', sintese: 'Síntese antiga'})}<p class="nt">${somCarga.prontos} de ${somCarga.total} arquivos carregados${somCarga.falhas.length ? `; ${somCarga.falhas.length} falharam e usam a síntese` : ''}. Clique para ouvir; repita para ouvir as variações.</p>${chave('somLonge', 'Tocar a 35 metros')}${Object.entries(
        SONS_DEV,
      )
        .map(
          ([t, L]) =>
            `<h2>${t}</h2><div class="ac" style="--n:3">${L()
              .map(([k, n]) => `<button data-o="${k}">${n}</button>`)
              .join('')}</div>`,
        )
        .join('')}`,
  ],
  imagem: [
    'Imagem',
    () =>
      `<h2>Visão</h2>${seg('visao', {normal: 'Normal', argila: 'Argila', relevo: 'Relevo', arame: 'Arame'})}<h2>Clima</h2>${seg('clima', {sombrio: 'Sombrio', claro: 'Claro'})}<h2>Efeitos</h2>${chave('arte', 'Arte estilizada')}${chave('detalhe', 'Micro-acabamento')}${chave('luz', 'Luz calculada')}${chave('sombra', 'Sombras do sol')}${chave('nevoa', 'Névoa')}${chave('brilho', 'Brilho das lâmpadas')}${chave('raios', 'Raios de sol')}${faixa('expo', 'Exposição', 0.6, 3, 0.05)}<h2>Qualidade</h2>${seg(
        'qual',
        [
          ['auto', 'Automática'],
          ['0', 'Baixa'],
          ['1', 'Média'],
          ['2', 'Alta'],
        ],
        opt.q,
      )}<h2>Tela</h2>${chave('medidor', 'Medidores')}${chave('semHud', 'Esconder a interface')}${chave('semArma', 'Esconder a arma')}`,
  ],
};

DEV.pinta = () => {
  $('dv-abas').innerHTML = Object.entries(ABAS)
    .map(([k, [n]]) => `<button role="tab" data-b="${k}" aria-selected="${k === DEV.aba}">${n}</button>`)
    .join('');
  const c = $('dv-corpo'),
    y = c.dataset.b === DEV.aba ? c.scrollTop : 0;
  c.dataset.b = DEV.aba;
  c.innerHTML = ABAS[DEV.aba][1]();
  c.scrollTop = y;
  $('dv-pe').innerHTML = `<span>Tempo</span>${seg('ts', [
    ['0', 'Parado'],
    ['0.1', '0,1×'],
    ['0.25', '0,25×'],
    ['1', '1×'],
    ['2', '2×'],
  ])}<button data-a="quadro">+1 quadro</button><span>Câmera</span>${seg('cam', {jogador: 'Jogador', livre: 'Livre'})}<button data-a="zera">Restaurar</button>`;
};

{
  const D = $('dev'),
    acha = b => {
      for (const k of ['b', 't', 's', 'a', 'w', 'k', 'p', 'o', 'm'])
        if (b.dataset[k] !== undefined)
          return (
            `[data-${k}="${b.dataset[k]}"]` +
            (b.dataset.v !== undefined ? `[data-v="${b.dataset.v}"]` : '') +
            (b.dataset.q !== undefined ? `[data-q="${b.dataset.q}"]` : '')
          );
      return '[data-vit]';
    };
  D.onclick = e => {
    const b = e.target.closest('button');
    if (!b || G.estado !== 'jogo' || b.dataset.fogo !== undefined) return;
    const d = b.dataset,
      s = acha(b);
    if (d.o) return DEV.toca(d.o);
    if (d.m) return DEV.mapa(d.m);
    if (b.id === 'dv-x') return DEV.fecha();
    if (d.b) {
      const v = DEV.aba;
      DEV.aba = d.b;
      if (d.b === 'soldados') DEV.camera('vitrine');
      else if (v === 'soldados' && DEV.cam === 'vitrine') DEV.camera('jogador');
    } else if (d.vit !== undefined) DEV.camera('vitrine');
    else if (d.t) {
      if (d.t === 'noAr') {
        DEV.camera('jogador');
        DEV.poeNoAr(DEV.noAr ? 0 : 1);
      } else {
        if (d.t === 'mirando') noJogador();
        DEV[d.t] = DEV[d.t] ? 0 : 1;
        if (APOS[d.t]) APOS[d.t]();
      }
    } else if (d.s === 'mira') DEV.arma(P.cls.p, d.v);
    else if (d.s === 'gran') {
      P.cls.g = d.v;
      P.gr = 2;
    } else if (d.s === 'vant') {
      P.cls.v = d.v;
      P.max = d.v === 'colete' ? 125 : 100;
      P.hp = P.max;
    } else if (d.s === 'dif') G.dif = +d.v;
    else if (d.s === 'qual') {
      opt.q = $('o-q').value = d.v;
      qualidade();
      salva();
    } else if (d.s === 'cam') DEV.camera(d.v);
    else if (d.s) {
      DEV[d.s] = isNaN(d.v) ? d.v : +d.v;
      if (APOS[d.s]) APOS[d.s]();
    } else if (d.w) DEV.arma(d.w);
    else if (d.k) DEV.serie(d.k, +d.q);
    else if (d.p) {
      const [, x, z, a, h = 2, pitch = 0] = MAPA.visitas[d.p];
      DEV.camera('jogador');
      if (!P.alive) nasceP();
      P.pos.set(x, h - ray(x, h, z, 0, -1, 0, 20) + 0.02, z);
      P.vel.set(0, 0, 0);
      P.yaw = a;
      P.pitch = pitch;
      P.cr = false;
    } else if (d.a) ACAO[d.a]();
    if (!DEV.aberto) return;
    DEV.pinta();
    const n = D.querySelector(s);
    if (n) n.focus({preventScroll: true});
  };
  D.onpointerdown = e => {
    if (e.target.closest('[data-fogo]')) {
      noJogador();
      mouse.l = 1;
    }
  };
  addEventListener('pointerup', () => {
    if (DEV.aberto) mouse.l = 0;
    DEV.arr = 0;
  });
  D.oninput = e => {
    const t = e.target;
    if (t.dataset.f) DEV[t.dataset.f] = +t.value;
    else if (t.dataset.e) {
      DEV[t.dataset.e] = t.value;
      APOS[t.dataset.e]();
      DEV.pinta();
      D.querySelector(`[data-e="${t.dataset.e}"]`).focus({preventScroll: true});
    }
  };
}
