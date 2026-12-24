/* Lint rules: the recommended sets for JavaScript, TypeScript and Vue. The layout of templates is left to the author. */
import js from '@eslint/js';
import vue from 'eslint-plugin-vue';
import tseslint from 'typescript-eslint';

const globals = Object.fromEntries(['process', 'console', 'URL', 'document', 'window', 'navigator', 'history', 'dispatchEvent', 'CustomEvent', 'Event', 'location', 'localStorage', 'getComputedStyle', 'innerWidth', 'scrollTo', 'fetch', 'performance', 'PerformanceObserver'].map((name) => [name, 'readonly']));

export default tseslint.config(
  js.configs.recommended,
  tseslint.configs.recommended,
  vue.configs['flat/essential'],
  { files: ['src/**/*.vue'], languageOptions: { parserOptions: { parser: tseslint.parser } }, rules: { 'no-undef': 'off' } },
  { files: ['scripts/**/*.mjs'], languageOptions: { globals } },
  { rules: { '@typescript-eslint/no-unused-expressions': ['error', { allowTernary: true, allowShortCircuit: true }] } },
);
