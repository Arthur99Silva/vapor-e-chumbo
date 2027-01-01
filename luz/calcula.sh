#!/bin/sh
# Recalcula a luz do cenário: exporta a geometria pelo jogo, traça os raios e grava os mapas em jogo/.
# Uso: sh luz/calcula.sh [quantidade de raios por ponto]
set -e
cd "$(dirname "$0")"
g++ -O3 -march=native -fopenmp luz.cpp -o luz # sem -ffast-math: em alguns processadores ele gera valores inválidos
python3 exporta.py
./luz "${1:-1}"
python3 empacota.py
sh ../build.sh
