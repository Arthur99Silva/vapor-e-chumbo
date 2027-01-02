import {defineConfig} from 'vite';

// Módulo que importa em círculo quebra a ordem de carga: o build para e mostra o caminho.
function semCirculo(aviso) {
  if (aviso.code === 'CIRCULAR_DEPENDENCY') throw new Error(aviso.message);
  console.warn(aviso.message);
}

export default defineConfig({
  base: './', // o resultado roda de qualquer pasta
  publicDir: 'publico', // malhas, texturas e sons: copiados como estão
  build: {
    outDir: 'jogo',
    emptyOutDir: true,
    target: 'es2022',
    chunkSizeWarningLimit: 1600, // o three.js vai junto
    rolldownOptions: {checks: {circularDependency: true}, onwarn: semCirculo},
  },
});
