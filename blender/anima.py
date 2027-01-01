"""Clipes de animação dos soldados.

    python anima.py             refaz todos, confere o contato com o chão, grava out/animacoes.pkl e out/anima.blend
    python anima.py folha cor_f morre_tras   também desenha os quadros em boneco de palitos (out/folha.png)
    python3 empacota.py anima && sh ../build.sh

Os alvos (quadril, pés, mãos, tronco, olhar, arma) são tabelas de quadros-chave; quem interpola é a curva do Blender (bezier automática), e pernas
e braços saem por cinemática inversa, com a mesma conta que o jogo usa. A marcha é gerada: o apoio do pé anda para trás na velocidade exata do corpo,
rola do calcanhar à ponta, e o quadril, o tronco e a cabeça respondem à passada. Eixos do jogo: y para cima, -z para a frente, +x à direita.
Ângulos em graus, na ordem giro (y), inclinação (x), tombo (z): x positivo olha para cima, y positivo vira à esquerda, z positivo tomba à esquerda."""
import bpy, os, sys, pickle
from math import *
import numpy as np
from ossos import *
AQUI = os.path.dirname(os.path.abspath(__file__)) + '/'; OUT = AQUI + 'out/'; FPS = 30
V = lambda *a: np.array(a, float); I3 = np.eye(3)


# ── contas ──
def un(v): return v / (np.linalg.norm(v) + 1e-12)
def E(x=0, y=0, z=0):
    x, y, z = radians(x), radians(y), radians(z); a, b, c, d, e, f = cos(x), sin(x), cos(y), sin(y), cos(z), sin(z)
    return V((c, 0, d), (0, 1, 0), (-d, 0, c)) @ V((1, 0, 0), (0, a, -b), (0, b, a)) @ V((e, -f, 0), (f, e, 0), (0, 0, 1))
def quat(M):
    t = np.trace(M)
    if t > 0: s = sqrt(t + 1) * 2; q = V((M[2, 1] - M[1, 2]) / s, (M[0, 2] - M[2, 0]) / s, (M[1, 0] - M[0, 1]) / s, s / 4)
    else:
        i = int(np.argmax(np.diag(M))); j, k = (i + 1) % 3, (i + 2) % 3; s = sqrt(1 + M[i, i] - M[j, j] - M[k, k]) * 2; q = np.zeros(4); q[i] = s / 4; q[j] = (M[j, i] + M[i, j]) / s; q[k] = (M[k, i] + M[i, k]) / s; q[3] = (M[k, j] - M[j, k]) / s
    return un(q)
def parte(M, t):
    """fração t de uma rotação"""
    q = quat(M); q = q if q[3] >= 0 else -q; a = acos(min(1, q[3])); s = sin(a)
    if s < 1e-6: return I3
    return gira(q[:3] / s, 2 * a * t)
def gira(e, a): e = un(e); K = V((0, -e[2], e[1]), (e[2], 0, -e[0]), (-e[1], e[0], 0)); return I3 + sin(a) * K + (1 - cos(a)) * K @ K
def rumo(R): return atan2(-R[2, 0], R[0, 0])  # giro em torno da vertical, mesmo com o pé inclinado
def base(y, n): Y = un(y); X = un(n - Y * (Y @ n)); return np.stack([X, Y, np.cross(X, Y)], 1)
LADO = {'coxaR': (9, 10, 13), 'coxaL': (11, 12, 14), 'bracoR': (3, 4, 5), 'bracoL': (6, 7, 8)}
def membro(k, S, W, polo):
    """resolve dois segmentos de S até W dobrando para o lado do polo; devolve as rotações dos dois ossos e o quanto esticou"""
    a, b, c = LADO[k]; r1, r2 = REP[b] - REP[a], REP[c] - REP[b]; l1, l2 = np.linalg.norm(r1), np.linalg.norm(r2); dr = un(r1 + r2); pr = un(r1 - dr * (r1 @ dr)) if not k.startswith('coxa') else V(0, 0, -1.)
    nr = np.cross(dr, pr); d = W - S; r = np.linalg.norm(d); est = r / (l1 + l2); r = min(r, (l1 + l2) * .9985); d = un(d); p = un(polo - d * (polo @ d)); x = (l1 ** 2 - l2 ** 2 + r * r) / (2 * r); M = S + d * x + p * sqrt(max(0, l1 ** 2 - x * x)); W = S + d * r; n = np.cross(d, p)
    return base(M - S, n) @ base(r1, nr).T, base(W - M, n) @ base(r2, nr).T, est, M, W


class Pose:
    """Monta um quadro a partir dos alvos. Guarda rotações locais (relativas ao pai), quadril, tornozelos, apoio, arma e mão esquerda."""
    def __init__(s): s.q = [I3] * 17; s.pel = V(0, 0, 0); s.pe = [REP[13], REP[14]]; s.ap = [0, 0]; s.arma = (V(0, 0, 0), I3); s.mE = np.zeros(8); s.est = 0
    def mundo(s):
        D = [None] * 17; P = [None] * 17
        for b in (0, 15, 1, 16, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 11, 12, 14):
            p = PAI[b]
            if p < 0: D[b] = s.q[b]; P[b] = REP[b] + s.pel
            else: D[b] = D[p] @ s.q[b]; P[b] = P[p] + D[p] @ (REP[b] - REP[p])
        return D, P
    def tronco(s, pel, rq, rl, rp, olhar=None, rn=I3, rc=I3):
        s.pel = pel; s.q[0], s.q[15], s.q[1] = rq, rl, rp
        if olhar is None: s.q[16], s.q[2] = rn, rc
        else: T = (rq @ rl @ rp).T @ olhar; s.q[16] = parte(T, .45); s.q[2] = s.q[16].T @ T
        return s
    def pernas(s, W, R, joelho=(8, 8)):
        D, P = s.mundo()
        for i, (k, c, f) in enumerate((('coxaR', 9, 13), ('coxaL', 11, 14))):
            polo = V(*joelho[i]) if np.ndim(joelho[i]) else E(0, degrees(rumo(R[i])) * .5 - (1 if i == 0 else -1) * joelho[i]) @ V(0, 0, -1)
            A, B, e, M, w = membro(k, P[c], W[i], polo); s.q[c] = D[0].T @ A; s.q[c + 1] = A.T @ B; s.q[f] = B.T @ R[i]; s.est = max(s.est, e); s.pe[i] = w
        return s
    def bracos(s, H, polo, maos=None):
        """mãos por alvo no espaço da raiz; a mão acompanha o antebraço, com a flexão pedida"""
        D, P = s.mundo()
        for i, k in enumerate(('bracoR', 'bracoL')):
            a, b, c = LADO[k]; A, B, e, M, w = membro(k, P[a], H[i], polo[i]); s.q[a] = D[1].T @ A; s.q[b] = A.T @ B; s.q[c] = maos[i] if maos else I3
        return s


# ── curvas do Blender ──
def curva(act, nome, K):
    """K: [(segundo, (valores))]. Uma F-Curve por valor, alças automáticas que não passam do ponto."""
    cb = act.layers[0].strips[0].channelbag(act.slots[0], ensure=True); fc = []
    for i in range(len(K[0][1])):
        f = cb.fcurves.new(f'["{nome}"]', index=i); f.keyframe_points.add(len(K))
        for p, (t, v) in zip(f.keyframe_points, K): p.co = (t * FPS, v[i]); p.interpolation = 'BEZIER'; p.handle_left_type = p.handle_right_type = 'AUTO_CLAMPED'
        f.update(); fc.append(f)
    return lambda t: np.array([f.evaluate(t * FPS) for f in fc])
def acao(nome):
    a = bpy.data.actions.new('alvos_' + nome); a.slots.new('OBJECT', nome); a.layers.new('alvos').strips.new(type='KEYFRAME'); a.use_fake_user = True; return a
CLIPES = {}
def clipe(nome, n, fn, laco=False, **meta):
    L = [fn(i / FPS if not laco else i / n) for i in range(n if laco else n + 1)]; CLIPES[nome] = dict(L=L, laco=laco, n=len(L), **meta); return L
