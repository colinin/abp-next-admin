import { defineConfig } from 'oxfmt'

const generatedOutputs = [
  '.tmp',
  'dist',
  'packages/*/dist',
  'unpackage',
  'coverage',
  'app/src/types',
  'app/src/pages.json',
  'app/src/manifest.json',
  'app/src/static/**',
  'pnpm-lock.yaml',
]

export default defineConfig({
  printWidth: 100,
  tabWidth: 2,
  useTabs: false,
  semi: false,
  singleQuote: true,
  jsxSingleQuote: false,
  quoteProps: 'as-needed',
  trailingComma: 'all',
  bracketSpacing: true,
  bracketSameLine: false,
  arrowParens: 'always',
  proseWrap: 'preserve',
  htmlWhitespaceSensitivity: 'css',
  endOfLine: 'lf',
  insertFinalNewline: true,
  sortImports: false,
  sortPackageJson: false,
  ignorePatterns: ['node_modules', ...generatedOutputs],
  overrides: [
    {
      files: ['*.json', '**/*.json', '*.jsonc', '**/*.jsonc'],
      options: {
        quoteProps: 'preserve',
        singleQuote: false,
        trailingComma: 'none',
      },
    },
  ],
})
