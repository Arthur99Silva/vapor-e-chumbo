# Vaporized

FPS steampunk de navegador: mata-mata em equipe, 6 contra 6, contra autômatos. Seis classes, quinze armas, seis séries de abates e um menu dev. O jogo fala inglês; os menus, português.

## Rodar

O jogo está pronto em `jogo/`. Ele carrega modelos, texturas e sons por `fetch`, então precisa de um servidor local; abrir o arquivo direto não funciona.

```sh
cd jogo
python3 -m http.server 8000
```

Abra `http://localhost:8000` em um navegador de computador com WebGL 2. É preciso internet: o three.js vem do jsDelivr e as fontes vêm do Google Fonts.

**F2** abre o menu dev em qualquer tela.

## Alterar

Edite os arquivos de `src/` e junte tudo em `jogo/index.html`:

```sh
sh build.sh
```

O script só concatena os arquivos em ordem numérica e confere a sintaxe com o Node. Não edite `jogo/index.html` à mão: ele é refeito a cada build.

| Arquivo | O que tem |
|---|---|
| `00-page.html` | Página, estilos, menus e HUD |
| `10-base.js` | Utilidades, texturas procedurais, materiais e micro-acabamento (poças, umidade, ferrugem) |
| `18-pecas.js` | `Forja`: biblioteca de componentes das armas (canos, miras, coronhas, tanques, parafusos, gatilhos...) |
| `19-ficha.js` | Contrato de pivôs, campos da ficha de arma e montagem da geometria |
| `19-trilhas.js` | Poses da mão e trilhas de recarga, inspeção e saque |
| `20-armas.js` | Números de combate (`W`), miras, granadas, classes e séries |
| `21-<arma>.js` | Uma ficha por arma: pivôs, forma e animação |
| `22-vista.js` | Cena da arma em primeira pessoa, com os nós `pivot_*`, e ícones |
| `25-miras.js` | Miras e lunetas |
| `28-luz.js` | Luz pré-calculada nos shaders, arte estilizada (meia-Lambert, contorno, névoa de altura) e a separação entre luz do céu e de lâmpada usada no clima sombrio |
| `30-mapa.js` | Cenário, colisão e malha de navegação |
| `35-detalhes.js` | Válvulas, engrenagens e outros detalhes do mapa |
| `40-efeitos.js` | Partículas e som: carga dos `.ogg`, áudio 3D, loops do cenário, eco e a síntese antiga de reserva |
| `48-soldados.js` | Carga dos modelos, das mãos e das armas do Blender |
| `49-anima.js` | Animação dos soldados: mistura de clipes, pés presos ao chão, mira, coice, reação ao tiro e mortes |
| `50-atores.js` | Partida, atores, dano e comportamento dos autômatos |
| `58-camadas.js` | Movimento da arma em primeira pessoa, em camadas somadas |
| `60-series.js` | Jogador, câmera, cápsulas e séries de abates |
| `70-hud.js` | Interface e opções salvas |
| `75-dev.js` | Menu dev |
| `80-jogo.js` | Climas (`CLIMAS`: sombrio e claro), imagem final, partida, entrada e laço principal |

## Refazer os modelos

