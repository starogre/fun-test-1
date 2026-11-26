import React from 'react'
import ReactDOM from 'react-dom/client'
import { applyTokens } from '../design/tokens'
import { PrefsProvider } from '../design/prefs'
import { ReelPage } from './Reel'
import '../index.css'

applyTokens()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PrefsProvider>
      <ReelPage />
    </PrefsProvider>
  </React.StrictMode>,
)
