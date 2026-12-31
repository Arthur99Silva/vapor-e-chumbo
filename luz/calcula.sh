#!/bin/sh
# Recalcula a luz do cenário: exporta a geometria pelo jogo, traça os raios e grava os mapas em jogo/.
# Uso: sh luz/calcula.sh [quantidade de raios por ponto]
set -e
cd "$(dirname "$0")"
[ -x luz ] && [ luz -nt luz.cpp ] || g++ -O3 -march=native -ffast-math -fopenmp luz.cpp -o luz
python3 exporta.py
./luz "$1"
python3 empacota.py
sh ../build.sh
