# Receita de exemplo: uma base .glb qualquer vira arma no padrão do Vaporized. Não está no jogo; serve de modelo.
#   cd blender && python importa.py receitas/exemplo.py foto
# Comece por  python importa.py lista receitas/exemplo.glb  para ver os nomes dos objetos e materiais.
# Um ponto pode ser [x, y, z] em metros, já em coordenadas da arma (punho na origem, cano para −z), ou ('Objeto', (a, b, c)[, (dx, dy, dz)]): fração da caixa do objeto,
# da esquerda para a direita, de baixo para cima e da boca para a coronha, mais um desvio em metros.
ALTO,EIXO=.09,.039 # altura da linha de visada e do cano, em metros; o importador imprime a caixa de cada objeto já no tamanho final, para acertar estes números
RECEITA=dict(
    id='exemplo', base='exemplo.glb',                    # também aceita .gltf e .blend; caminho a partir desta pasta
    frente='+x', cima='+z', comprimento=.86,             # para onde o cano e o topo apontam na base aberta no Blender; tamanho final, da soleira à boca
    punho=('Grip',(.5,.92,.35)),                         # o ponto que vira a origem: alto do cabo, logo atrás do gatilho
    descarta=['Scope_*'],                                # objetos da base que não entram
    # Os materiais originais são ignorados. Objeto, ou Objeto/Material -> nome da paleta (STY, em src/10-base.js). Vale a primeira regra que servir.
    acabamento='latao', materiais={'Receiver':'brass','Barrel':'gun','Magazine':'copper','Bolt':'steel','Trigger':'steel','*/Wood':'wood','*':'gun'},
    # Sub-malhas que se movem, e o que fica fora daqui vai para o corpo.
    pecas=dict(mag=['Magazine'],bolt=['Bolt'],gat=['Trigger']),
    pivos=dict(
        muzzle=('Barrel',(.5,.5,0),(0,0,-.031)), iron_sight=dict(em=[0,ALTO,-.03],recuo=.2), trigger=('Trigger',(.5,1,.5)), eject=('Receiver',(1,.8,.45)),
        mag=dict(pega=('Magazine',(.5,.25,.5))), bolt=dict(em=('Bolt',(.5,.5,.5)),pega=('Bolt',(.9,.5,.5)),curso=.05,mao='D'), hand_L=dict(em=('Handguard',(.5,.1,.45)),pose='U'),
        gauge=dict(em=[-.028,.064,.012],r=.014,rx=-.35,ry=-.4), rail=('Receiver',(.5,1,.45))),
    # Componentes da biblioteca por cima da base: [(nome do método da Forja, argumentos...)], por malha.
    enxertos=dict(
        body=[('linha',EIXO),('aneis',dict(em=[-.43,-.5],r=.0155,e=.012,s='brassD')),('cano',dict(de=-.59,ate=-.63,r=.0135,boca=.019,s='brass',seg=22)),
              ('tanque',dict(x=-.037,y=.022,de=-.06,ate=-.18,r=.015,cintas=[-.085,-.155],Rc=.0158,rc=.0022,bercos=[[-.085,-.026,.018,.01,.01],[-.155,-.026,.018,.01,.01]])),
              ('tube',[[-.037,.022,-.192],[-.034,.03,-.215],[-.012,.038,-.245]],.0045,'copper'),('parafusos',dict(r=.0045,x=.0188,em=[[.045,.03],[.045,-.17]],s='latao')),
              ('guardaMato',dict(de=-.052,ate=.004,y=-.004)),('limb',[-.016,.05,.012],[-.027,.06,.01],.004,.004,'brass'),('manometro',dict(em=[-.028,.064,.012],r=.014,rx=-.35,ry=-.4))],
        iron=[('miraFerro',[0,ALTO,-.03],dict(base=.0565,frente=-.555,eixo=EIXO,cano=.0118))]),
    gravado='EXEMPLO', quina=.0012,
    ficha=dict(recarga=['pente',dict(quica=.05)], recuo=dict(z=1,x=1,r=1,h=.12,k=1,cam=.12,fov=.16), timbre=1, reticulo='quadro')) # o resto da ficha; campos em src/19-ficha.js