def quadros(nome, dur, canais, monta, **meta):
    a = acao(nome); C = {k: curva(a, k, K) for k, K in canais.items()}; return clipe(nome, int(round(dur * FPS)), lambda t: monta({k: c(t) for k, c in C.items()}, t), **meta)
def periodica(K):
    """curva suave que fecha em laço, pelos pontos (fase, valor)"""
    K = sorted((p % 1, v) for p, v in K); a = acao('ciclo'); f = curva(a, 'c', [(p + j, (v,)) for j in (-1, 0, 1) for p, v in K]); return lambda p: float(f(p % 1)[0])


# ── apoio do pé ──
CHAO_BOLA = .007
def tornozelo(bola, R, alt=0):
    """tornozelo para o pé encostar no chão: gira no calcanhar se a ponta está levantada, na bola do pé se o calcanhar subiu"""
    inc = -R[1, 2]  # > 0: ponta para cima
    if inc >= 0: F = gira(V(0, 1, 0), rumo(R)); c = bola + F @ (CALCANHAR - BOLA); return c - R @ CALCANHAR + V(0, alt, 0)
    return bola - R @ BOLA + V(0, alt, 0)


# ═════════ Locomoção ═════════
GIRO = -20  # o tronco fica de lado para a arma: ombro esquerdo à frente
def marcha(nome, v, L, beta, ang, larg, H, pit, baixa, osc, sway, yq, zq, inc, arma=(1, 1), aberto=8, N=32, corre=True, tx=0., cz=0., quad=0., sai=.7, chega=.9):
    """v: velocidade de projeto (m/s); L: passada inteira, dois passos (m); beta: fração no chão; ang: direção em graus (0 frente, 90 direita)."""
    a = radians(ang); d = V(sin(a), 0, -cos(a)); fr = cos(a); la = sin(a); A = beta * L; P = periodica(pit); c0 = -.06 * A if corre else 0
    def fn(ph):
        W = []; Rs = []; ap = []
        for i in (0, 1):
            sg = 1 if i == 0 else -1; p = (ph + .5 * i) % 1; u = (p - beta) / (1 - beta)
            if p < beta: s = A * (.5 - p / beta) + c0; alt = 0
            else:
                m = -L * (1 - beta); h = u * u * (3 - 2 * u); s = -A / 2 + A * h + m * sai * (u ** 3 - 2 * u * u + u) + m * chega * (u ** 3 - u * u) + c0; alt = H * max(0, sin(pi * u ** .72)) ** .85
            x = sg * larg; cruza = -la * s * sg * .5 - .5 * abs(la) * (.5 - .5 * tanh((sg * la * s + larg) * 9)) * 0
            b = V(x, CHAO_BOLA, 0) + d * s + V(0, 0, (-.055 if i else .055) * abs(la)) + BOLA * V(1, 0, 1) * .0; b = b + V(0, 0, REP[13][2] + BOLA[2] + cz); R = E(P(p), -sg * aberto, 0); W.append(tornozelo(b, R, alt)); Rs.append(R); ap.append(1. if p < beta - .03 or p > .985 else 0.)
        w = 2 * pi * ph; md = pi * beta; y = -osc * cos(2 * w - (2 * md if corre else .75)); Y = yq * cos(w) * (fr if abs(fr) > .3 else .3); Z = zq * cos(w - md)
        pel = V(sway * cos(w - md), -baixa + y, 0) + d * tx; rq = E(quad - inc * .25 * fr + 1.5 * cos(2 * w - 2 * md), Y, Z - inc * .2 * la)
        rl = E(-inc * .35 * fr, -Y * .75, -Z * .7 - inc * .3 * la); rp = E(-inc * .4 * fr - 1.2 * cos(2 * w - 2 * md - .6), GIRO - Y * .95, -Z * .5 - inc * .3 * la)
        q = Pose().tronco(pel, rq, rl, rp, E(-inc * .12 * fr + .8 * cos(2 * w - 2 * md - 1.1), 0, -Z * .1)).pernas(W, Rs); q.ap = ap
        k, j = arma; q.arma = (V(.006 * k * cos(w - md - .5), -.45 * y * j, .007 * k * cos(2 * w - 1)), E(1.5 * k * cos(2 * w - 2 * md - 1.), 1.9 * k * cos(w - .5), 2.2 * k * cos(w - md - .4))); return q
    return clipe(nome, N, fn, laco=True, v=v, passada=L)


PA = [(0, 17), (.07, 2), (.13, 0), (.36, 0), (.5, -20), (.61, -50), (.70, -54), (.82, -12), (.93, 15)]       # caminhada: calcanhar, planta, ponta
PC = [(0, 6), (.04, 0), (.14, 0), (.22, -26), (.3, -56), (.44, -80), (.62, -52), (.80, -10), (.93, 8)]           # corrida
PT = [(0, -22), (.1, -4), (.2, 0), (.42, 0), (.56, 6), (.66, 10), (.8, -8), (.92, -24)]                        # de costas: chega pela ponta
PL = [(0, -4), (.08, 0), (.34, 0), (.5, -18), (.62, -30), (.78, -16), (.92, -6)]                               # de lado
marcha('and_f', 1.9, 1.36, .58, 0, .085, .045, PA, .060, .016, .020, 5, 3.2, 5, corre=False)
marcha('and_t', 1.7, 1.16, .60, 180, .095, .05, PT, .065, .014, .020, 3.5, 3, 3, corre=False)
marcha('and_d', 1.7, 1.06, .56, 90, .13, .065, PL, .075, .014, .016, 2, 3, 3, corre=False)
marcha('and_e', 1.7, 1.06, .56, -90, .13, .065, PL, .075, .014, .016, 2, 3, 3, corre=False)
marcha('cor_f', 4.3, 2.78, .295, 0, .062, .10, PC, .100, .030, .018, 8, 4.5, 14, arma=(1.9, 1.2), aberto=5)
marcha('cor_t', 3.6, 2.15, .35, 180, .08, .09, PT, .125, .022, .018, 5, 4, 5, arma=(1.6, 1.1), aberto=8)
marcha('cor_d', 3.2, 1.72, .42, 90, .12, .10, PL, .11, .024, .014, 3, 4, 8, arma=(1.6, 1.1), aberto=6)
marcha('cor_e', 3.2, 1.72, .42, -90, .12, .10, PL, .11, .024, .014, 3, 4, 8, arma=(1.6, 1.1), aberto=6)
marcha('aga_f', 1.9, 1.16, .60, 0, .11, .05, PA, .285, .012, .022, 6, 3, 17, arma=(.8, 1), aberto=14, corre=False, quad=-4)
marcha('aga_t', 1.5, .96, .60, 180, .12, .05, PT, .285, .012, .022, 4, 3, 13, arma=(.8, 1), aberto=14, corre=False, quad=-4)
marcha('aga_d', 1.5, .92, .56, 90, .15, .05, PL, .29, .012, .018, 2, 3, 13, arma=(.8, 1), aberto=12, corre=False, quad=-4)
marcha('aga_e', 1.5, .92, .56, -90, .15, .05, PL, .29, .012, .018, 2, 3, 13, arma=(.8, 1), aberto=12, corre=False, quad=-4)


def disparada():
    """corrida inclinada: a arma atravessada no peito balança com os ombros"""
    marcha('disp', 6.0, 3.72, .232, 0, .045, .15, [(0, 2), (.03, 0), (.11, 0), (.17, -28), (.235, -62), (.38, -98), (.56, -74), (.77, -14), (.92, 6)], .115, .036, .014, 11, 5, 23, arma=(1, .6), aberto=3, quad=-3, chega=.78)
    for i, q in enumerate(CLIPES['disp']['L']):
        w = 2 * pi * i / 32; q.arma = (V(.045 + .030 * sin(w - .2), -.075 + .014 * cos(2 * w - .6), .075 + .012 * cos(2 * w)), E(-22 + 3 * cos(2 * w - 1), 40 + 8 * sin(w - .25), 10 + 7 * sin(w - .1)))
