import js from '@eslint/js';
import globals from 'globals';

export default [
  {ignores: ['jogo/', 'publico/', 'testes/saida/', '**/node_modules/']},
  js.configs.recommended,
  {
    languageOptions: {ecmaVersion: 'latest', sourceType: 'module', globals: globals.browser},
    rules: {
      'no-unused-vars': ['error', {args: 'none', caughtErrors: 'none'}],
      'prefer-const': ['error', {destructuring: 'all'}],
      'no-var': 'error',
      eqeqeq: 'error',
    },
  },
  {files: ['*.config.js'], languageOptions: {globals: globals.node}},
];
