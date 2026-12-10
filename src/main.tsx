import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './design/global.css'
import App from './App'
import { initTheme } from './design/theme'
import { startSync } from './demo/store'

initTheme()
startSync()

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