disparada()


# ═════════ Parado ═════════
BASE = [V(.145, 0, .13), V(-.125, 0, -.15)]; GP = [E(0, -34), E(0, 9)]  # base de tiro: pé esquerdo à frente
def plantado(pos, R, pit=(0, 0), alt=(0, 0)): return [tornozelo(V(p[0], CHAO_BOLA, p[2]) + gira(V(0, 1, 0), rumo(r)) @ (BOLA * V(1, 0, 1)), r @ E(pit[i]), alt[i]) for i, (p, r) in enumerate(zip(pos, R))], [r @ E(pit[i]) for i, r in enumerate(R)]
def parado(c, t):
    r = sin(2 * pi * t / 3.34); r2 = sin(2 * pi * t / 3.34 - .7); W, R = plantado(BASE, GP); p = c['pel']
    q = Pose().tronco(V(p[0], -.042 + p[1] + .0025 * r, p[2]), E(c['rq'][0], c['rq'][1], -p[0] * 110), E(-1.5 - .4 * r, 2, p[0] * 70), E(-2.5 + 1.1 * r, GIRO + c['peito'][1] * .25, p[0] * 50), E(c['olho'][0] + .5 * r2, c['olho'][1], c['olho'][2])).pernas(W, R, (22, 10)); q.ap = [1, 1]
    q.arma = (V(0, .0035 * r2, 0) + c['arma'][:3] * .001, E(*(c['arma'][3:] + V(.5 * r2, .25 * r, 0)))); return q
quadros('parado', 10.02, dict(
    pel=[(0, (.012, 0, 0)), (1.9, (.014, 0, .004)), (3.1, (-.016, -.006, 0)), (5.6, (-.018, -.004, -.004)), (6.9, (.010, -.002, .003)), (8.4, (.016, 0, 0)), (10.02, (.012, 0, 0))],
    rq=[(0, (0, 0)), (3.1, (0, 3)), (5.6, (0, 3)), (7, (0, -1)), (10.02, (0, 0))], peito=[(0, (0, 0)), (2.2, (0, 4)), (3.3, (0, 30)), (4.8, (0, 26)), (5.6, (0, -24)), (7.2, (0, -22)), (8.4, (0, 0)), (10.02, (0, 0))],
    # o olhar chega primeiro e o tronco vem atrás: varre a esquerda, para, varre a direita, confere a arma
    olho=[(0, (-2, 0, 0)), (1.7, (-2, 3, 0)), (2.25, (1, 34, 2)), (2.9, (1, 38, 2)), (3.3, (-1, 30, 1)), (4.3, (0, 33, 2)), (4.95, (-3, -20, -1)), (5.5, (1, -42, -2)), (6.6, (1, -38, -2)), (7.4, (-4, -6, 0)), (7.9, (-22, 6, 3)), (8.7, (-21, 4, 3)), (9.3, (-2, 0, 0)), (10.02, (-2, 0, 0))],
    arma=[(0, (0, 0, 0, 0, 0, 0)), (2.5, (-4, 2, 0, 1, 4, 1)), (4.2, (-4, 2, 0, 1, 5, 1)), (5.7, (6, 0, 2, 0, -5, -2)), (7.1, (4, 0, 2, 0, -4, -2)), (7.9, (-2, 12, 14, 6, 3, 12)), (8.7, (-2, 11, 14, 6, 3, 11)), (9.5, (0, 0, 0, 0, 0, 0)), (10.02, (0, 0, 0, 0, 0, 0))]), parado, laco_t=True)


def mirando(ph):
    r = sin(2 * pi * ph); s = sin(4 * pi * ph + 1); W, R = plantado(BASE, GP)
    q = Pose().tronco(V(.006 * s, -.068 + .002 * r, -.022), E(-2, 1, 0), E(-4, 1, 0), E(-5 + .7 * r, GIRO - 2, 0), E(-1.5, -2, -5)).pernas(W, R, (22, 10)); q.ap = [1, 1]; q.arma = (V(0, .0015 * s, 0), E(.25 * r, .2 * s, 0)); return q
clipe('mira', 120, mirando, laco=True)


def agachado(ph):
    """joelho direito perto do chão, esquerdo à frente, tronco por cima do pé da frente"""
    r = sin(2 * pi * ph); W, R = plantado([V(.135, 0, .30), V(-.125, 0, -.27)], [E(0, -14), E(0, 7)], (-52, 0))
    q = Pose().tronco(V(.004 * r, -.405 + .002 * r, .01), E(-6, 2, 0), E(-7, 1, 0), E(-8 + .9 * r, GIRO - 2, 0), E(-1, 0, -3)).pernas(W, R, (20, 6)); q.ap = [1, 1]; q.arma = (V(0, .002 * r, 0), E(.3 * r, 0, 0)); return q
clipe('agachado', 100, agachado, laco=True)


def no_ar(c, t):
    R = [E(*c['rR']), E(*c['rL'])]; q = Pose().tronco(c['pel'], E(*c['q']), E(*c['l']), E(*(c['p'] + V(0, GIRO, 0))), E(*c['olho'])).pernas([c['R'], c['L']], R); q.arma = (c['arma'][:3], E(*c['arma'][3:])); return q
# 0: saindo do chão; .5: no alto, pernas recolhidas; 1: descendo, pés procurando o chão
quadros('ar', 1., dict(pel=[(0, (0, .02, 0)), (.5, (0, -.03, 0)), (1, (0, -.015, .02))], q=[(0, (-4, 0, 0)), (.5, (4, 0, 0)), (1, (2, 0, 0))], l=[(0, (-3, 0, 0)), (.5, (-9, 0, 0)), (1, (-5, 0, 0))], p=[(0, (-2, 0, 0)), (.5, (-8, 0, 0)), (1, (-6, 0, 0))], olho=[(0, (2, 0, 0)), (.5, (-6, 0, 0)), (1, (-13, 0, 0))],
    R=[(0, (.11, .15, .24)), (.5, (.12, .36, .14)), (1, (.13, .13, .07))], L=[(0, (-.11, .20, -.14)), (.5, (-.12, .42, -.17)), (1, (-.13, .11, -.13))], rR=[(0, (-58, -6, 0)), (.5, (-34, -8, 0)), (1, (-14, -10, 0))], rL=[(0, (-28, 5, 0)), (.5, (-12, 6, 0)), (1, (-6, 6, 0))],
    arma=[(0, (0, -.02, 0, -4, 0, 0)), (.5, (0, .03, .01, 6, 0, 3)), (1, (0, .035, 0, 4, 0, 2))]), no_ar)


# ═════════ Camada de cima: recargas e arremesso ═════════
# Tronco e cabeça aqui são acréscimos sobre o que as pernas estiverem fazendo. mE: pesos da mão esquerda em [guarda-mão, pente, cinto, ferrolho],
# desvio em metros no espaço da arma e, por último, onde está o pente: 0 na arma, 1 na mão, 2 sumido.
def cima(c, t):
    q = Pose(); q.q = [I3] * 17; q.q[15] = E(*(c['tr'] * .4)); q.q[1] = E(*(c['tr'] * .6)); q.q[16] = E(*(c['ca'] * .45)); q.q[2] = E(*(c['ca'] * .55)); q.pe = [REP[13], REP[14]]; q.arma = (c['arma'][:3], E(*c['arma'][3:])); q.mE = np.concatenate([c['mE'] / max(1e-6, c['mE'].sum()), c['des'], np.round(c['pm'])]); return q
Z3 = (0, 0, 0); Z6 = (0,) * 6; G_, P_, C_, B_ = (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1)
def passo_pm(*k): return [x for t, v in k for x in ((t - .001, None), (t, v))]
def degraus(K):
    o = [(0, (K[0][1],))]
    for (t, v), a in zip(K[1:], K): o += [(t - .004, (a[1],)), (t, (v,))]
    return o + [(1., (K[-1][1],))] if o[-1][0] < 1 else o
