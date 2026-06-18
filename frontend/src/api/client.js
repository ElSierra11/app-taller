import axios from 'axios'

// En desarrollo: el proxy de Vite redirige /api → http://localhost:8000
// En producción: VITE_API_URL apunta al backend en Render (ej: https://mi-backend.onrender.com)
const BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api'

const client = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: false, // false en producción cross-origin (no se usan cookies de sesión)
})

// Interceptor de respuesta: re-lanza el error con mensaje legible
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data
    if (data && typeof data === 'object') {
      // DRF devuelve errores como { campo: ["mensaje"] } o { detail: "..." }
      const messages = Object.values(data).flat().join(' ')
      error.displayMessage = messages || 'Error desconocido'
    } else {
      error.displayMessage = 'Error de conexión con el servidor'
    }
    return Promise.reject(error)
  },
)

export default client
