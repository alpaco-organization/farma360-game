import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/baloo-2/600.css'
import '@fontsource/baloo-2/700.css'
import '@fontsource/baloo-2/800.css'
import '@fontsource/andika/400.css'
import '@fontsource/andika/700.css'
import './styles/tokens.css'
import './styles/app.css'
import './i18n'
import { App } from './App'
import { useGame } from './store/gameStore'

useGame.getState().ensureProfile()

const root = document.getElementById('root')
if (!root) throw new Error('#root bulunamadı')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