quadros('rec_pente', 1., dict(
    arma=[(0, Z6), (.06, (0, -.008, .004, -3, 0, 0)), (.15, (-.02, .035, .035, 15, 9, 20)), (.235, (-.02, .030, .035, 13, 10, 23)), (.27, (-.02, .046, .033, 19, 9, 20)), (.42, (-.022, .032, .037, 12, 11, 24)), (.60, (-.022, .034, .035, 15, 10, 22)), (.655, (-.02, .030, .034, 13, 10, 21)), (.685, (-.02, .058, .032, 20, 8, 17)), (.75, (-.005, .012, .03, 5, -2, -10)), (.81, (-.005, .012, .055, 7, -3, -12)), (.845, (0, .006, .012, 1, -1, -6)), (.93, (0, -.006, .002, -2, 0, 1)), (1, Z6)],
    tr=[(0, Z3), (.15, (-4, 3, 0)), (.42, (-7, 7, 2)), (.62, (-4, 3, 0)), (.69, (-2, 1, 0)), (.81, (-3, 5, 0)), (1, Z3)], ca=[(0, Z3), (.12, (-16, 10, 4)), (.3, (-20, 14, 5)), (.42, (-26, 22, 6)), (.6, (-18, 10, 4)), (.72, (-9, 4, 2)), (.84, (-5, 2, 0)), (.94, Z3), (1, Z3)],
    mE=[(0, G_), (.05, G_), (.155, P_), (.27, P_), (.41, C_), (.47, C_), (.615, P_), (.69, P_), (.77, B_), (.83, B_), (.91, G_), (1, G_)], des=[(0, Z3), (.07, (-.03, -.03, .01)), (.155, Z3), (.22, Z3), (.27, (0, -.05, .01)), (.34, (-.05, -.05, .05)), (.47, Z3), (.55, (-.05, -.07, .04)), (.615, (0, -.05, .01)), (.67, Z3), (.72, (-.03, .01, .03)), (.77, Z3), (.825, (0, 0, .07)), (.86, (-.03, .01, .03)), (.91, Z3), (1, Z3)],
    pm=degraus([(0, 0), (.235, 1), (.43, 2), (.475, 1), (.665, 0)])), cima)
quadros('rec_prato', 1., dict(
    arma=[(0, Z6), (.12, (-.03, -.05, .05, -9, 6, 10)), (.25, (-.03, -.045, .05, -7, 6, 12)), (.29, (-.03, -.06, .05, -12, 6, 10)), (.45, (-.03, -.05, .055, -9, 8, 14)), (.63, (-.03, -.045, .05, -8, 6, 10)), (.68, (-.03, -.075, .05, -13, 5, 8)), (.77, (-.01, -.01, .04, 2, -2, -8)), (.83, (-.01, -.01, .07, 4, -3, -10)), (.87, (0, 0, .015, 0, 0, -4)), (1, Z6)],
    tr=[(0, Z3), (.15, (-6, 4, 0)), (.44, (-9, 9, 3)), (.66, (-7, 3, 0)), (.83, (-3, 5, 0)), (1, Z3)], ca=[(0, Z3), (.14, (-18, 4, 3)), (.42, (-27, 22, 6)), (.62, (-20, 5, 3)), (.8, (-7, 3, 1)), (.94, Z3), (1, Z3)],
    mE=[(0, G_), (.05, G_), (.17, P_), (.30, P_), (.44, C_), (.50, C_), (.64, P_), (.71, P_), (.79, B_), (.85, B_), (.93, G_), (1, G_)], des=[(0, Z3), (.09, (-.05, .05, .02)), (.17, (0, .02, 0)), (.24, (0, .01, 0)), (.30, (-.02, .09, .02)), (.37, (-.10, .03, .06)), (.50, Z3), (.57, (-.10, .05, .06)), (.63, (0, .09, .02)), (.69, (0, .01, 0)), (.74, (-.04, .04, .03)), (.79, Z3), (.845, (0, 0, .07)), (.89, (-.03, .01, .03)), (.93, Z3), (1, Z3)],
    pm=degraus([(0, 0), (.26, 1), (.46, 2), (.505, 1), (.68, 0)])), cima)
def rec_cartucho():
    """arma deitada no colo, quatro cartuchos do cinto à janela e a ação no fim"""
    A = [(0, Z6), (.10, (-.03, .02, .04, 17, 12, -32))]; M = [(0, G_), (.04, G_), (.12, C_)]; D = [(0, Z3), (.12, Z3)]; C = [(0, Z3), (.10, (-20, 14, 5))]; T = [(0, Z3), (.1, (-6, 6, 2))]
    for i in range(4):
        t = .12 + i * .17; A += [(t + .09, (-.03, .018 + .002 * i, .04, 16, 12, -33)), (t + .125, (-.03, .032, .037, 19, 11, -30))]; M += [(t + .015, C_), (t + .09, P_), (t + .125, P_), (t + .165, C_)]; D += [(t + .015, Z3), (t + .05, (-.05, -.05, .03)), (t + .09, (0, -.03, .035)), (t + .125, (0, .004, -.02)), (t + .145, (-.02, -.03, .02)), (t + .165, Z3)]; C += [(t + .03, (-26, 20, 6)), (t + .1, (-19, 9, 4))]
    A += [(.86, (-.01, .012, .03, 7, 3, -8)), (.90, (0, .01, .05, 8, 2, -6)), (.94, (0, .004, .0, -2, 0, 1)), (1, Z6)]; M += [(.83, G_), (1, G_)]; D += [(.83, Z3), (.865, Z3), (.90, (0, 0, .085)), (.935, Z3), (1, Z3)]; C += [(.86, (-8, 3, 1)), (.95, Z3), (1, Z3)]; T += [(.78, (-7, 6, 2)), (.92, (-1, 0, 0)), (1, Z3)]
    quadros('rec_cartucho', 1., dict(arma=A, tr=T, ca=C, mE=M, des=D, pm=degraus([(0, 2)] + [x for i in range(4) for x in ((.135 + i * .17, 1), (.245 + i * .17, 2))])), cima)
rec_cartucho()
quadros('rec_bascula', 1., dict(
    arma=[(0, Z6), (.07, (0, -.006, 0, -3, 0, 0)), (.16, (-.02, .01, .0, 17, 14, 16)), (.21, (-.02, .018, .0, 22, 14, 17)), (.38, (-.025, .0, .01, 13, 17, 22)), (.55, (-.02, .004, .0, 16, 14, 18)), (.64, (-.015, .01, .01, 13, 9, 10)), (.70, (0, -.02, .02, -9, 0, -3)), (.76, (0, .008, .01, 3, 0, 1)), (.85, (0, -.002, 0, -1, 0, 0)), (1, Z6)],
    tr=[(0, Z3), (.16, (-5, 4, 1)), (.38, (-8, 8, 3)), (.6, (-5, 3, 0)), (.70, (2, -2, 0)), (1, Z3)], ca=[(0, Z3), (.14, (-16, 7, 4)), (.36, (-26, 20, 6)), (.55, (-20, 7, 4)), (.72, (-4, 1, 0)), (.85, Z3), (1, Z3)],
    mE=[(0, G_), (.20, G_), (.34, C_), (.41, C_), (.53, P_), (.58, P_), (.665, G_), (1, G_)], des=[(0, Z3), (.15, (0, -.05, .02)), (.21, (0, -.07, .03)), (.28, (-.08, -.06, .08)), (.41, Z3), (.48, (-.03, .05, .09)), (.545, (0, .02, .03)), (.58, (-.02, .05, .06)), (.63, (0, -.08, .03)), (.70, (0, .005, 0)), (.76, Z3), (1, Z3)], pm=degraus([(0, 2), (.40, 1), (.56, 2)])), cima)
