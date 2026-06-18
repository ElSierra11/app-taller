import client from './client'

// ── Productos ────────────────────────────────────────────────────────────────

export const getProductos = (params = {}) =>
  client.get('/productos/', { params })

export const getProducto = (id) =>
  client.get(`/productos/${id}/`)

export const createProducto = (data) =>
  client.post('/productos/', data)

export const updateProducto = (id, data) =>
  client.put(`/productos/${id}/`, data)

export const deleteProducto = (id) =>
  client.delete(`/productos/${id}/`)

// ── Historial de precios ─────────────────────────────────────────────────────

export const getHistorialProducto = (id) =>
  client.get(`/productos/${id}/historial/`)

// ── Stock ────────────────────────────────────────────────────────────────────

export const registrarMovimiento = (id, data) =>
  client.post(`/productos/${id}/movimiento/`, data)

export const getMovimientosProducto = (id) =>
  client.get(`/productos/${id}/movimientos/`)

export const getMovimientosGlobal = (params = {}) =>
  client.get('/movimientos/', { params })

// ── Categorías ───────────────────────────────────────────────────────────────

export const getCategorias = () =>
  client.get('/productos/categorias/')

export const getProveedores = () =>
  client.get('/productos/proveedores/')

// ── Exportaciones ────────────────────────────────────────────────────────────

export const buildExportUrl = (tipo, params = {}) => {
  const base = import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/api`
    : '/api'
  const query = new URLSearchParams(params).toString()
  return `${base}/productos/export_${tipo}/${query ? '?' + query : ''}`
}
