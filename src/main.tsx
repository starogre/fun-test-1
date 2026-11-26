import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { App } from './App'
import { applyTokens } from './design/tokens'
import { PrefsProvider } from './design/prefs'
import { PaletteProvider } from './components/Palette'
import { ToastProvider } from './components/ui'
import './index.css'

applyTokens()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <PrefsProvider>
        <ToastProvider>
          <PaletteProvider>
            <App />
          </PaletteProvider>
        </ToastProvider>
      </PrefsProvider>
    </HashRouter>
  </React.StrictMode>,
)
