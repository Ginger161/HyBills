import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './design/global.css'
import App from './App'
import { initTheme } from './design/theme'

initTheme()

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
