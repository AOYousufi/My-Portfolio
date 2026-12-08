import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Preload the Latin subset of the Archivo variable font. Every page uses it,
// and preloading stops text from reflowing (layout shift) when it swaps in.
// The file name is fingerprinted at build time, so it is looked up here.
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

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), preloadPrimaryFont()],
})
