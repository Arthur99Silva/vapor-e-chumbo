// Tabela do placar.
import {esc} from '../nucleo/util.js';
import {A, G} from '../nucleo/estado.js';

export function tabela(menu) {
  const C = menu ? ['Nome', 'Pontos', 'Abates', 'Mortes', 'Assist.'] : ['Name', 'Score', 'Kills', 'Deaths', 'Assists'];
  return [0, 1]
    .map(
      t =>
        `<div class="eq ${t ? 'ti' : 'ta'}"><span>${t ? 'Soot Order' : 'Brass Guild'}</span><span>${G.pts[t]}</span></div><table><thead><tr>${C.map(n => `<th>${n}</th>`).join('')}</tr></thead><tbody>${A.filter(
          a => a.team === t,
        )
          .sort((a, b) => b.sc - a.sc)
          .map(
            a =>
              `<tr class="${a.isP ? 'eu' : ''}"><td>${esc(a.nome)}</td><td>${a.sc}</td><td>${a.k}</td><td>${a.d}</td><td>${a.as}</td></tr>`,
          )
          .join('')}</tbody></table>`,
    )
    .join('');
}
