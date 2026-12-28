/** Prettier formats; ESLint lints (config/eslint ends with eslint-config-prettier). */

/** @type {import("prettier").Config} */
export default {
  singleQuote: true,
  semi: false,
  trailingComma: 'es5',
  printWidth: 100,
  tabWidth: 2,
  useTabs: false,
  arrowParens: 'avoid',
  bracketSpacing: true,

  // No import-sorting plugin: it reorders side-effect CSS imports and changes
  // the cascade.
  plugins: ['prettier-plugin-tailwindcss'],
}
