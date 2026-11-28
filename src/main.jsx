import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './input.css'

const rootEl = document.getElementById('root')
// Drop the build-time markup marker (see scripts/ssr-render.mjs); the app
// renders the same page fresh.
rootEl.removeAttribute('data-ssr')

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
