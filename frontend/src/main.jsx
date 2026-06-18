import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

// Aplica el tema guardado ANTES de pintar la UI (evita flash)
const savedTheme = localStorage.getItem('theme')
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
  document.documentElement.classList.add('dark')
} else {
  document.documentElement.classList.remove('dark')
}

function ThemedToaster() {
  // Lee el tema en tiempo de render para estilar el toast
  const isDark = document.documentElement.classList.contains('dark')
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: isDark
          ? {
              background: '#0f172a',
              color: '#f1f5f9',
              border: '1px solid rgba(99, 102, 241, 0.2)',
              borderRadius: '10px',
              fontSize: '14px',
            }
          : {
              background: '#ffffff',
              color: '#1e293b',
              border: '1px solid rgba(99, 102, 241, 0.2)',
              borderRadius: '10px',
              fontSize: '14px',
              boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
            },
        success: {
          iconTheme: { primary: '#6366f1', secondary: isDark ? '#fff' : '#fff' },
        },
        error: {
          iconTheme: { primary: '#ef4444', secondary: '#fff' },
        },
        duration: 3500,
      }}
    />
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <ThemedToaster />
  </React.StrictMode>,
)
