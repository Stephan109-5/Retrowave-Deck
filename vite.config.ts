import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * GitHub Pages serves this project from a sub-path:
 *   https://<owner>.github.io/Retrowave-Deck/
 * `npm run build:pages` uses mode "pages" for that base; every other command
 * stays at the site root for local development and `vite preview`.
 */
const REPO = 'Retrowave-Deck'

export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? `/${REPO}/` : '/',
  plugins: [react()],
}))
