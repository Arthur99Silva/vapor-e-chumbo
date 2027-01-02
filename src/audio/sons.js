// Tabela das gravações. O .json é escrito por sons/gera.py.
import SONS from '../dados/sons.json' with {type: 'json'};

/* Gravações em sons/<nome>-<n>.ogg, montadas por sons/gera.py (fontes CC0 e síntese física; créditos em sons/CREDITOS.md).
   SONS: nome: [variações, ganho]. O ganho leva cada som ao volume certo na mixagem quando snd() pede volume 1.
   Se um arquivo faltar, não abrir ou o navegador não ler .ogg, aquele som cai na síntese antiga (SFX, em sintese.js). */
export {SONS};
