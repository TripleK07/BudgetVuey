module.exports = {
  root: true,
  env: {
    browser: true,
    es2022: true,
    node: true,
  },
  extends: [
    '@antfu/eslint-config-vue',
    './.eslintrc-auto-import.json',
  ],
  ignorePatterns: [
    'dist',
    'node_modules',
    'public',
    'src/@iconify/icons-bundle.js',
    '*.d.ts',
  ],
  rules: {
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    'no-alert': 'warn',
  },
}
