// Cena da primeira pessoa e troca da arma que aparece.
import * as THREE from 'three';
import {PI, TAU} from '../nucleo/util.js';
import {P} from '../nucleo/estado.js';
import {cv, toTex} from '../render/textura.js';
import {matGun} from '../render/materiais.js';
import {Painter} from '../render/pintor.js';
import {vmScene} from '../render/cena.js';
import {miraDe, W} from '../armas/dados.js';
import {grenadeGeo, wrench} from '../armas/granadas.js';
import {matMao} from '../armas/maos.js';
import {modeloArma} from '../armas/modelos.js';
import {antebraco, makeView, mao} from '../armas/vista.js';
import {vm} from './vm.js';

export let vmSun, vmHemi, vmLado, vmFlash, vmL, wrG, arrG;

export const _luz = Array(12).fill(0),
  luzM = Array(12).fill(1);

export function initView() {
  vmScene.add(vm.root);
  vm.root.rotation.order = 'YXZ';
  vmSun = new THREE.DirectionalLight(0xffc27c, 3.6);
  vmScene.add(
    vmSun,
    vmSun.target,
    (vmHemi = new THREE.HemisphereLight(0xc6d2da, 0x7a644a, 1.75)),
    (vmLado = new THREE.DirectionalLight(0xffffff, 0)),
    vmLado.target,
  );
  vmL = new THREE.PointLight(0xffb050, 0, 4, 1.5);
  vmScene.add(vmL);
  const c = cv(128);
  c.translate(64, 64);
  for (let i = 0; i < 9; i++) {
    c.rotate(TAU / 9 + 0.1);
    const g = c.createLinearGradient(0, 0, 60, 0);
    g.addColorStop(0, 'rgba(255,240,190,.95)');
    g.addColorStop(0.5, 'rgba(255,160,60,.5)');
    g.addColorStop(1, 'rgba(255,90,20,0)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -9);
    c.lineTo(i % 2 ? 62 : 40, 0);
    c.lineTo(0, 9);
    c.fill();
  }
  vmFlash = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: toTex(c.c, true),
      color: new THREE.Color(5, 4, 3),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  vmFlash.visible = false;
  vmScene.add(vmFlash);
  // braço solto: chave inglesa na direita, arremesso na esquerda
  const solto = (s, geo) => {
    const g = new THREE.Group(),
      mk = q => {
        const m = new THREE.Mesh(q, matGun);
        m.frustumCulled = false;
        return m;
      };
    g.rotation.order = 'YXZ';
    g.obj = mk(geo);
    g.mao = mk(mao(s));
    g.br = mk(antebraco(s));
    g.mao.material = g.br.material = matMao;
    g.br.scale.set(0.88, 0.88, 1);
    g.br.position.set(s * 0.03, -0.012, 0.055);
    g.add(g.obj, g.mao, g.br);
    g.visible = false;
    vmScene.add(g);
    return g;
  };
  const p = new Painter();
  p.push(0, 0, 0, PI / 2, 0, 0);
  wrench(p);
  p.pop();
  wrG = solto(1, p.build());
  arrG = solto(-1, grenadeGeo('frag'));
  arrG.obj.position.set(0.004, 0.012, -0.012);
}

export function view(id, mira) {
  mira = miraDe(id, mira);
  const k = id + '|' + mira;
  let v = vm.views[k];
  if (!v) {
    v = vm.views[k] = makeView(id, mira);
    vm.root.add(v.r);
  }
  for (const q in vm.views) vm.views[q].r.visible = q === k;
  if (!vm.quieto) {
    modeloArma(id);
    if (mira !== 'ferro') modeloArma('miras');
  }
  return (vm.cur = v);
}

export const arma = () => (P.mech ? {id: 'colosso', mag: 999, res: 0} : P.arm[P.cur]),
  W0 = () => W[arma().id],
  verP = () => view(arma().id, P.cur ? 'ferro' : P.cls.m);
