# Receita de exemplo: uma base .glb qualquer vira arma no padrão do Vaporized. Não está no jogo; serve de modelo.
#   cd blender && python importa.py receitas/exemplo.py foto
# Comece por  python importa.py lista receitas/exemplo.glb  para ver os nomes dos objetos e materiais.
# Um ponto pode ser [x, y, z] em metros, já em coordenadas da arma (punho na origem, cano para −z), ou ('Objeto', (a, b, c)[, (dx, dy, dz)]): fração da caixa do objeto,
# da esquerda para a direita, de baixo para cima e da boca para a coronha, mais um desvio em metros.
ALTO, EIXO = (
    0.09,
    0.039,
)  # altura da linha de visada e do cano, em metros; o importador imprime a caixa de cada objeto já no tamanho final, para acertar estes números
RECEITA = dict(
    id='exemplo',
    base='exemplo.glb',  # também aceita .gltf e .blend; caminho a partir desta pasta
    frente='+x',
    cima='+z',
    comprimento=0.86,  # para onde o cano e o topo apontam na base aberta no Blender; tamanho final, da soleira à boca
    punho=('Grip', (0.5, 0.92, 0.35)),  # o ponto que vira a origem: alto do cabo, logo atrás do gatilho
    descarta=['Scope_*'],  # objetos da base que não entram
    # Os materiais originais são ignorados. Objeto, ou Objeto/Material -> nome da paleta (STY, em src/render/paleta.js). Vale a primeira regra que servir.
    acabamento='latao',
    materiais={
        'Receiver': 'brass',
        'Barrel': 'gun',
        'Magazine': 'copper',
        'Bolt': 'steel',
        'Trigger': 'steel',
        '*/Wood': 'wood',
        '*': 'gun',
    },
    # Sub-malhas que se movem, e o que fica fora daqui vai para o corpo.
    pecas=dict(mag=['Magazine'], bolt=['Bolt'], gat=['Trigger']),
    pivos=dict(
        muzzle=('Barrel', (0.5, 0.5, 0), (0, 0, -0.031)),
        iron_sight=dict(em=[0, ALTO, -0.03], recuo=0.2),
        trigger=('Trigger', (0.5, 1, 0.5)),
        eject=('Receiver', (1, 0.8, 0.45)),
        mag=dict(pega=('Magazine', (0.5, 0.25, 0.5))),
        bolt=dict(em=('Bolt', (0.5, 0.5, 0.5)), pega=('Bolt', (0.9, 0.5, 0.5)), curso=0.05, mao='D'),
        hand_L=dict(em=('Handguard', (0.5, 0.1, 0.45)), pose='U'),
        gauge=dict(em=[-0.028, 0.064, 0.012], r=0.014, rx=-0.35, ry=-0.4),
        rail=('Receiver', (0.5, 1, 0.45)),
    ),
    # Componentes da biblioteca por cima da base: [(nome do método da Forja, argumentos...)], por malha.
    enxertos=dict(
        body=[
            ('linha', EIXO),
            ('aneis', dict(em=[-0.43, -0.5], r=0.0155, e=0.012, s='brassD')),
            ('cano', dict(de=-0.59, ate=-0.63, r=0.0135, boca=0.019, s='brass', seg=22)),
            (
                'tanque',
                dict(
                    x=-0.037,
                    y=0.022,
                    de=-0.06,
                    ate=-0.18,
                    r=0.015,
                    cintas=[-0.085, -0.155],
                    Rc=0.0158,
                    rc=0.0022,
                    bercos=[[-0.085, -0.026, 0.018, 0.01, 0.01], [-0.155, -0.026, 0.018, 0.01, 0.01]],
                ),
            ),
            ('tube', [[-0.037, 0.022, -0.192], [-0.034, 0.03, -0.215], [-0.012, 0.038, -0.245]], 0.0045, 'copper'),
            ('parafusos', dict(r=0.0045, x=0.0188, em=[[0.045, 0.03], [0.045, -0.17]], s='latao')),
            ('guardaMato', dict(de=-0.052, ate=0.004, y=-0.004)),
            ('limb', [-0.016, 0.05, 0.012], [-0.027, 0.06, 0.01], 0.004, 0.004, 'brass'),
            ('manometro', dict(em=[-0.028, 0.064, 0.012], r=0.014, rx=-0.35, ry=-0.4)),
        ],
        iron=[('miraFerro', [0, ALTO, -0.03], dict(base=0.0565, frente=-0.555, eixo=EIXO, cano=0.0118))],
    ),
    gravado='EXEMPLO',
    quina=0.0012,
    ficha=dict(
        recarga=['pente', dict(quica=0.05)],
        recuo=dict(z=1, x=1, r=1, h=0.12, k=1, cam=0.12, fov=0.16),
        timbre=1,
        reticulo='quadro',
    ),
)  # o resto da ficha; campos em src/armas/ficha.js
