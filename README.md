# Vapor e Chumbo

FPS steampunk de navegador: mata-mata em equipe, 6 contra 6, contra autômatos. Seis classes, quinze armas, seis séries de abates e um menu dev.

## Rodar

O jogo está pronto em `jogo/`. Ele carrega modelos e texturas por `fetch`, então precisa de um servidor local; abrir o arquivo direto não funciona.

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
| `10-base.js` | Utilidades, texturas procedurais e materiais |
| `20-armas.js` | Dados do arsenal, modelos e animações das armas |
| `25-miras.js` | Miras e lunetas |
| `28-luz.js` | Luz pré-calculada nos shaders |
| `30-mapa.js` | Cenário, colisão e malha de navegação |
| `35-detalhes.js` | Válvulas, engrenagens e outros detalhes do mapa |
| `40-efeitos.js` | Partículas e som |
| `48-soldados.js` | Carga dos modelos do Blender e esqueleto |
| `50-atores.js` | Soldados, partida, dano e comportamento dos autômatos |
| `60-series.js` | Jogador e séries de abates |
| `70-hud.js` | Interface e opções salvas |
| `75-dev.js` | Menu dev |
| `80-jogo.js` | Partida, entrada e laço principal |

## Refazer os modelos

Os soldados, as mãos e as armas são gerados por scripts em `blender/`, com o módulo `bpy` do Blender 5.3 em Python. Os corpos partem da malha do MakeHuman, que não está no repositório: aponte `blender/makehuman` para a pasta `makehuman` do [projeto](https://github.com/makehumancommunity/makehuman).

```sh
cd blender
python armas.py todas      # as 15 armas
python armas.py miras
python maos.py
python assa.py             # os seis soldados
python3 empacota.py        # grava malhas e texturas em jogo/
python3 empacota.py maos
python3 empacota.py arma rifle smg   # e as demais
python3 empacota.py armas3p          # armas na mão dos soldados
sh ../build.sh
```

Os cálculos levam cerca de uma hora e meia em dois núcleos. O empacotador usa numpy, Pillow e scipy.

## Recalcular a luz

Sempre que a geometria do cenário mudar:

```sh
sh luz/calcula.sh
```

Precisa de `g++` com OpenMP e dos testes instalados, porque a geometria é exportada pelo próprio jogo.

## Testar

Os testes abrem o jogo no Chrome com o Playwright e gravam as imagens em `testes/saida/`.

```sh
cd testes && npm install && pip install playwright && cd ..
python3 testes/partidas.py           # quatro partidas completas
python3 testes/dev_teclado.py        # teclado e mouse do menu dev
```

Se o Chrome não estiver em `/usr/bin/google-chrome`, informe o caminho na variável `CHROME`.

## Créditos

- [three.js](https://threejs.org) 0.170 (MIT)
- Malha humana do MakeHuman (CC0)
- Fontes League Gothic e Libre Franklin (SIL Open Font License)
