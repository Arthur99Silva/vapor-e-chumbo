// O que o HUD mostra quando as regras contam alguma coisa. Os textos da partida ficam todos aqui.
import {$} from '../nucleo/dom.js';
import {serOrd} from '../regras/escolhas.ts';
import {P} from '../regras/estado.ts';
import {quando} from '../regras/eventos.ts';
import {SER} from '../regras/series.ts';
import {hud} from './hud.js';

const PONTOS = {
    assistencia: 'Assist',
    sentinela: 'Sentry destroyed',
    zepelim: 'Zeppelin down',
  },
  MULTI = ['Double kill', 'Triple kill', 'Quad kill', 'Disassembly line'],
  MEDALHAS = {
    primeira: ['gear', 'First spark'],
    cabeca: ['head', 'Headshot'],
    longe: ['long', 'Longshot'],
    chave: ['chave', 'Final turn'],
    fim: ['fim', 'Streak ended'],
    vinganca: ['ving', 'Payback'],
  };

// série: [do jogador, de um aliado, do inimigo], cada um [título, frase]; {} vira o nome de quem chamou
const SERIES = {
  coruja: [
    ['Owl airborne', 'Enemies shown on radar'],
    ['Friendly owl airborne', 'Sent by {}'],
    ['Enemy owl airborne', 'Sent by {}'],
  ],
  morteiro: [
    ['Barrage inbound', 'Called in by {}'],
    ['Barrage inbound', 'Called in by {}'],
    ['Enemy mortars', 'Find a roof'],
  ],
  zepelim: [
    ['Zeppelin in position', 'Guns trained on the yard'],
    ['Friendly zeppelin', 'Called in by {}'],
    ['Enemy zeppelin', 'Shoot it down or get indoors'],
  ],
  badalada: [
    ['Final Toll', 'The Great Clock is about to strike'],
    ['Final Toll', 'The Great Clock is about to strike'],
    ['Final Toll', 'The enemy bell is about to toll'],
  ],
};

quando('nasce', ({a}) => {
  if (!a.isP) return;
  hud.classe();
  $('morto').hidden = true;
});
quando('dano', ({v, src, hd}) => {
  if (src && src.isP && v !== src) hud.marca(hd, false);
  if (v.isP) hud.dir(src);
});
quando('acertaSerie', ({destruiu}) => hud.marca(false, destruiu));
quando('abate', ({v, src, causa, hd}) => {
  hud.feed(src, v, causa, hd);
  if (src && src.isP) hud.marca(hd, true);
  if (!v.isP) return;
  $('cabine').hidden = true;
  hud.tele(false);
  hud.morte(src, causa);
});
quando('pontos', ({n, motivo, nome}) => hud.pts(n, nome || PONTOS[motivo]));
quando('medalha', ({k, n}) => {
  if (k === 'multi') hud.medalha('multi', MULTI[Math.min(3, n - 2)]);
  else hud.medalha(...MEDALHAS[k]);
});

quando('serie', ({k, dono}) => {
  const de = SERIES[k];
  if (!de) return;
  const [t, s] = de[dono.isP ? 0 : dono.team === P.team ? 1 : 2];
  hud.avisa(t, s.replace('{}', dono.nome));
});
quando('seriePronta', ({k}) => hud.avisa(SER[k].nome, `Ready. Press ${3 + serOrd().indexOf(k)}`));
quando('serieNegada', ({k, motivo, faltam}) =>
  hud.nota(
    motivo === 'semLugar'
      ? 'No room here'
      : motivo === 'jaTem'
        ? 'A friendly zeppelin is already up'
        : `${faltam} more kills for ${SER[k].nome}`,
  ),
);
quando('zepelimCai', ({src, team}) =>
  hud.avisa('Zeppelin down', `${src ? src.nome : 'Someone'} shot down ${team ? 'the enemy' : 'our'} zeppelin`),
);
quando('sino', ({n}) => {
  if (n === 3) hud.clarao(0.75);
});
quando('mapa', ({on}) => hud.mira(on));
quando('valvula', ({a}) => {
  if (a.isP) hud.nota('Valve open: the jet burns and blinds enemies');
});
quando('semGranada', () => hud.nota('No grenades'));
quando('armaNaMao', () => {
  hud.armaT = '';
});
quando('colosso', ({entra, destruido}) => {
  $('cabine').hidden = !entra;
  if (entra) hud.anima('cabine');
  else if (destruido) hud.avisa('Colossus destroyed', 'You crawled out in one piece');
  else hud.avisa('Pressure spent', 'The colossus has stopped');
});
