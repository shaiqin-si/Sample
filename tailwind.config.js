export default {
  content: ['./index.html', './src/portal/**/*.{ts,tsx}', './src/main.tsx'],
  theme: { extend: {
    colors: {
      brand: { 50: '#e9f8f5', 100: '#cdeee7', 200: '#9fdccf', 400: '#3fbfa6', 500: '#1fa98e', 600: '#168a75', 700: '#146e5f', deep: '#0b4a41' },
      canvas: '#eaf0f5', page: '#f4f7fa', panel: '#f6f9fb', line: '#dbe3ea',
      ink: '#1e2b3a', soft: '#3b4a5a', muted: '#5b6b7c', ok: '#22a06b', warn: '#f59e0b', bad: '#d64545', navy: '#10263f'
    },
    fontFamily: { sans: ['Nunito Variable', 'sans-serif'], display: ['Space Grotesk Variable', 'sans-serif'] }
  } }
}
