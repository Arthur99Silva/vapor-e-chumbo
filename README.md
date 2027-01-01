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
| `20-armas.js` | Dados do arsenal, modelos e animações das armas |
| `25-miras.js` | Miras e lunetas |
| `28-luz.js` | Luz pré-calculada nos shaders, arte estilizada (meia-Lambert, contorno, névoa de altura) e a separação entre luz do céu e de lâmpada usada no clima sombrio |
| `30-mapa.js` | Cenário, colisão e malha de navegação |
| `35-detalhes.js` | Válvulas, engrenagens e outros detalhes do mapa |
| `40-efeitos.js` | Partículas e som: carga dos `.ogg`, áudio 3D, loops do cenário, eco e a síntese antiga de reserva |
| `48-soldados.js` | Carga dos modelos, das mãos e das armas do Blender |
| `49-anima.js` | Animação dos soldados: mistura de clipes, pés presos ao chão, mira, coice, reação ao tiro e mortes |
| `50-atores.js` | Partida, atores, dano e comportamento dos autômatos |
| `60-series.js` | Jogador, arma em primeira pessoa, câmera e séries de abates |
| `70-hud.js` | Interface e opções salvas |
| `75-dev.js` | Menu dev |
| `80-jogo.js` | Climas (`CLIMAS`: sombrio e claro), imagem final, partida, entrada e laço principal |

## Refazer os modelos

Os soldados, as mãos e as armas são gerados por scripts em `blender/`, com o módulo `bpy` do Blender 5.3 em Python. Os corpos partem da malha do MakeHuman, que não está no repositório: aponte `blender/makehuman` para a pasta `makehuman` do [projeto](https://github.com/makehumancommunity/makehuman).

O cabelo é maciço, sem fios: `blender/cabelo.py` monta uma calota lisa e mechas em bloco, uma função por classe (`cab_fuzileiro`, `cab_batedora`...). Para ver a forma sem assar nada, `python cabs6.py top`; para ver já com a textura, `python prova.py cab_top`. Mudou a forma do cabelo, refaça as doze partes que dividem a mesma metade do atlas: `so=` com todos os `cab_*` e `kit_*`.

```sh
cd blender
python3 grava.py           # copia para armas.json as peças que estão em src/20-armas.js; rode depois do build
python encaixe.py          # acusa peça solta: o que não encosta em nada do resto da arma
python armas.py todas      # as 15 armas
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

**Forma das armas.** A fonte é `GUN` em `src/20-armas.js`: o Blender só chanfra, soma o detalhe e assa a textura. `right` diz onde fica o punho e `rake` a inclinação dele; `jan` é a janela por onde a cápsula sai. Ferrolho, gatilho, cão, culatra e munição são peças separadas, para a animação mexer nelas. Para ver o resultado sem assar: `python3 testes/perfis.py rifle`, `python3 testes/visada.py` e `python3 testes/recargas.py rifle rec simples claro`.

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

**Primeira pessoa.** As trilhas ficam em `20-armas.js`: `TRI` (recarga), `CICLO` (ferrolho, bomba e alavanca entre tiros), `inspecao`, `saque` e `RECUO` (coice visual de cada arma). Cada linha é um instante de 0 a 1; a curva passa por todos sem parar neles. Os dedos têm quatro formas feitas em `blender/maos.py`: aberta, indicador fora do gatilho, pinça e concha.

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
python3 testes/som.py                # sons: referências, decodificação, emenda dos loops e reserva
```

Se o Chrome não estiver em `/usr/bin/google-chrome`, informe o caminho na variável `CHROME`.

## Créditos

- [three.js](https://threejs.org) 0.170 (MIT)
- Malha humana do MakeHuman (CC0)
- Sons: The Free Firearm Sound Library, Kenney, rubberduck e Ben Burnes (CC0), lista completa em `sons/CREDITOS.md`
- Fontes League Gothic e Libre Franklin (SIL Open Font License)
