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
    // Preserve Vuetify's namespaced click events.
    'vue/custom-event-name-casing': ['error', 'camelCase', { ignores: ['click:clear', 'click:notification'] }],
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    'no-alert': 'warn',
  },
}
