import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/manrope'
import './styles/global.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
window.__htInstall = null
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__htInstall = e; window.dispatchEvent(new Event('ht-install')) })
createRoot(document.getElementById('root')).render(<ErrorBoundary><App /></ErrorBoundary>)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}) })
}
