import { defineConfig } from 'oxlint'

const ignoredPaths = [
  '**/node_modules/**',
  '**/.tmp/**',
  '**/dist/**',
  '**/unpackage/**',
  '**/coverage/**',
  'pnpm-lock.yaml',
  'app/src/pages.json',
  'app/src/manifest.json',
  'app/src/types/**',
]

export default defineConfig({
  categories: {
    correctness: 'error',
    suspicious: 'warn',
  },
  plugins: ['eslint', 'import', 'node', 'oxc', 'typescript', 'unicorn', 'vitest', 'vue'],
  env: {
    browser: true,
    es2024: true,
    node: true,
    vitest: true,
  },
  globals: {
    uni: 'readonly',
    plus: 'readonly',
    wx: 'readonly',
    getApp: 'readonly',
    getCurrentPages: 'readonly',
  },
  options: {
    typeAware: true,
    denyWarnings: true,
    reportUnusedDisableDirectives: 'warn',
  },
  ignorePatterns: ignoredPaths,
  rules: {
    'no-console': 'off',
    eqeqeq: ['error', 'always'],
    'no-var': 'error',
    'prefer-const': ['error', { destructuring: 'all', ignoreReadBeforeAssign: true }],
    'no-alert': 'error',
    'no-debugger': 'error',
    'no-eval': 'error',
    'no-new-func': 'error',
    'no-template-curly-in-string': 'error',
    'no-unused-expressions': [
      'error',
      { allowShortCircuit: true, allowTaggedTemplates: true, allowTernary: true },
    ],
    'no-void': ['error', { allowAsStatement: true }],
    'eslint/no-unused-vars': [
      'error',
      { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'all' },
    ],
    // reflect-metadata 与样式入口是协议要求的副作用导入。
    'import/no-unassigned-import': [
      'error',
      { allow: ['reflect-metadata', 'virtual:uno.css', '**/*.css', '**/*.scss'] },
    ],
    'typescript/ban-ts-comment': 'error',
    'typescript/no-empty-object-type': 'error',
    'typescript/no-explicit-any': 'off',
    'typescript/no-non-null-assertion': 'error',
    'typescript/no-require-imports': 'error',
    'typescript/no-this-alias': 'error',
    'typescript/no-unsafe-function-type': 'error',
    'typescript/no-wrapper-object-types': 'error',
    'typescript/prefer-as-const': 'error',
    'typescript/no-redundant-type-constituents': 'error',
    'typescript/no-unnecessary-template-expression': 'error',
    'typescript/no-unnecessary-type-assertion': 'error',
    // AbpStorage.read<T>() 等 API 有意把调用方类型作为唯一类型参数。
    'typescript/no-unnecessary-type-parameters': 'off',
    'typescript/await-thenable': 'error',
    'typescript/no-floating-promises': 'error',
    'typescript/restrict-template-expressions': 'error',
    'unicorn/prefer-node-protocol': 'error',
    'vue/no-reserved-component-names': 'off',
  },
})