def arremesso(c, t):
    q = Pose().tronco(V(0, 0, 0), I3, E(*(c['tr'] * .4)), E(*(c['tr'] * .6)), None, E(*(c['ca'] * .45)), E(*(c['ca'] * .55))); q.bracos([V(.2, 1.1, -.3), c['mao']], [V(.5, -1, .2), c['polo']]); q.q[3] = q.q[4] = I3; q.arma = (c['arma'][:3], E(*c['arma'][3:])); q.mE = np.array([1 - c['solto'][0], 0, 0, 0, 0, 0, 0, 0]); return q
quadros('arremesso', 1., dict(tr=[(0, Z3), (.18, (4, 16, 3)), (.38, (9, 30, 8)), (.52, (-4, 2, -2)), (.62, (-15, -24, -7)), (.78, (-9, -14, -3)), (1, Z3)], ca=[(0, Z3), (.3, (-2, -20, -5)), (.5, (2, -4, 0)), (.64, (6, 14, 4)), (1, Z3)],
    mao=[(0, (-.16, 1.18, -.42)), (.14, (-.26, .96, -.16)), (.30, (-.44, 1.20, .22)), (.42, (-.44, 1.60, .24)), (.52, (-.34, 1.83, -.06)), (.60, (-.18, 1.58, -.46)), (.70, (.02, 1.10, -.46)), (.84, (-.08, 1.06, -.40)), (1, (-.16, 1.18, -.42))], polo=[(0, (-.6, -1, .2)), (.3, (-1, -.5, .2)), (.45, (-1, -.1, .1)), (.6, (-1, -.3, 0)), (.8, (-.7, -1, 0)), (1, (-.6, -1, .2))],
    solto=[(0, (0,)), (.10, (1,)), (.86, (1,)), (1, (0,))], arma=[(0, Z6), (.3, (.02, -.05, .05, -18, -14, -10)), (.55, (.03, -.06, .07, -26, -20, -14)), (.8, (.01, -.03, .03, -12, -8, -6)), (1, Z6)]), arremesso)


# ═════════ Mortes ═════════
# Provas de contato: (osso, ponto no repouso, raio). O quadril sobe o que for preciso para nada atravessar o chão.
PROVA = [(0, (0, .93, .10), .035), (0, (.11, .92, .03), .07), (0, (-.11, .92, .03), .07), (0, (0, .93, -.07), .05), (1, (.09, 1.07, .25), .035), (1, (-.09, 1.07, .25), .035), (1, (.08, 1.39, .24), .04), (1, (-.08, 1.39, .24), .04), (1, (.1, 1.28, -.09), .08), (1, (-.1, 1.28, -.09), .08), (1, (0, 1.12, -.08), .07), (1, (.2, 1.37, -.02), .08), (1, (-.2, 1.37, -.02), .08),
         (2, (0, 1.66, -.02), .12), (2, (0, 1.60, -.10), .075), (4, tuple(REP[4]), .05), (7, tuple(REP[7]), .05), (5, tuple(REP[5]), .045), (8, tuple(REP[8]), .045), (10, tuple(REP[10]), .065), (12, tuple(REP[12]), .065), (13, tuple(REP[13] + V(0, -.066, -.18)), .014), (14, tuple(REP[14] + V(0, -.066, -.18)), .014), (13, tuple(REP[13] + CALCANHAR), .005), (14, tuple(REP[14] + CALCANHAR), .005)]
def assenta(L, t0):
    """sobe o corpo onde ele entraria no chão e, no fim, pousa o que sobrou no ar"""
    y = []
    for q in L: D, P = q.mundo(); y.append(min((P[b] + D[b] @ (V(*p) - REP[b]))[1] - r for b, p, r in PROVA))
    y = np.array(y); fix = np.maximum(0, -y); fim = y[-1]; k = np.array([sm(t0, t0 + .22, i / FPS) for i in range(len(L))]); fix = np.maximum(fix, 0) * (1 - k) + (-y) * k * (np.array([sm(t0, t0 + .22, i / FPS) for i in range(len(L))]) > 0); g = np.array([.06, .24, .40, .24, .06]); f2 = np.convolve(np.pad(fix, 2, 'edge'), g, 'valid'); fix = np.maximum(f2, np.maximum(0, -y))
    for q, f in zip(L, fix): q.pel = q.pel + V(0, f, 0)
    return fix.max()
def morte(c, t):
    R = [E(*c['rR']), E(*c['rL'])]; q = Pose().tronco(c['pel'], E(*c['q']), E(*c['l']), E(*(c['p'] + V(0, GIRO * max(0, 1 - t / .5), 0))), None, E(*(c['ca'] * .45)), E(*(c['ca'] * .55)))
    q.pernas([c['R'], c['L']], R, (c['jR'], c['jL'])); D, P = q.mundo(); H = []; PO = []
    for m, po, o in (('mR', 'eR', 3), ('mL', 'eL', 6)):
        e = c[m][3]; a = P[1] + D[1] @ (c[m][:3] - REP[1]); H.append(a * (1 - e) + c[m][:3] * e); PO.append(D[1] @ c[po] * (1 - e) + c[po] * e)
    return q.bracos(H, PO, [E(*c['hR']), E(*c['hL'])])
MAO0 = dict(mR=(.08, 1.20, -.26, 0), mL=(-.02, 1.27, -.50, 0)); JF = (.25, .1, -1)
def mata(nome, dur, pouso, **K):
    """canais que faltam ficam como no instante zero: em pé, com a arma na mão. pouso: segundo em que o corpo bate no chão"""
    D0 = dict(pel=(0, -.05, 0), q=Z3, l=(-2, 0, 0), p=(-3, 0, 0), ca=(0, 20, 0), R=(.145, .073, .115), L=(-.125, .073, -.165), rR=(0, -34, 0), rL=(0, 9, 0), jR=JF, jL=(-.2, .1, -1), mR=MAO0['mR'], mL=MAO0['mL'], eR=(.5, -1, .3), eL=(-.5, -1, .2), hR=(0, 0, 0), hL=(0, 0, 0))
    C = {k: [(0, v)] + [x for x in K.get(k, [])] for k, v in D0.items()}; C = {k: [(t, tuple(v)) for t, v in L] + ([(dur, tuple(L[-1][1]))] if L[-1][0] < dur else []) for k, L in C.items()}
    L = quadros(nome, dur, C, morte, pouso=pouso, morte=True); print(nome, 'corrigido', round(assenta(L, pouso), 3), 'm'); return L


