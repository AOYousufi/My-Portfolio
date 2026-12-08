import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function preloadPrimaryFont() {
  return {
    name: 'preload-primary-font',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        const font = Object.keys(bundle ?? {}).find((file) =>
          /archivo-latin-wdth-normal-[\w-]+\.woff2$/.test(file)
        )
        if (!font) return html
        return [{
          tag: 'link',
          attrs: { rel: 'preload', href: `/${font}`, as: 'font', type: 'font/woff2', crossorigin: '' },
          injectTo: 'head',
        }]
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), preloadPrimaryFont()],
  build: {
    assetsInlineLimit: (filePath) => (filePath.endsWith('.webp') ? false : undefined),
  },
})
