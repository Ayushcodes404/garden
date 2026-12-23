import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build:single` -> one self-contained HTML file (font inlined)
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  preview: {
    // Render provides the service's exact public host at runtime; explicitly
    // allow it so Vite preview serves the site without opening host checks up.
    allowedHosts: process.env.RENDER_EXTERNAL_HOSTNAME ? [process.env.RENDER_EXTERNAL_HOSTNAME] : [],
  },
  build: { assetsInlineLimit: mode === 'single' ? 100_000_000 : 4096 },
}))