mata('morre_tras', 1.9, .93,
    pel=[(.07, (0, -.045, .03)), (.20, (.01, -.075, .11)), (.36, (.02, -.12, .24)), (.54, (.01, -.33, .40)), (.74, (0, -.72, .55)), (.88, (0, -.81, .60)), (1.05, (0, -.80, .61)), (1.3, (0, -.82, .62))],
    q=[(.07, (3, 0, 0)), (.20, (6, -4, 0)), (.36, (9, -6, 2)), (.54, (22, -6, 3)), (.74, (52, -5, 3)), (.92, (76, -4, 3)), (1.06, (74, -4, 2)), (1.35, (78, -5, 2))],
    l=[(.07, (9, 0, 0)), (.22, (3, 0, 0)), (.45, (-4, 0, 0)), (.74, (-12, 0, 0)), (.93, (2, 0, 0)), (1.3, (-2, 0, 0))], p=[(.07, (15, 6, 0)), (.20, (5, 8, 2)), (.45, (-6, 6, 3)), (.74, (-16, 4, 2)), (.92, (4, 2, 0)), (1.04, (-3, 2, 0)), (1.3, (-5, 2, 1))],
    ca=[(.05, (-20, 20, 0)), (.14, (10, 14, -4)), (.34, (-10, 6, -2)), (.70, (-34, 2, 0)), (.90, (-20, 2, 2)), (1.0, (14, 8, 4)), (1.12, (2, 14, 6)), (1.45, (6, 26, 9))],
    R=[(.14, (.15, .08, .12)), (.24, (.17, .16, .30)), (.36, (.19, .073, .47)), (.60, (.19, .073, .47)), (.84, (.20, .10, .24)), (1.0, (.22, .15, .0)), (1.3, (.22, .075, -.19))], rR=[(.14, (-20, -34, 0)), (.26, (-34, -36, 0)), (.37, (0, -36, 0)), (.60, (8, -36, 0)), (.84, (34, -34, 0)), (1.3, (68, -42, 0))],
    L=[(.34, (-.125, .073, -.165)), (.52, (-.13, .075, -.15)), (.72, (-.15, .16, -.06)), (.92, (-.18, .30, .06)), (1.12, (-.20, .15, .14)), (1.38, (-.21, .075, .15))], rL=[(.34, (6, 9, 0)), (.60, (28, 9, 0)), (.92, (26, 10, 0)), (1.38, (2, 12, 0))],
    jR=[(.5, (.25, .2, -1)), (.9, (.25, 1, -.4)), (1.35, (.7, 1, 0))], jL=[(.5, (-.15, .2, -1)), (.9, (-.25, 1, -.5)), (1.5, (-.75, 1, -.3))],
    mR=[(.10, (.18, 1.22, -.30, 0)), (.28, (.46, 1.34, -.22, 0)), (.50, (.56, 1.44, -.12, 0)), (.74, (.50, 1.62, -.20, 0)), (.96, (.60, 1.36, .10, 0)), (1.25, (.66, .05, 1.18, 1))], eR=[(.3, (.3, -1, .5)), (.9, (.4, -.6, .8)), (1.25, (.4, -.1, -1))],
    mL=[(.10, (-.12, 1.24, -.44, 0)), (.28, (-.40, 1.42, -.34, 0)), (.50, (-.54, 1.50, -.18, 0)), (.74, (-.46, 1.68, -.24, 0)), (.96, (-.58, 1.30, .12, 0)), (1.3, (-.58, .05, .84, 1))], eL=[(.3, (-.3, -1, .5)), (.9, (-.4, -.6, .8)), (1.3, (-.5, -.1, -1))], hR=[(.3, (24, 0, 0)), (1.2, (-12, 0, 0))], hL=[(.3, (24, 0, 0)), (1.3, (-14, 0, 0))])

mata('morre_frente', 1.9, .98,
    pel=[(.07, (0, -.045, -.05)), (.22, (-.01, -.07, -.17)), (.40, (-.02, -.15, -.32)), (.60, (-.02, -.40, -.46)), (.76, (-.01, -.53, -.55)), (.96, (0, -.80, -.70)), (1.3, (0, -.84, -.73))],
    q=[(.07, (-4, 0, 0)), (.22, (-6, 4, 0)), (.42, (-10, 6, -2)), (.62, (-22, 5, -2)), (.78, (-40, 4, -2)), (.98, (-82, 2, -3)), (1.1, (-80, 2, -3)), (1.35, (-88, 2, -4))],
    l=[(.07, (12, 0, 0)), (.24, (2, 0, 0)), (.60, (-8, 0, 0)), (.82, (-10, 0, 0)), (.98, (8, 0, 0)), (1.3, (1, 0, 0))], p=[(.07, (18, -4, 0)), (.22, (2, -6, 0)), (.60, (-14, -2, 0)), (.82, (-12, 0, 0)), (.98, (12, 0, 0)), (1.1, (2, 0, 0)), (1.35, (-1, 0, 0))],
    ca=[(.05, (24, 20, 0)), (.16, (-14, 12, 2)), (.40, (10, 4, 0)), (.78, (24, -6, 0)), (.96, (26, -20, 0)), (1.08, (4, -44, 0)), (1.4, (2, -62, -4))],
    L=[(.10, (-.125, .09, -.165)), (.22, (-.13, .17, -.42)), (.34, (-.14, .073, -.62)), (.60, (-.14, .075, -.60)), (.80, (-.15, .12, -.42)), (.98, (-.16, .18, -.06)), (1.3, (-.15, .085, .12))], rL=[(.12, (-16, 9, 0)), (.26, (8, 8, 0)), (.36, (0, 8, 0)), (.60, (-14, 8, 0)), (.82, (-58, 8, 0)), (1.3, (-82, 24, 0))],
    R=[(.30, (.145, .075, .115)), (.50, (.15, .13, .08)), (.70, (.16, .12, .02)), (.96, (.18, .24, .10)), (1.1, (.19, .16, .16)), (1.35, (.19, .085, .10))], rR=[(.30, (-22, -30, 0)), (.60, (-46, -20, 0)), (.96, (-78, -16, 0)), (1.35, (-84, -34, 0))], jR=[(.5, (.2, -.1, -1)), (.95, (.3, -1, -.5)), (1.3, (.7, -1, -.2))], jL=[(.5, (-.2, -.1, -1)), (.95, (-.2, -1, -.5)), (1.3, (-.35, -1, -.2))],
    mR=[(.08, (.26, 1.16, .02, 0)), (.24, (.40, 1.22, .06, 0)), (.50, (.34, 1.30, -.40, 0)), (.76, (.30, 1.50, -.46, 0)), (.94, (.34, .05, -1.22, 1)), (1.1, (.40, .05, -1.26, 1)), (1.35, (.46, .05, -1.28, 1))], eR=[(.4, (.6, -.8, .4)), (.94, (1, .5, .2)), (1.35, (1, .3, .2))],
    mL=[(.08, (-.24, 1.16, .04, 0)), (.24, (-.42, 1.18, .08, 0)), (.50, (-.34, 1.28, -.42, 0)), (.76, (-.26, 1.46, -.48, 0)), (.96, (-.30, .05, -1.16, 1)), (1.35, (-.32, .05, -.72, 1))], eL=[(.4, (-.6, -.8, .4)), (.96, (-1, .5, .2)), (1.35, (-1, .2, .3))], hR=[(.94, (30, 0, 0)), (1.3, (0, 0, 0))], hL=[(.96, (30, 0, 0)), (1.3, (0, 0, 0))])

mata('morre_esq', 2.0, .98,
    pel=[(.07, (-.04, -.05, 0)), (.22, (-.13, -.09, .01)), (.40, (-.27, -.17, .03)), (.60, (-.42, -.42, .05)), (.80, (-.54, -.72, .06)), (.94, (-.58, -.79, .06)), (1.3, (-.60, -.81, .07))],
    q=[(.07, (0, 0, 3)), (.22, (-1, 5, 7)), (.42, (-2, 10, 13)), (.62, (-2, 14, 30)), (.82, (0, 16, 58)), (1.0, (3, 15, 82)), (1.12, (4, 14, 78)), (1.45, (9, 12, 84))],
    l=[(.07, (0, 0, 11)), (.24, (-3, 2, 3)), (.60, (-6, 4, -4)), (.84, (-4, 4, -6)), (1.0, (-3, 2, 6)), (1.35, (-4, 2, 1))], p=[(.07, (-2, 4, 15)), (.22, (-5, 8, 4)), (.60, (-10, 12, -5)), (.84, (-8, 10, -9)), (1.02, (-5, 4, 8)), (1.4, (-8, 2, 1))],
    ca=[(.05, (0, 20, -22)), (.16, (-4, 16, 12)), (.45, (-8, 10, -6)), (.84, (-10, 6, -26)), (1.02, (-6, 4, 16)), (1.16, (-4, 2, 4)), (1.5, (-10, -6, 9))],
    L=[(.08, (-.125, .10, -.165)), (.20, (-.30, .15, -.12)), (.32, (-.47, .073, -.08)), (.58, (-.47, .073, -.08)), (.82, (-.34, .07, -.14)), (1.05, (-.02, .07, -.20)), (1.4, (.04, .065, -.22))], rL=[(.10, (-12, 9, 0)), (.32, (0, 20, 0)), (.58, (-4, 22, 14)), (.9, (-20, 26, 56)), (1.35, (-28, 20, 82))],
    R=[(.30, (.145, .073, .115)), (.50, (.08, .09, .12)), (.74, (.02, .24, .12)), (.96, (.10, .36, .10)), (1.2, (.16, .20, .06)), (1.5, (.17, .16, .05))], rR=[(.30, (-10, -30, 0)), (.60, (-30, -14, 14)), (.96, (-34, 0, 50)), (1.5, (-26, 6, 74))], jL=[(.5, (-.5, .1, -1)), (.95, (-.2, .1, -1)), (1.3, (.1, .1, -1))], jR=[(.5, (.1, .1, -1)), (.95, (0, .2, -1)), (1.4, (0, -.05, -1))],
    mR=[(.10, (.26, 1.20, -.26, 0)), (.28, (.40, 1.32, -.20, 0)), (.55, (.38, 1.36, -.26, 0)), (.90, (.18, 1.28, -.40, 0)), (1.15, (-.02, 1.12, -.34, 0)), (1.5, (-.06, 1.06, -.33, 0))], eR=[(.4, (.8, -.8, .3)), (1.0, (.8, -.6, 0)), (1.4, (.9, -.5, -.2))],
    mL=[(.10, (-.06, 1.18, -.44, 0)), (.28, (-.28, 1.06, -.38, 0)), (.55, (-.50, 1.06, -.26, 0)), (.84, (-1.08, .05, -.20, 1)), (1.0, (-1.16, .05, -.30, 1)), (1.4, (-1.20, .05, -.36, 1))], eL=[(.4, (-.5, -1, .3)), (.84, (-.2, .2, .8)), (1.3, (-.2, .1, .8))], hL=[(.84, (26, 0, 0)), (1.2, (4, 0, 0))])
