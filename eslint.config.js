// @ts-check
const eslint = require('@eslint/js');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
// Provides the CSS language and rules used to lint the extracted styles
const css = require('@eslint/css').default;

const processor = angular.createProcessor({
  inlineStyles: { inlineStyleLanguage: 'css' },
});

module.exports = tseslint.config(
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommended,
      ...angular.configs.tsRecommended,
    ],
    processor,
  },
  {
    files: ['**/*.html'],
    extends: [
      ...angular.configs.templateRecommended,
      ...angular.configs.templateAccessibility,
    ],
    processor,
  },
  {
    // Applies to your stylesheets AND the extracted inline styles
    files: ['**/*.css'],
    plugins: { css },
    language: 'css/css',
    rules: {
      'css/no-empty-blocks': 'error',
      'css/no-invalid-properties': 'error',
    },
  },
);