Os soldados, as mãos e as armas são gerados por scripts em `blender/`, com o módulo `bpy` do Blender 5.3 em Python. Os corpos partem da malha do MakeHuman, que não está no repositório: aponte `blender/makehuman` para a pasta `makehuman` do [projeto](https://github.com/makehumancommunity/makehuman).

O cabelo é maciço, sem fios: `blender/cabelo.py` monta uma calota lisa e mechas em bloco, uma função por classe (`cab_fuzileiro`, `cab_batedora`...). Para ver a forma sem assar nada, `python cabs6.py top`; para ver já com a textura, `python prova.py cab_top`. Mudou a forma do cabelo, refaça as doze partes que dividem a mesma metade do atlas: `so=` com todos os `cab_*` e `kit_*`.

```sh
cd blender
python3 grava.py           # anota em armas.json as peças e os pivôs das fichas src/21-*.js; rode depois do build
python encaixe.py          # acusa peça solta: o que não encosta em nada do resto da arma
python armas.py todas      # as 15 armas; `teste rifle` assa em 512 px, `ver rifle` só fotografa, `blend rifle` grava .blend e .glb com os pivôs
python armas.py miras
python maos.py
python assa.py             # os seis soldados
python prova.py cab_top    # prova rápida de uma cabeça ou peça, antes do cálculo completo
python3 empacota.py        # grava malhas e texturas em jogo/
python assa.py so=cab_top,tronco && python3 empacota.py junta cab_top tronco   # refaz só alguns módulos, se a forma não mudou
python3 empacota.py maos
python3 empacota.py arma rifle smg   # e as demais
python3 empacota.py armas3p          # armas na mão dos soldados
sh ../build.sh
```

Os cálculos levam cerca de uma hora e meia em dois núcleos. O empacotador usa numpy, Pillow e scipy.

## Armas

Cada arma é uma ficha em `src/21-<arma>.js`, registrada com `ficha(id, {...})`. O resto do jogo não pergunta o nome da arma, e sim o que está na ficha. Os campos estão explicados no alto de `src/19-ficha.js`; os números de combate ficam à parte, em `W` (`src/20-armas.js`).

**Forma.** `forma({corpo, mira, pente...}, pivôs)` desenha com a `Forja`, em metros, com o punho na origem e o cano para −z. O Blender refaz as mesmas peças: `blender/usinagem.py` chanfra, aparafusa e esculpe a madeira, uma função por operação, e `armas.py` assa. Se `armas.json` não muda, não há o que assar de novo.

**Pivôs.** Na cena e no Blender, as peças que se movem ficam penduradas em nós com nome fixo:

| Pivô | O que é |
|---|---|
| `pivot_root` | Origem, na empunhadura |
| `pivot_muzzle` | Boca do cano: clarão, fumaça, bala |
| `pivot_iron_sight` | Ponto da linha de visada que fica no eixo da câmera ao mirar; `recuo` é a distância do olho |
| `pivot_mag` | Pente, tambor ou cartucho; `pega` é onde a mão o segura |
| `pivot_bolt` | Ferrolho, cão, alavanca ou manivela; `pega`, `curso` e `mao` |
| `pivot_trigger` | Pino do gatilho |
| `pivot_eject` | Saída da cápsula ou do vapor |
| `pivot_hand_R`, `pivot_hand_L` | Apoio das mãos |
| `pivot_coil`, `pivot_gauge`, `pivot_rail`, `pivot_hinge`, `pivot_breech`, `pivot_hammer` | Conforme a arma: peça rotativa, ponteiro, trilho de mira, dobradiça dos canos, culatra ou braço do tambor, cão separado |

Para ver sem assar: `python3 testes/perfis.py rifle`, `python3 testes/visada.py` e `python3 testes/recargas.py rifle rec simples claro`.

### Arma nova, desenhada com a Forja

1. Copie a ficha mais parecida para `src/21-<id>.js` e mude pivôs, `forma` e animação. Se faltar um pivô obrigatório, o console avisa.
2. Em `src/20-armas.js`, acrescente a linha em `W` e o id em `PRIM` ou `SEC` e em `MIRAS_DE`. Em `src/48-soldados.js`, acrescente o id em `TP.ord`, antes de `miras`.
3. Gere e confira:

```sh
sh build.sh && cd blender
python3 grava.py && python encaixe.py <id> && python armas.py <id> && python armas.py miras
python3 empacota.py arma <id> && python3 empacota.py armas3p && sh ../build.sh
cd .. && python3 testes/contrato.py <id>
```

`armas.py miras` só é preciso se `blender/out/` ainda não tiver as outras armas assadas: o atlas dos soldados junta todas.

### Arma nova, a partir de uma malha `.glb` ou `.blend`

O importador acerta escala, orientação e origem, joga fora os materiais da base, troca pela paleta do jogo, prende as sub-malhas aos pivôs e põe componentes da `Forja` por cima. `blender/receitas/exemplo.py` é uma receita comentada, com uma base de blocos feita de propósito fora do padrão; ela não está no jogo.

```sh
cd blender
python importa.py lista base.glb               # objetos, materiais e medidas da base
cp receitas/exemplo.py receitas/<id>.py        # escreva a receita: frente, cima, comprimento, punho, materiais, pecas, pivos, enxertos
python importa.py receitas/<id>.py foto        # confere o contrato, escreve receitas/21-<id>.js e a foto a_<id>.png
python3 ../testes/contrato.py                  # testa também as fichas que estão em receitas/
cp receitas/21-<id>.js ../src/                 # e siga do passo 2 acima
```

A base pode ser `.glb`, `.gltf` ou `.blend`. Arquivos com compressão Draco ou Meshopt não abrem no módulo `bpy` do pip: exporte sem compressão. Confira a licença da base antes de publicar.

## Mexer nas animações

**Soldados.** `blender/ossos.py` define o esqueleto de 17 ossos e como o peso da malha se divide entre eles; `blender/anima.py` gera os clipes (parado, mira, agachado, 13 ciclos de marcha, pulo, quatro recargas, arremesso e seis mortes). Nenhum dos dois exige assar textura de novo:

```sh
cd blender
python anima.py                              # refaz os clipes, confere o contato dos pés e grava out/anima.blend
python anima.py folha and_f cor_f morre_tras # desenha os quadros em boneco de palitos, em out/folha.png
python3 empacota.py anima                    # grava jogo/animacoes.png
sh ../build.sh
```

Uma marcha é uma linha de números: velocidade, passada, fração do ciclo com o pé no chão, direção, altura do pé, oscilação do quadril e inclinação do tronco. Uma morte é uma tabela de quadros-chave; o script levanta o corpo onde ele atravessaria o chão. `out/anima.blend` traz o esqueleto com todos os clipes como ações, para estudar no Blender. Editar ali não volta para o jogo: a fonte é o `anima.py`.

No jogo, `Man.step` mistura os clipes pela velocidade real, acerta o ritmo do passo para ela, prende cada pé no ponto em que apoiou e soma por cima a mira, a inclinação da curva, o coice e a reação ao tiro. `Man.die` escolhe a queda pelo lado do golpe e pelo espaço livre em volta.

**Primeira pessoa.** A pose da arma é a soma das camadas de `CAMADAS`, em `src/58-camadas.js`: `base` (quadril e mira), `postura` (corrida, guardar), `passo`, `giro` (atraso ao virar), `inercia` (arrancar, pular, cair), `coice` e `acao` (recarga, inspeção, saque). Cada uma escreve só no próprio vetor. Para olhar uma de cada vez, no console dos testes: `vm.mudas = new Set(['coice', 'passo'])`.

A ficha dá o peso de cada arma: `recuo`, `mira.salto`, `balanco` e `mec`, que escolhe como o ferrolho se move. A recarga é `[tipo, opções]`, com as fábricas em `src/19-trilhas.js`; o que é só de uma arma, como a alavanca da Repeater, fica na ficha dela. Cada linha de uma trilha é um instante de 0 a 1, e a curva passa por todos sem parar neles. `fases` dá nome aos estágios (destrava, retira, insere, trava, arma, guarda), e o teste de contrato confere um por um. Nada disso muda combate: dano, cadência, dispersão e tempos estão em `W`.

Os dedos têm quatro formas feitas em `blender/maos.py`: aberta, indicador fora do gatilho, pinça e concha.

## Recalcular a luz

Sempre que a geometria do cenário mudar:

```sh
sh luz/calcula.sh
```

Precisa de `g++` com OpenMP e dos testes instalados, porque a geometria é exportada pelo próprio jogo.

## Refazer os sons

Os 182 arquivos de `jogo/sons/` saem de um script. Ele baixa do GitHub gravações CC0 em versões fixas (armas de fogo reais, ferramentas, metal, máquinas), soma camadas de síntese física e grava em `.ogg`:

```sh
python3 sons/gera.py             # todos, em uns três minutos; na primeira vez baixa cerca de 300 MB em ~/.cache/vaporized-sons
python3 sons/gera.py rifle boom  # só alguns
sh build.sh
```

Cada linha de `R` em `sons/gera.py` é um som: a receita de cada variação e o volume final em dB. O script também atualiza a tabela `SONS` em `src/40-efeitos.js`, que diz quantas variações existem e o ganho de cada som. Pede `git`, `ffmpeg` com libvorbis, numpy e scipy.

Para ouvir um por um, ou comparar com a síntese antiga: menu dev, aba **Som**. Para pôr uma gravação sua, troque o arquivo em `jogo/sons/` mantendo o nome.

## Testar

Os testes abrem o jogo no Chrome com o Playwright e gravam as imagens em `testes/saida/`.

```sh
cd testes && npm install && pip install playwright && cd ..
python3 testes/contrato.py           # as 15 armas: pivôs, mira alinhada, recarga completa e volta ao repouso; sai com erro se falhar
python3 testes/partidas.py           # quatro partidas completas
python3 testes/dev_teclado.py        # teclado e mouse do menu dev
python3 testes/rostos.py             # as seis cabeças de perto
python3 testes/animacoes.py          # tiras das animações dos soldados; com `mede`, o deslize do pé no apoio
python3 testes/recargas.py rifle rec ins saq   # tiras em primeira pessoa: recarga, inspeção, saque, tiro, corrida
python3 testes/perfis.py rifle smg   # armas de lado, de cima e de trás
python3 testes/visada.py             # mira de ferro de cada arma, como o jogador vê
python3 testes/pulos.py              # quanto do pé entra no chão em pulos e quedas, a 60, 30 e 20 quadros
python3 testes/lugares.py            # fotos de pontos fixos do mapa
BPY=python python3 testes/montagem.py   # tudo o que está desencostado: cenário, máquinas e miras, com a linha do fonte; BPY é o Python que tem o bpy
python3 testes/encontros.py          # engrenagem que gira por dentro de outra peça e cano que termina no ar
python3 testes/quedas.py             # 400 mortes pelo mapa: quanto do corpo atravessa parede ou chão
python3 testes/cantos.py             # portas, túneis, becos e veículos do mapa
python3 testes/arte.py cena cena.png # arte estilizada desligada e ligada, lado a lado (ou: rosto)
python3 testes/coplanares.py         # faces sobrepostas, que piscam ao andar
python3 testes/vazados.py            # cascas abertas: teto, abajur ou cano que some quando visto por dentro, com a linha do fonte; sai com erro se achar
python3 testes/som.py                # sons: referências, decodificação, emenda dos loops e reserva
```

Se o Chrome não estiver em `/usr/bin/google-chrome`, informe o caminho na variável `CHROME`.

## Créditos

- [three.js](https://threejs.org) 0.170 (MIT)
- Malha humana do MakeHuman (CC0)
- Sons: The Free Firearm Sound Library, Kenney, rubberduck e Ben Burnes (CC0), lista completa em `sons/CREDITOS.md`
- Fontes League Gothic e Libre Franklin (SIL Open Font License)