def espelha(a, b):
    S = np.diag([-1., 1, 1]); TR = {3: 6, 4: 7, 5: 8, 6: 3, 7: 4, 8: 5, 9: 11, 10: 12, 11: 9, 12: 10, 13: 14, 14: 13}; L = []
    for q in CLIPES[a]['L']: n = Pose(); n.q = [S @ q.q[TR.get(i, i)] @ S for i in range(17)]; n.pel = S @ q.pel; n.pe = [S @ q.pe[1], S @ q.pe[0]]; L.append(n)
    CLIPES[b] = {**CLIPES[a], 'L': L}
espelha('morre_esq', 'morre_dir')

mata('morre_joelhos', 2.3, 1.62,
    pel=[(.10, (0, -.08, .03)), (.26, (0, -.19, .04)), (.44, (0, -.40, .05)), (.52, (0, -.455, .05)), (.66, (0, -.43, .05)), (.95, (.015, -.44, .055)), (1.2, (.03, -.46, .01)), (1.42, (.05, -.60, -.16)), (1.62, (.06, -.80, -.34)), (2.0, (.06, -.82, -.36))],
    q=[(.10, (-7, 0, 0)), (.44, (-3, 0, 0)), (.55, (-8, 0, 0)), (.95, (-3, 0, -2)), (1.2, (-14, 0, -4)), (1.42, (-44, 2, -7)), (1.62, (-80, 4, -12)), (1.74, (-77, 4, -12)), (2.0, (-82, 4, -15))],
    l=[(.10, (-13, 0, 0)), (.30, (-8, 0, 0)), (.50, (-4, 0, 0)), (.62, (-11, 0, 0)), (.95, (-6, 2, -2)), (1.3, (-12, 2, -2)), (1.60, (4, 0, 0)), (1.9, (-1, 0, 0))], p=[(.10, (-17, 4, 0)), (.30, (-10, 2, 0)), (.50, (-5, 0, 0)), (.64, (-16, 0, 0)), (.95, (-8, 2, -3)), (1.3, (-18, 4, -4)), (1.62, (8, 2, 0)), (1.76, (0, 2, 0)), (2.0, (-3, 2, 0))],
    ca=[(.08, (-22, 18, 0)), (.3, (-8, 8, 0)), (.50, (8, 3, 0)), (.62, (-34, 2, 0)), (.95, (-24, 4, 4)), (1.25, (-32, 6, 6)), (1.58, (18, 20, 4)), (1.72, (2, 40, 2)), (2.05, (-2, 56, 4))],
    R=[(.22, (.145, .075, .115)), (.38, (.145, .13, .30)), (.50, (.145, .10, .47)), (1.3, (.145, .10, .47)), (1.62, (.17, .12, .42)), (2.0, (.19, .09, .40))], rR=[(.2, (-12, -28, 0)), (.38, (-48, -14, 0)), (.50, (-64, -8, 0)), (1.3, (-66, -8, 0)), (1.7, (-80, -12, 0))], L=[(.16, (-.125, .073, -.165)), (.34, (-.13, .12, .16)), (.50, (-.135, .10, .44)), (1.3, (-.135, .10, .44)), (1.62, (-.14, .13, .40)), (2.0, (-.15, .09, .44))], rL=[(.16, (-16, 8, 0)), (.34, (-50, 6, 0)), (.50, (-64, 6, 0)), (1.3, (-66, 6, 0)), (1.7, (-80, 12, 0))],
    jR=[(.5, (.25, -.35, -1)), (1.3, (.25, -.35, -1)), (1.62, (.5, -1, -.5))], jL=[(.5, (-.25, -.35, -1)), (1.3, (-.25, -.35, -1)), (1.62, (-.5, -1, -.5))],
    mR=[(.12, (.06, 1.14, -.24, 0)), (.30, (.05, 1.16, -.19, 0)), (.60, (.08, 1.10, -.20, 0)), (.95, (.20, .96, -.18, 0)), (1.25, (.28, .94, -.20, 0)), (1.56, (.40, .05, -.86, 1)), (1.9, (.44, .05, -.90, 1))], eR=[(.5, (.9, -.7, .1)), (1.2, (.7, -1, .5)), (1.6, (1, .4, .2))], mL=[(.12, (-.05, 1.16, -.28, 0)), (.30, (-.03, 1.12, -.19, 0)), (.60, (-.06, 1.06, -.20, 0)), (.95, (-.24, .96, -.14, 0)), (1.3, (-.30, .96, -.08, 0)), (1.62, (-.36, .05, -.34, 1)), (2.0, (-.38, .05, -.16, 1))], eL=[(.5, (-.9, -.7, .1)), (1.2, (-.7, -1, .5)), (1.6, (-1, .3, .2))], hR=[(.3, (-30, 0, 0)), (.95, (-20, 0, 0)), (1.56, (20, 0, 0)), (1.9, (0, 0, 0))], hL=[(.3, (-30, 0, 0)), (.95, (-20, 0, 0)), (1.7, (0, 0, 0))])

mata('morre_voo', 1.7, .78,  # arremessado: a raiz voa pela física do jogo, aqui o corpo arqueia, abre e cai de costas
    pel=[(.08, (0, .02, .02)), (.30, (0, -.05, .06)), (.55, (0, -.45, .12)), (.78, (0, -.81, .16)), (1.2, (0, -.83, .16))], q=[(.08, (-16, 0, 0)), (.28, (18, -14, 6)), (.52, (54, -30, 10)), (.78, (82, -42, 4)), (.90, (76, -44, 2)), (1.2, (80, -48, 2))], l=[(.08, (-16, 0, 0)), (.30, (-8, 0, 4)), (.78, (4, 0, 0)), (.92, (-8, 0, 0)), (1.2, (-2, 0, 0))], p=[(.08, (-20, 8, 0)), (.30, (-4, 12, 6)), (.55, (-14, 6, 2)), (.80, (8, 0, 0)), (.92, (-8, 0, 0)), (1.2, (-4, 0, 0))],
    ca=[(.08, (-26, 10, 0)), (.24, (20, 4, 6)), (.6, (-28, 0, 0)), (.84, (16, 6, 0)), (.96, (-4, 10, 4)), (1.3, (4, 22, 8))], R=[(.12, (.20, .22, -.16)), (.34, (.26, .46, -.30)), (.60, (.28, .44, -.36)), (.84, (.34, .22, -.46)), (1.15, (.36, .08, -.50))], L=[(.12, (-.20, .30, -.12)), (.34, (-.24, .58, -.24)), (.60, (-.16, .56, -.42)), (.84, (-.02, .34, -.46)), (1.2, (.02, .075, -.44))], rR=[(.3, (-30, -20, 0)), (.8, (44, -60, 0)), (1.2, (66, -70, 0))], rL=[(.3, (-20, 10, 0)), (.8, (24, -20, 0)), (1.2, (20, -30, 0))], jR=[(.3, (.3, .6, -1)), (.8, (.4, 1, -.3)), (1.2, (.5, 1, -.1))], jL=[(.3, (-.3, .6, -1)), (.8, (-.3, 1, -.3)), (1.2, (-.5, 1, -.1))],
    mR=[(.10, (.34, 1.30, -.34, 0)), (.30, (.58, 1.56, -.16, 0)), (.55, (.56, 1.66, .02, 0)), (.80, (.60, 1.48, .10, 0)), (1.1, (.62, 1.36, .20, 0))], eR=[(.3, (.3, -.6, .8)), (1.1, (.4, -.6, -.6))], mL=[(.10, (-.30, 1.30, -.40, 0)), (.30, (-.58, 1.52, -.22, 0)), (.55, (-.58, 1.60, 0, 0)), (.80, (-.60, 1.34, .10, 0)), (1.1, (-.60, 1.16, .20, 0))], eL=[(.3, (-.3, -.6, .8)), (1.1, (-.4, -.6, -.6))], hR=[(.3, (30, 0, 0)), (1, (-14, 0, 0))], hL=[(.3, (30, 0, 0)), (1, (-14, 0, 0))])


