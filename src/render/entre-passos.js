// A partida anda a 60 passos por segundo; a tela, na velocidade que o computador aguentar. Entre um passo e o outro, este arquivo desenha o meio do caminho.
//   guarda()     depois de cada passo: anota onde cada peça que se move ficou
//   entre(k)     antes de desenhar: leva tudo para a fração k entre o passo anterior (0) e o último (1)
//   devolve()    depois de desenhar: devolve as posições verdadeiras, para as animações não lerem o meio do caminho
import {camera} from './cena.js';

const fontes = [],
  SALTO = 2; // metros num passo só: nasceu em outro lugar, e não andou até lá
let passo = 0,
  movidas = [];

/** f devolve as peças a acompanhar, com tudo o que está dentro delas. */
export const acompanha = f => {
  fontes.push(f);
};

function anota(o) {
  if (!o.visible) return;
  if (o.matrixAutoUpdate) o.updateMatrix();
  const m = o.matrix.elements,
    s = (o.entre ??= {n: -1, de: new Float64Array(16), ate: new Float64Array(16)});
  s.de.set(s.n === passo - 1 ? s.ate : m);
  s.ate.set(m);
  s.n = passo;
  const {de, ate} = s;
  if (Math.abs(ate[12] - de[12]) + Math.abs(ate[13] - de[13]) + Math.abs(ate[14] - de[14]) > SALTO) de.set(ate);
  else
    for (let i = 0; i < 15; i++)
      if (de[i] !== ate[i]) {
        movidas.push(o);
        break;
      }
  for (const f of o.children) anota(f);
}

const C = {n: -1, de: new Float64Array(7), ate: new Float64Array(7)},
  leCamera = L => {
    const {position: p, rotation: r} = camera;
    L[0] = p.x;
    L[1] = p.y;
    L[2] = p.z;
    L[3] = r.x;
    L[4] = r.y;
    L[5] = r.z;
    L[6] = camera.fov;
  },
  poeCamera = k => {
    const L = C.de.map((a, i) => a + (C.ate[i] - a) * k);
    camera.position.set(L[0], L[1], L[2]);
    camera.rotation.set(L[3], L[4], L[5]);
    if (Math.abs(camera.fov - L[6]) > 1e-4) {
      camera.fov = L[6];
      camera.updateProjectionMatrix();
    }
  };

/** O mouse girou a mira: as duas pontas giram juntas, e a resposta aparece já neste quadro. */
export function giraCamera(dy, dx) {
  for (const L of [C.de, C.ate]) {
    L[3] += dx;
    L[4] += dy;
  }
}

export function guarda() {
  passo++;
  movidas = [];
  for (const f of fontes) for (const o of f()) anota(o);
  C.de.set(C.ate);
  leCamera(C.ate);
  const d = Math.hypot(C.ate[0] - C.de[0], C.ate[1] - C.de[1], C.ate[2] - C.de[2]);
  if (C.n !== passo - 1 || d > SALTO) C.de.set(C.ate);
  C.n = passo;
}

/** Esquece o passo anterior: a câmera trocou de dono. */
export const corta = () => {
  C.n = -1;
};

/** A câmera está no último passo da partida, e não no menu. */
export const temPasso = () => C.n === passo;

export function entre(k) {
  if (!temPasso()) return;
  poeCamera(k);
  if (k === 1) return;
  for (const o of movidas) {
    const {de, ate} = o.entre,
      m = o.matrix.elements;
    for (let i = 0; i < 15; i++) m[i] = de[i] + (ate[i] - de[i]) * k;
    o.entre.auto = o.matrixAutoUpdate;
    o.matrixAutoUpdate = false;
    o.matrixWorldNeedsUpdate = true;
  }
}

export function devolve(k) {
  if (!temPasso()) return;
  if (k !== 1)
    for (const o of movidas) {
      o.matrix.fromArray(o.entre.ate);
      o.matrixAutoUpdate = o.entre.auto;
    }
  poeCamera(1);
}
