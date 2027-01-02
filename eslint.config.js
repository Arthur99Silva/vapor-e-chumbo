import js from '@eslint/js';
import globals from 'globals';
import ts from 'typescript-eslint';

// As regras da partida rodam sem navegador: nos testes, no Node, e um dia talvez num servidor.
// Por isso src/regras só conhece a si mesma, os mapas (src/mapas, que são dados) e as contas de src/nucleo; o resto do jogo ouve os
// eventos que ela emite.
const PROIBIDO = {
  document: 'quem mexe na página é ui/',
  window: 'quem mexe na página é ui/',
  setTimeout: 'use daqui(), de agenda.ts, que respeita a pausa e a câmera lenta',
  setInterval: 'use daqui(), de agenda.ts',
  performance: 'o relógio da partida é G.t',
  Date: 'o relógio da partida é G.t',
  localStorage: 'quem guarda é ui/opcoes.js',
};

export default [
  {ignores: ['jogo/', 'publico/', 'testes/saida/', '**/node_modules/']},
  js.configs.recommended,
  ...ts.configs.recommended.map(c => ({...c, files: ['**/*.ts']})),
  {
    languageOptions: {ecmaVersion: 'latest', sourceType: 'module', globals: globals.browser},
    rules: {
      'no-unused-vars': ['error', {args: 'none', caughtErrors: 'none'}],
      'prefer-const': ['error', {destructuring: 'all'}],
      'no-var': 'error',
      eqeqeq: 'error',
    },
  },
  {
    files: ['**/*.ts'],
    rules: {
      'no-unused-vars': 'off', // tsc já confere
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/consistent-type-imports': ['error', {fixStyle: 'inline-type-imports'}],
    },
  },
  {
    files: ['src/regras/**', 'src/mapas/**', 'src/nucleo/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^(?!three$|\\./|\\.\\./(nucleo|mapas|regras)/|\\.\\./[\\w-]+\\.ts$)',
              message: 'As regras não importam desenho, som nem tela: emita um evento (regras/eventos.ts).',
            },
            {regex: 'nucleo/(acaso|dom)', message: 'As regras sorteiam com dado(), de regras/dado.ts.'},
          ],
        },
      ],
      'no-restricted-globals': ['error', ...Object.entries(PROIBIDO).map(([name, message]) => ({name, message}))],
      'no-restricted-properties': [
        'error',
        {object: 'Math', property: 'random', message: 'As regras sorteiam com dado(), de regras/dado.ts.'},
      ],
    },
  },
  {files: ['src/nucleo/acaso.ts'], rules: {'no-restricted-properties': 'off'}},
  {files: ['*.config.js', 'testes/**'], languageOptions: {globals: globals.node}},
];
