# Vaporized

FPS steampunk de navegador: mata-mata em equipe, 6 contra 6, contra autômatos. Seis classes, quinze armas, seis séries de abates e um menu dev. O jogo fala inglês; os menus, português.

## Rodar

Precisa do [Node](https://nodejs.org) 22.18 ou mais novo.

```sh
npm install      # só na primeira vez
npm run dev      # abre o jogo e recarrega a cada arquivo salvo
```

O navegador tem de ser de computador e ter WebGL 2. As fontes vêm do Google Fonts; sem internet, entram as do sistema. **F2** abre o menu dev em qualquer tela.

| Comando           | O que faz                                                                                    |
| ----------------- | -------------------------------------------------------------------------------------------- |
| `npm run dev`     | Servidor de desenvolvimento                                                                  |
| `npm run build`   | Gera o jogo pronto em `jogo/`, que roda em qualquer servidor de arquivos e de qualquer pasta |
| `npm run preview` | Abre o que o build gerou                                                                     |
| `npm run lint`    | ESLint, tipos do TypeScript e conferência da formatação                                      |
| `npm run regras`  | Testa as regras da partida sem navegador, em menos de um minuto                              |
| `npm run luz`     | Recalcula a luz dos mapas em que uma parede ou lâmpada mudou                                 |
| `npm run format`  | Formata tudo com o Prettier; os scripts em Python, com `ruff format`                         |
| `npm test`        | Tudo: lint, regras, build e os testes no navegador (veja [Testar](#testar))                  |

`jogo/` não vai para o repositório. A cada push, o GitHub roda o mesmo que `npm test` e guarda o jogo pronto em Actions, no fim da página da execução.

## Estrutura

```
index.html      página, menus e HUD
src/            o código, em módulos
publico/        malhas, texturas e sons, copiados como estão para o build
blender/        gera os soldados, as mãos e as armas
luz/            calcula a luz dos mapas
sons/           monta os sons
testes/         abrem o jogo no Chrome
ferramentas/    o que os scripts acima têm em comum
```

Em `src/`, cada pasta é um assunto e cada arquivo começa dizendo o que tem:

| Pasta      | O que tem                                                                                                                |
| ---------- | ------------------------------------------------------------------------------------------------------------------------ |
| `regras/`  | A partida em si, sem tela: atores, tiro, dano, inteligência, granadas, séries, colisão, navegação e os números das armas |
| `nucleo/`  | Contas de número e vetor, molas e sorteio                                                                                |
| `render/`  | Cena, materiais, `Painter`, luz pré-calculada, climas, arte estilizada, imagem final e o desenho entre dois passos       |
| `mapas/`   | Um arquivo por mapa, o formato deles e o corpo (blocos e colisão) das peças com nome                                     |
| `mundo/`   | O desenho do mapa: o que é comum a todos e, em `pecas/`, cada peça com nome                                              |
| `armas/`   | `Forja`, contrato da ficha (`ficha.ts`), trilhas, miras e uma ficha por arma em `fichas/`                                |
| `atores/`  | O corpo dos soldados: malhas, clipes, `Man` (o boneco que se move) e a tropa                                             |
| `jogador/` | O que o jogador vê de si: câmera, mouse e as camadas da arma em primeira pessoa                                          |
| `series/`  | Desenho da coruja, da sentinela, do zepelim e da badalada                                                                |
| `partida/` | Começo, pausa e fim, na tela                                                                                             |
| `efeitos/` | Partículas, traçantes, marcas, explosões e fogo                                                                          |
| `audio/`   | Mesa de som, áudio 3D, som do lugar e a síntese de reserva                                                               |
| `ui/`      | HUD, menu, ícones e opções salvas                                                                                        |
| `dev/`     | Menu dev                                                                                                                 |
| `dados/`   | Tabelas em `.json` escritas pelos scripts de `blender/`, `luz/` e `sons/`; não edite à mão                               |
| `estilo/`  | CSS                                                                                                                      |

O jogo começa em `src/inicio.js`, e o laço está em `src/laco.js`. A cada passo, `regras/passo.ts` decide o que aconteceu e `apresenta.js` mostra.

**Regras dos módulos**

- `regras/` e `mapas/` só importam um ao outro, `nucleo/` e os vetores do three.js. Não conhecem página, som, desenho, `setTimeout` nem `Math.random`; o lint recusa.
- Nenhum módulo importa outro em círculo. Se acontecer, o build para e mostra o caminho.
- Uma variável que muda só é escrita no módulo dela. Quem está de fora usa a função que ele oferece: `poeJogador`, `semeia`, `treme`, `trocaClima`.

## Regras, eventos e passo fixo

**Passo fixo.** A partida anda sempre a 60 passos por segundo, e a tela desenha na velocidade que o computador aguentar. Entre dois passos, `render/entre-passos.js` desenha o meio do caminho de tudo o que se move. O mouse não espera o passo: `jogador/olhar.js` gira a mira a cada quadro.

**Eventos.** As regras não chamam ninguém. Elas emitem, e quem quiser ouve:

```ts
emite('abate', {v, src, causa, hd, dir, big, dist, sk}); // em regras/combate.ts
quando('abate', ({v, src}) => { ... }); // em quem quer saber
```

A lista completa, com o que cada um leva, é a interface `Eventos` em `regras/eventos.ts`. Quem ouve hoje:

| Arquivo                      | O que faz                                                              |
| ---------------------------- | ---------------------------------------------------------------------- |
| `regras/mata-mata.ts`        | O modo de jogo: cada abate vale um ponto, e o limite encerra a partida |
| `regras/premios.ts`          | Experiência, medalhas e séries do jogador                              |
| `regras/series-automatos.ts` | Séries dos autômatos                                                   |
| `ui/reacoes.js`              | HUD e todos os textos da partida                                       |
| `audio/reacoes.js`           | Que som toca, e com que volume                                         |
| `efeitos/reacoes.js`         | Rastro, faísca, estilhaço, clarão e tremor                             |
| `jogador/reacoes.js`         | Coice, molas, cápsulas e o som das peças da arma na mão                |
| `atores/tropa.js`            | O boneco de cada autômato                                              |

Uma medalha nova é uma linha em `premios.ts`, outra em `ui/reacoes.js` e o nome dela no tipo `Medalha`. Um modo de jogo novo é um arquivo como `mata-mata.ts`.

**Sorteio.** As regras sorteiam com `dado()`, que tem semente: mesma semente e mesmos comandos, mesma partida. A semente fica em `G.semente`. Fumaça, faísca e som usam `nucleo/acaso.ts`, para um efeito a mais não mudar o jogo.

**O que acontece daqui a pouco** usa `daqui(segundos, f)`, que respeita a pausa e a câmera lenta.

**TypeScript.** `regras/`, `mapas/`, as fichas das armas, a `Forja` e o `Painter` já são `.ts`; o resto continua `.js` e migra quando fizer sentido. `npm run tipos` confere. Campo esquecido, material que não existe na paleta ou pivô com nome errado aparecem no editor. Os tipos são só anotação: nada de `enum` nem de propriedade no construtor, porque o Node e os testes rodam os arquivos direto.

## Mapas

Um mapa é um arquivo de dados em `src/mapas/`. Ele diz o tamanho, onde cada time nasce, para onde a câmera olha no menu e uma lista de **partes**. As colisões, as rotas dos autômatos, o radar, o desenho, a luz e o som saem todos dessa lista. Hoje há dois: `patio.ts`, o da partida, e `campo-de-tiro.ts`, que se abre no menu dev, aba **Cenário**.

```ts
partes: [
  bloco('brick', [8.4, 0, 9.4], [11.6, 1.15, 9.85]), // de um canto ao outro: x para leste, y para cima, z para o sul
  espelho(caixote(17.2, 11.6, 1.3), lampiao(8.5, 7.2)), // aparece dos dois lados de x = 0
  valvula(5.2, -12, 'sul'), // encostada numa parede que olha para o sul
  peca('locomotiva', 8, 0, -10.9, {giro: 180}), // qual, onde e virada para que lado
],
```

| Parte                                             | O que é                                                                                  |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `bloco`, `oco`, `barreira`, `poste`               | Parede ou piso; o mesmo só desenhado; só a colisão, em caixa; só a colisão, redonda      |
| `escada`, `corrimao`, `caixote`, `tanque`, `cano` | O que o nome diz                                                                         |
| `lampiao`, `arandela`                             | Lampião de poste e de parede, com a luz                                                  |
| `barril`, `valvula`                               | Os que reagem a tiro                                                                     |
| `som`, `galpao`, `piso`                           | Máquina que se ouve, área com eco de galpão, mancha de brita ou fuligem no chão          |
| `predio`, `chamine`                               | O que fecha o mapa                                                                       |
| `peca`                                            | Peça com nome. O editor completa os nomes e sublinha a que não existe ou está incompleta |

O mapa é fechado sozinho por quatro paredes invisíveis, no tamanho declarado. Giro é sempre em quartos de volta, porque as colisões são caixas retas.

**Mapa novo.** Copie `campo-de-tiro.ts`, mude o `id` e acrescente-o em `mapas/todos.ts`. `npm run dev` com `#mapa=<id>` no fim do endereço abre direto nele. Quando as paredes estiverem no lugar, `npm run luz`; até lá, o jogo usa uma luz simples e avisa no console.

**Peça nova.** São três lugares:

1. Em `mapas/formato.ts`, o nome e o que ela aceita, na interface `Pecas`.
2. Em `mapas/corpos/`, os blocos e as colisões, se ela tiver. `pivo` é o ponto que o mapa posiciona.
3. Em `mundo/pecas/`, o desenho, e uma linha em `mundo/catalogo.js`. Lâmpada, brilho, vapor e objeto solto passam pelas funções de `mundo/pose.js`, que levam tudo para o lugar e o giro certos.

Peça com sorteio (carvão, entulho, prédios ao longe) começa com `semeia(...)`: assim, mudar uma não muda as outras.

## Refazer os modelos

Os soldados, as mãos e as armas são gerados por scripts em `blender/`, com o módulo `bpy` do Blender 5.3 em Python. Os corpos partem da malha do MakeHuman, que não está no repositório: aponte `blender/makehuman` para a pasta `makehuman` do [projeto](https://github.com/makehumancommunity/makehuman).

O cabelo é maciço, sem fios: `blender/cabelo.py` monta uma calota lisa e mechas em bloco, uma função por classe (`cab_fuzileiro`, `cab_batedora`...). Para ver a forma sem assar nada, `python cabs6.py top`; para ver já com a textura, `python prova.py cab_top`. Mudou a forma do cabelo, refaça as doze partes que dividem a mesma metade do atlas: `so=` com todos os `cab_*` e `kit_*`.

```sh
cd blender
python3 grava.py           # anota em armas.json as peças e os pivôs das fichas de src/armas/fichas/
python encaixe.py          # acusa peça solta: o que não encosta em nada do resto da arma
python armas.py todas      # as 15 armas; `teste rifle` assa em 512 px, `ver rifle` só fotografa, `blend rifle` grava .blend e .glb com os pivôs
python armas.py miras
python maos.py
python assa.py             # os seis soldados
python prova.py cab_top    # prova rápida de uma cabeça ou peça, antes do cálculo completo
python3 empacota.py        # grava malhas e texturas em publico/ e os índices em src/dados/
python assa.py so=cab_top,tronco && python3 empacota.py junta cab_top tronco   # refaz só alguns módulos, se a forma não mudou
python3 empacota.py maos
python3 empacota.py arma rifle smg   # e as demais
python3 empacota.py armas3p          # armas na mão dos soldados
```

Os cálculos levam cerca de uma hora e meia em dois núcleos. O empacotador usa numpy, Pillow e scipy.

## Armas

Cada arma é uma ficha em `src/armas/fichas/<arma>.ts`, registrada com `ficha(id, {...})`. O resto do jogo não pergunta o nome da arma, e sim o que está na ficha. Cada campo está explicado na interface `Ficha`, em `src/armas/ficha.ts`, e o editor mostra a explicação ao passar o mouse; os números de combate ficam à parte, em `W` (`src/regras/armas.ts`).

**Forma.** `forma({corpo, mira, pente...}, pivôs)` desenha com a `Forja`, em metros, com o punho na origem e o cano para −z. O Blender refaz as mesmas peças: `blender/usinagem.py` chanfra, aparafusa e esculpe a madeira, uma função por operação, e `armas.py` assa. Se `armas.json` não muda, não há o que assar de novo.

**Pivôs.** Na cena e no Blender, as peças que se movem ficam penduradas em nós com nome fixo:

| Pivô                                                                                     | O que é                                                                                                                 |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `pivot_root`                                                                             | Origem, na empunhadura                                                                                                  |
| `pivot_muzzle`                                                                           | Boca do cano: clarão, fumaça, bala                                                                                      |
| `pivot_iron_sight`                                                                       | Ponto da linha de visada que fica no eixo da câmera ao mirar; `recuo` é a distância do olho                             |
| `pivot_mag`                                                                              | Pente, tambor ou cartucho; `pega` é onde a mão o segura                                                                 |
| `pivot_bolt`                                                                             | Ferrolho, cão, alavanca ou manivela; `pega`, `curso` e `mao`                                                            |
| `pivot_trigger`                                                                          | Pino do gatilho                                                                                                         |
| `pivot_eject`                                                                            | Saída da cápsula ou do vapor                                                                                            |
| `pivot_hand_R`, `pivot_hand_L`                                                           | Apoio das mãos                                                                                                          |
| `pivot_coil`, `pivot_gauge`, `pivot_rail`, `pivot_hinge`, `pivot_breech`, `pivot_hammer` | Conforme a arma: peça rotativa, ponteiro, trilho de mira, dobradiça dos canos, culatra ou braço do tambor, cão separado |

Para ver sem assar: `python3 testes/perfis.py rifle`, `python3 testes/visada.py` e `python3 testes/recargas.py rifle rec simples claro`.

### Arma nova, desenhada com a Forja

1. Em `src/regras/armas.ts`, acrescente o id em `IdPrimaria` ou `IdSecundaria`, a linha em `CRUAS`, e o id em `PRIM` ou `SEC` e em `MIRAS_DE`. Se o ferrolho se move entre os tiros, `ciclo: 1`; se a arma abre para recarregar, `abre: 1`.
2. Copie a ficha mais parecida para `src/armas/fichas/<id>.ts`, acrescente a linha dela em `todas.js`, ao lado, e mude pivôs, `forma` e animação. O que faltar, o editor sublinha. Em `src/dados/armas.json`, acrescente o id em `atlas`, antes de `miras`: esta é a única linha de `dados/` que se escreve à mão.
3. Gere e confira:

```sh
cd blender
python3 grava.py && python encaixe.py <id> && python armas.py <id> && python armas.py miras
python3 empacota.py arma <id> && python3 empacota.py armas3p
cd .. && python3 testes/contrato.py <id>
```

`armas.py miras` só é preciso se `blender/out/` ainda não tiver as outras armas assadas: o atlas dos soldados junta todas.

### Arma nova, a partir de uma malha `.glb` ou `.blend`

O importador acerta escala, orientação e origem, joga fora os materiais da base, troca pela paleta do jogo, prende as sub-malhas aos pivôs e põe componentes da `Forja` por cima. `blender/receitas/exemplo.py` é uma receita comentada, com uma base de blocos feita de propósito fora do padrão; ela não está no jogo.

```sh
cd blender
python importa.py lista base.glb               # objetos, materiais e medidas da base
cp receitas/exemplo.py receitas/<id>.py        # escreva a receita: frente, cima, comprimento, punho, materiais, pecas, pivos, enxertos
python importa.py receitas/<id>.py foto        # confere o contrato, escreve receitas/<id>.ts e a foto a_<id>.png
python3 ../testes/contrato.py                  # testa também as fichas que estão em receitas/
cp receitas/<id>.ts ../src/armas/fichas/       # siga os passos acima, do 1 ao 3
```

A base pode ser `.glb`, `.gltf` ou `.blend`. Arquivos com compressão Draco ou Meshopt não abrem no módulo `bpy` do pip: exporte sem compressão. Confira a licença da base antes de publicar.

## Mexer nas animações

**Soldados.** `blender/ossos.py` define o esqueleto de 17 ossos e como o peso da malha se divide entre eles; `blender/anima.py` gera os clipes (parado, mira, agachado, 13 ciclos de marcha, pulo, quatro recargas, arremesso e seis mortes). Nenhum dos dois exige assar textura de novo:

```sh
cd blender
python anima.py                              # refaz os clipes, confere o contato dos pés e grava out/anima.blend
python anima.py folha and_f cor_f morre_tras # desenha os quadros em boneco de palitos, em out/folha.png
python3 empacota.py anima                    # grava publico/animacoes.png e src/dados/soldados.json
```

Uma marcha é uma linha de números: velocidade, passada, fração do ciclo com o pé no chão, direção, altura do pé, oscilação do quadril e inclinação do tronco. Uma morte é uma tabela de quadros-chave; o script levanta o corpo onde ele atravessaria o chão. `out/anima.blend` traz o esqueleto com todos os clipes como ações, para estudar no Blender. Editar ali não volta para o jogo: a fonte é o `anima.py`.

No jogo, `Man.step` mistura os clipes pela velocidade real, acerta o ritmo do passo para ela, prende cada pé no ponto em que apoiou e soma por cima a mira, a inclinação da curva, o coice e a reação ao tiro. `Man.die` escolhe a queda pelo lado do golpe e pelo espaço livre em volta.

**Primeira pessoa.** A pose da arma é a soma das camadas de `CAMADAS`, em `src/jogador/camadas.js`: `base` (quadril e mira), `postura` (corrida, guardar), `passo`, `giro` (atraso ao virar), `inercia` (arrancar, pular, cair), `coice` e `acao` (recarga, inspeção, saque). Cada uma escreve só no próprio vetor. Para olhar uma de cada vez, no console dos testes: `D.vm.mudas = new Set(['coice', 'passo'])`.

A ficha dá o peso de cada arma: `recuo`, `mira.salto`, `balanco` e `mec`, que escolhe como o ferrolho se move. A recarga é `[tipo, opções]`, com as fábricas em `src/armas/trilhas.js`; o que é só de uma arma, como a alavanca da Repeater, fica na ficha dela. Cada linha de uma trilha é um instante de 0 a 1, e a curva passa por todos sem parar neles. `fases` dá nome aos estágios (destrava, retira, insere, trava, arma, guarda), e o teste de contrato confere um por um. Nada disso muda combate: dano, cadência, dispersão e tempos estão em `W`.

Os dedos têm quatro formas feitas em `blender/maos.py`: aberta, indicador fora do gatilho, pinça e concha.

## Recalcular a luz

A sombra de contato, a luz que rebate e a de cada lâmpada são calculadas fora do jogo e gravadas em três imagens por mapa, `publico/luz-<mapa>-*`. Mexeu numa parede ou numa lâmpada:

```sh
npm run luz                     # só os mapas em que algo mudou
npm run luz -- campo-de-tiro    # esse, de qualquer jeito
npm run luz -- --raios 3        # menos grão, três vezes mais tempo
```

Leva de três a dez minutos por mapa. Precisa de `g++`, numpy, Pillow e dos testes instalados, porque a geometria é exportada pelo próprio jogo. O jogo reconhece a luz velha por uma assinatura das paredes e das lâmpadas (`src/dados/luz.json`), passa a usar uma luz simples e avisa no console. Adereço pequeno não entra na assinatura: se um novo fizer falta na sombra, passe o nome do mapa.

## Refazer os sons

Os 182 arquivos de `publico/sons/` saem de um script. Ele baixa do GitHub gravações CC0 em versões fixas (armas de fogo reais, ferramentas, metal, máquinas), soma camadas de síntese física e grava em `.ogg`:

```sh
python3 sons/gera.py             # todos, em uns três minutos; na primeira vez baixa cerca de 300 MB em ~/.cache/vaporized-sons
python3 sons/gera.py rifle boom  # só alguns
```

Cada linha de `R` em `sons/gera.py` é um som: a receita de cada variação e o volume final em dB. O script também atualiza a tabela `src/dados/sons.json`, que diz quantas variações existem e o ganho de cada som. Pede `git`, `ffmpeg` com libvorbis, numpy e scipy.

Para ouvir um por um, ou comparar com a síntese antiga: menu dev, aba **Som**. Para pôr uma gravação sua, troque o arquivo em `publico/sons/` mantendo o nome.

## Testar

**Regras, no Node.** Partidas inteiras, dano, cadência, recarga, séries, movimento e mapas, sem navegador e em menos de um minuto. É o que rodar enquanto se mexe em `src/regras/`:

```sh
npm run regras
node --test testes/regras/armas.test.ts   # um arquivo só
```

Eles jogam nos mesmos arquivos de mapa que o jogo. `mapas.test.ts` confere se todo lugar de nascer alcança os outros e se a colisão de cada peça gira junto com ela.

**O jogo, no Chrome.** Os outros testes abrem o jogo com o Playwright. Não precisam de servidor nem de build: a página roda os módulos de `src/` direto do disco, e um erro aponta o arquivo e a linha.

```sh
pip install -r testes/requirements.txt   # uma vez, além do npm install
npm run build && python3 testes/todos.py # os que reprovam sozinhos, uns dez minutos
```

Reprovam sozinhos, e rodam no GitHub a cada push (`.github/workflows/conferir.yml`):

| Teste                                                  | O que confere                                                                      |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `construido.py`                                        | O resultado do build abre, começa uma partida e anda                               |
| `contrato.py`                                          | As 15 armas: pivôs, mira alinhada, recarga completa e volta ao repouso             |
| `partidas.py`                                          | Partidas inteiras entre autômatos, sem erro e sem ninguém fora do mapa             |
| `passo_fixo.py`                                        | De 20 a 240 quadros por segundo: a mesma partida, movimento liso e mira sem atraso |
| `mapas.py`                                             | Cada mapa monta inteiro e com a luz em dia; ir de um a outro não deixa sobra       |
| `pausa_e_revanche.py`, `dev_teclado.py`, `dev_abas.py` | Jogar, pausar, acabar e jogar de novo; o menu dev inteiro                          |
| `encontros.py`                                         | Engrenagem que gira por dentro de outra peça e cano que termina no ar              |
| `vazados.py`                                           | Teto, abajur ou cano que some quando visto por dentro                              |

Qualquer teste falha se a página der erro de JavaScript. Os outros gravam imagens em `testes/saida/` ou imprimem medidas, para olhar:

```sh
python3 testes/rostos.py             # as seis cabeças de perto
python3 testes/animacoes.py          # tiras das animações dos soldados; com `mede`, o deslize do pé no apoio
python3 testes/recargas.py rifle rec ins saq   # tiras em primeira pessoa: recarga, inspeção, saque, tiro, corrida
python3 testes/perfis.py rifle smg   # armas de lado, de cima e de trás
python3 testes/visada.py             # mira de ferro de cada arma, como o jogador vê
python3 testes/pulos.py              # quanto do pé entra no chão em pulos e quedas, a 60, 30 e 20 quadros
python3 testes/quedas.py             # 400 mortes pelo mapa: quanto do corpo atravessa parede ou chão
python3 testes/lugares.py            # fotos de pontos fixos do mapa
python3 testes/cantos.py             # portas, túneis, becos e veículos do mapa
python3 testes/arte.py cena cena.png # arte estilizada desligada e ligada, lado a lado (ou: rosto)
python3 testes/coplanares.py         # faces sobrepostas, que piscam ao andar
BPY=python python3 testes/montagem.py   # tudo o que está desencostado, com a linha do fonte; BPY é o Python que tem o bpy
python3 testes/som.py                # sons: referências, decodificação, emenda dos loops e reserva
python3 testes/custo.py              # tempo de carga e custo por quadro
```

`JOGO=/outra/copia python3 testes/custo.py` roda o mesmo teste em outra cópia do repositório, para comparar duas versões. `MAPA=campo-de-tiro python3 testes/encontros.py` roda em outro mapa.

Se o Chrome não estiver em `/usr/bin/google-chrome`, informe o caminho na variável `CHROME`.

## Créditos

- [three.js](https://threejs.org) 0.170 (MIT)
- Malha humana do MakeHuman (CC0)
- Sons: The Free Firearm Sound Library, Kenney, rubberduck e Ben Burnes (CC0), lista completa em `sons/CREDITOS.md`
- Fontes League Gothic e Libre Franklin (SIL Open Font License)
