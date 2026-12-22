'use strict';

const environments = {
  console: 'readonly',
  document: 'readonly',
  Image: 'readonly',
  Option: 'readonly',
  Blob: 'readonly',
  URL: 'readonly',
  module: 'readonly',
  require: 'readonly',
  setInterval: 'readonly',
  clearInterval: 'readonly',
  setTimeout: 'readonly'
};

const jestGlobals = {
  beforeEach: 'readonly',
  afterEach: 'readonly',
  expect: 'readonly',
  test: 'readonly',
  jest: 'readonly'
};

const gameGlobals = {
  Warrior: 'readonly',
  Archer: 'readonly',
  Mage: 'readonly',
  Dwarf: 'readonly',
  Crossbowman: 'readonly',
  Demiurge: 'readonly',
  Arm: 'readonly',
  runBattle: 'readonly',
  createRandom: 'readonly',
  formatValue: 'readonly'
};

module.exports = [
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: environments
    },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': 'error',
      'no-tabs': 'error',
      'no-trailing-spaces': 'error',
      'no-unreachable': 'error',
      'no-dupe-class-members': 'error',
      'no-new-object': 'error',
      'space-infix-ops': 'error',
      'space-before-blocks': 'error',
      'keyword-spacing': 'error',
      'key-spacing': 'error',
      'comma-spacing': 'error',
      'brace-style': 'error',
      'spaced-comment': 'error',
      'func-call-spacing': 'error',
      'object-property-newline': 'error',
      camelcase: 'error',
      curly: 'error',
      indent: ['error', 2],
      quotes: ['error', 'single'],
      semi: ['error', 'always']
    }
  },
  {
    files: ['tests/*.js'],
    languageOptions: { globals: jestGlobals }
  },
  {
    files: ['web/*.js'],
    languageOptions: { globals: gameGlobals }
  }
];
