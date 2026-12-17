import antfu from '@antfu/eslint-config'

const config: any = antfu(
  {
    vue: true,
    typescript: true,
    ignores: [
      '**/index.html',
      '**/*.js',
      '**/*.md',
      'apps/mobile/src/manifest.json',
      'apps/mobile/src/pages.json',
      '**/uni_modules/**',
      'apps/mobile/src/static/**',
      'apps/mobile/unpackage/**',
      'HBuilder-Integrate-AS/**',
      'apps/PC/src/assets/**',
      'apps/PC/public/**',
      'apps/PC/src/views/alerts/components/richText.ts',
      '.cursor/**'
    ],
    formatters: {
      /**
       * Format CSS, LESS, SCSS files, also the `<style>` blocks in Vue
       * By default uses Prettier
       */
      css: true,
      /**
       * Format HTML files
       * By default uses Prettier
       */
      html: true,
      /**
       * Format Markdown files
       * Supports Prettier and dprint
       * By default uses Prettier
       */
      markdown: 'prettier'
    }
  },
  {
    rules: {
      'vue/valid-v-slot': ['error', { allowModifiers: true }],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'style/comma-dangle': ['error', 'never'],
      'style/brace-style': ['error', '1tbs', { allowSingleLine: true }],
      'style/arrow-parens': ['error', 'as-needed'],
      'array-callback-return': 'off',
      'style/no-trailing-spaces': ['error', { skipBlankLines: true, ignoreComments: true }],
      'antfu/if-newline': 'off',
      'regexp/strict': 'off',
      'node/prefer-global/process': 'warn',
      'jsdoc/require-returns-check': 'off',
      'unused-imports/no-unused-vars': 'off',
      'no-template-curly-in-string': 'off',
      'import/no-mutable-exports': 'off',
      'ts/prefer-literal-enum-member': 'off'
    }
  }
)

export default config
