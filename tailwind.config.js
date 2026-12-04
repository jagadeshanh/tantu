// Colors are CSS variables (see input.css) so one class like `bg-panel` works in both light and dark mode.
const c = (n) => `rgb(var(--c-${n}) / <alpha-value>)`;
module.exports = {
  darkMode: 'class',
  content: ['./src/renderer/**/*.{html,js}'],
  theme: {
    extend: {
      colors: { bg: c('bg'), panel: c('panel'), elevated: c('elevated'), line: c('line'), ink: c('ink'), muted: c('muted'), accent: c('accent'), ok: c('ok'), err: c('err') },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: { soft: '0 1px 2px rgb(0 0 0 / .06), 0 24px 48px -12px rgb(0 0 0 / .35)' },
    },
  },
};