# ═════════ Conferência, gravação e esqueleto no .blend ═════════
def confere():
    for n, c in CLIPES.items():
        L = c['L']; e = max(q.est for q in L); txt = f'{n:14s} {c["n"]:4d} quadros, perna até {e * 100:5.1f}% do alcance'
        if c.get('v'): # deslize do apoio, com o corpo andando na velocidade de projeto
            a = {'f': 0, 't': 180, 'd': 90, 'e': -90}.get(n.split('_')[-1], 0) if '_' in n else 0; d = V(sin(radians(a)), 0, -cos(radians(a))); T = c['passada'] / c['v']; dz = []
            for i in (0, 1):
                B = [];
                for k, q in enumerate(L): D, P = q.mundo(); B.append(P[13 + i] + D[13 + i] @ BOLA + d * c['passada'] * k / len(L))
                dz += [np.linalg.norm((B[k + 1] - B[k])[[0, 2]]) / (T / len(L)) for k in range(len(L) - 1) if L[k].ap[i] and L[k + 1].ap[i]]
            txt += f', deslize do apoio {np.mean(dz) * 100:.1f} cm/s (máx. {np.max(dz) * 100:.1f}), cadência {2 / T:.1f} passos/s'
        print(txt)
def grava():
    R = {}
    for n, c in CLIPES.items():
        A = []
        for q in c['L'][:-1] if c.get('laco_t') else c['L']: A.append(np.concatenate([np.concatenate([quat(m) for m in q.q]), q.pel, q.pe[0], q.pe[1], q.ap, q.arma[0], quat(q.arma[1]), q.mE]))
        A = np.array(A)
        for b in [*range(0, 68, 4), 82]:  # quatérnios no mesmo hemisfério, para o jogo interpolar sem dar a volta
            k = 82 if b == 82 else b
            for i in range(len(A)):
                if (i == 0 and A[i, k + 3] < 0) or (i and A[i, k:k + 4] @ A[i - 1, k:k + 4] < 0): A[i, k:k + 4] *= -1
        R[n] = dict(a=A, laco=int(c['laco'] or c.get('laco_t', False)), v=c.get('v', 0), L=c.get('passada', 0), pouso=c.get('pouso', 0), dur=(len(A) - (0 if c['laco'] or c.get('laco_t') else 1)) / FPS)
    pickle.dump(R, open(OUT + 'animacoes.pkl', 'wb')); print('gravado', sum(len(r['a']) for r in R.values()), 'quadros')
def blend():
    """o mesmo esqueleto e os clipes prontos como ações, para abrir e estudar no Blender"""
    from mathutils import Matrix
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    ar = bpy.data.armatures.new('soldado'); ob = bpy.data.objects.new('soldado', ar); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; bpy.ops.object.mode_set(mode='EDIT'); fil = {i: [j for j in range(17) if PAI[j] == i] for i in range(17)}; BL = []
    for i, n in enumerate(NOMES): b = ar.edit_bones.new(n); b.head = REP[i]; t = REP[fil[i][0]] if fil[i] else REP[i] + (V(0, -.06, -.15) if n.startswith('pe') and n != 'peito' and n != 'pescoco' else V(0, .2, 0) if n == 'cabeca' else V(0, -.09, -.06)); b.tail = t
    for i, n in enumerate(NOMES):
        if PAI[i] >= 0: ar.edit_bones[n].parent = ar.edit_bones[NOMES[PAI[i]]]
    bpy.ops.object.mode_set(mode='POSE'); M0 = [np.array(ar.bones[n].matrix_local.to_3x3()) for n in NOMES]; ob.animation_data_create()
    for nome, c in CLIPES.items():
        a = bpy.data.actions.new(nome); a.use_fake_user = True; ob.animation_data.action = a
        for k, q in enumerate(c['L']):
            for i, n in enumerate(NOMES):
                p = ob.pose.bones[n]; p.rotation_mode = 'QUATERNION'; m = M0[i].T @ q.q[i] @ M0[i]; z = quat(m); p.rotation_quaternion = (z[3], *z[:3]); p.keyframe_insert('rotation_quaternion', frame=k)
                if i == 0: p.location = M0[0].T @ q.pel; p.keyframe_insert('location', frame=k)
    bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.wm.save_as_mainfile(filepath=OUT + 'anima.blend')
def folha(quais, arq=OUT + 'folha.png', n=9):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    fig, ax = plt.subplots(len(quais) * 2, n, figsize=(n * 1.9, len(quais) * 4.1), squeeze=False); OS = [(0, 15), (15, 1), (1, 16), (16, 2), (3, 4), (4, 5), (6, 7), (7, 8), (9, 10), (10, 13), (11, 12), (12, 14), (1, 3), (1, 6), (0, 9), (0, 11)]
    for r, nome in enumerate(quais):
        L = CLIPES[nome]['L']
        for j in range(n):
            q = L[min(len(L) - 1, int(round(j * (len(L) - (0 if CLIPES[nome]['laco'] else 1)) / (n if CLIPES[nome]['laco'] else n - 1))))]; D, P = q.mundo()
            for v, (h, s) in enumerate(((2, 1), (0, 1))):
                a = ax[r * 2 + v][j]; a.axhline(0, color='#999', lw=.8)
                for x, y in OS: cor = '#c0392b' if x in (3, 4, 9, 10) or y in (3, 9) else '#2471a3' if x in (6, 7, 11, 12) or y in (6, 11) else '#222'; a.plot([P[x][h] * s, P[y][h] * s], [P[x][1], P[y][1]], color=cor, lw=2)
                for f in (13, 14): b = P[f] + D[f] @ (BOLA + V(0, 0, -.05)); c = P[f] + D[f] @ CALCANHAR; a.plot([c[h], b[h]], [c[1], b[1]], color='#c0392b' if f == 13 else '#2471a3', lw=2.5)
                t = P[2] + D[2] @ V(0, .13, 0); o = P[2] + D[2] @ V(0, .1, -.13); a.plot([P[2][h], t[h]], [P[2][1], t[1]], color='#222', lw=5); a.plot([t[h], o[h]], [t[1], o[1]], color='#e67e22', lw=2); a.set_xlim(-1.25, 1.25); a.set_ylim(-.15, 1.95); a.set_aspect('equal'); a.axis('off')
                if j == 0: a.set_title(nome + (' lado' if v == 0 else ' frente'), fontsize=9)
    plt.subplots_adjust(0, 0, 1, .98, .0, .05); fig.savefig(arq, dpi=62); plt.close(fig)
if __name__ == '__main__':
    confere(); grava()
    if 'folha' in sys.argv: folha(sys.argv[sys.argv.index('folha') + 1:] or list(CLIPES))
    else: blend()
