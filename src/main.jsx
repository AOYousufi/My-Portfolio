import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Self-hosted fonts: no third-party font request, and the browser only
// downloads the unicode ranges a page actually uses.
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource/fragment-mono/latin-400.css'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
