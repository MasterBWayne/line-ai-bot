import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App'
import { db, seedIfEmpty } from './db'

registerSW({ immediate: true })

// Ask the browser to keep my data even when storage runs low.
navigator.storage?.persist?.().catch(() => {})

seedIfEmpty(db).finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
