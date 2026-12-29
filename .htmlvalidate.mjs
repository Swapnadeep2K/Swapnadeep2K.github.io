/**
 * html-validate configuration.
 *
 * Rules turned off or adjusted here conflict with deliberate patterns in the pages:
 * - no-inline-style: page headers and CTAs set one-off spacing with inline styles that use the
 *   shared spacing tokens.
 * - long-title: article titles are editorial; search engines truncate long titles rather than
 *   penalizing them.
 * - prefer-native-element: scrollable tables use the accessible `<div role="region" tabindex="0">`
 *   pattern, which a <section> would not improve.
 */
/** @type {import('html-validate').ConfigData} */
export default {
  root: true,
  extends: ['html-validate:recommended'],
  rules: {
    'no-inline-style': 'off',
    'long-title': 'off',
    'prefer-native-element': ['error', { exclude: ['region'] }],
  },
};
