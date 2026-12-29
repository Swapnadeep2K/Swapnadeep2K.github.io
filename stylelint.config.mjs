/**
 * Stylelint configuration.
 *
 * Rules turned off or adjusted here conflict with deliberate patterns in css/styles.css:
 * - no-descending-specificity compares selectors from unrelated components (for example
 *   `.mobile-nav a:hover` and `.footer-links a`) that never match the same element.
 * - value-keyword-case keeps font family names in their conventional casing.
 */
/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-standard'],
  rules: {
    'no-descending-specificity': null,
    'value-keyword-case': [
      'lower',
      {
        ignoreProperties: ['font-family', '/^--font-/'],
      },
    ],
  },
};
