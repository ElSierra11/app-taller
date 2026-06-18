import { useState, useEffect } from 'react'
import { X, TrendingUp, TrendingDown, Minus, Clock, Loader2, AlertCircle } from 'lucide-react'
import { getHistorialProducto } from '../api/productos'
import { formatCOP, formatDate } from '../utils/formatters'

function VariacionBadge({ variacion }) {
  const v = parseFloat(variacion)
  if (v > 0) return (
    <span className="inline-flex items-center gap-1 text-xs font-bold
                     text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10
                     border border-red-200 dark:border-red-500/25
                     px-2.5 py-1 rounded-full">
      <TrendingUp className="w-3.5 h-3.5" /> +{v}%
    </span>
  )
  if (v < 0) return (
    <span className="inline-flex items-center gap-1 text-xs font-bold
                     text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10
                     border border-emerald-200 dark:border-emerald-500/25
                     px-2.5 py-1 rounded-full">
      <TrendingDown className="w-3.5 h-3.5" /> {v}%
    </span>
  )
  return (
    <span className="inline-flex items-center gap-1 text-xs font-bold
                     text-slate-500 bg-slate-100 dark:bg-slate-800
                     border border-slate-200 dark:border-slate-700
                     px-2.5 py-1 rounded-full">
      <Minus className="w-3.5 h-3.5" /> 0%
    </span>
  )
}

// ── Ítem de la línea de tiempo ───────────────────────────────────────────────
function TimelineItem({ h, isFirst, isLast }) {
  const v = parseFloat(h.variacion_porcentaje)
  const subida = v > 0
  const bajada = v < 0

  return (
    <div className="flex gap-4">
      {/* Línea de tiempo visual */}
      <div className="flex flex-col items-center flex-shrink-0">
        {/* Punto */}
        <div className={`w-3 h-3 rounded-full border-2 flex-shrink-0 mt-1 ${
          subida
            ? 'bg-red-300 dark:bg-red-500/40 border-red-400 dark:border-red-400'
            : bajada
            ? 'bg-emerald-300 dark:bg-emerald-500/40 border-emerald-400 dark:border-emerald-400'
            : 'bg-slate-300 dark:bg-slate-700 border-slate-400 dark:border-slate-500'
        }`} />
        {/* Línea conectora */}
        {!isLast && (
          <div className="w-px flex-1 mt-1 bg-slate-200 dark:bg-slate-800 min-h-[2rem]" />
        )}
      </div>

      {/* Contenido */}
      <div className={`flex-1 pb-5 ${isLast ? 'pb-0' : ''}`}>
        <div className={`rounded-xl border p-3.5 sm:p-4 transition-all ${
          subida
            ? 'bg-red-50 dark:bg-red-500/5 border-red-100 dark:border-red-500/15'
            : bajada
            ? 'bg-emerald-50 dark:bg-emerald-500/5 border-emerald-100 dark:border-emerald-500/15'
            : 'bg-slate-50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800/60'
        }`}>
          {/* Encabezado: variación + fecha */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <VariacionBadge variacion={h.variacion_porcentaje} />
            <span className="text-[11px] text-slate-500 font-mono">
              {formatDate(h.fecha_cambio)}
            </span>
          </div>

          {/* Precios */}
          <div className="flex items-center gap-3">
            {/* Precio anterior */}
            <div className="flex-1 bg-slate-100 dark:bg-slate-900/50 rounded-lg p-2.5 text-center">
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Anterior</p>
              <p className="text-sm font-mono text-slate-600 dark:text-slate-400 font-medium mt-1">
                {formatCOP(h.precio_fabrica_anterior)}
              </p>
            </div>

            {/* Flecha */}
            <div className={`flex-shrink-0 ${
              subida ? 'text-red-500 dark:text-red-400' : bajada ? 'text-emerald-500 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-600'
            }`}>
              {subida
                ? <TrendingUp className="w-5 h-5" />
                : bajada
                ? <TrendingDown className="w-5 h-5" />
                : <Minus className="w-5 h-5" />
              }
            </div>

            {/* Precio nuevo */}
            <div className={`flex-1 rounded-lg p-2.5 text-center ${
              subida
                ? 'bg-red-50 dark:bg-red-500/10'
                : bajada
                ? 'bg-emerald-50 dark:bg-emerald-500/10'
                : 'bg-slate-100 dark:bg-slate-900/50'
            }`}>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Nuevo</p>
              <p className={`text-sm font-mono font-bold mt-1 ${
                subida ? 'text-red-600 dark:text-red-300' : bajada ? 'text-emerald-600 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-300'
              }`}>
                {formatCOP(h.precio_fabrica_nuevo)}
              </p>
            </div>
          </div>

          {/* Notas */}
          {h.notas && (
            <p className="text-xs text-slate-500 mt-2.5 italic border-t border-slate-200 dark:border-slate-800/50 pt-2.5">
              "{h.notas}"
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default function HistorialModal({ producto, onClose }) {
  const [historial, setHistorial] = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)

  useEffect(() => {
    if (!producto?.id) return
    setLoading(true)
    setError(null)
    getHistorialProducto(producto.id)
      .then((res) => setHistorial(res.data))
      .catch(() => setError('No se pudo cargar el historial'))
      .finally(() => setLoading(false))
  }, [producto?.id])

  // Tendencia global
  const tendencia = (() => {
    if (historial.length < 1) return null
    const ultimo = parseFloat(historial[0]?.variacion_porcentaje ?? 0)
    const totalSubidas = historial.filter(h => parseFloat(h.variacion_porcentaje) > 0).length
    const totalBajadas = historial.filter(h => parseFloat(h.variacion_porcentaje) < 0).length
    return { ultimo, totalSubidas, totalBajadas }
  })()

  return (
    <div
      className="fixed inset-0 z-50 modal-overlay flex items-center justify-center p-3 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="glass-card w-full max-w-2xl max-h-[90vh] flex flex-col animate-slide-up shadow-2xl shadow-black/20 dark:shadow-black/60">

        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20
                            flex items-center justify-center flex-shrink-0">
              <Clock className="w-4 h-4 text-amber-500 dark:text-amber-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Historial de Precios</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                <span className="font-mono text-indigo-600 dark:text-indigo-300">{producto?.codigo}</span>
                {' '}— {producto?.nombre}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200
                       hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Precios actuales + resumen */}
        <div className="px-4 sm:px-6 py-3 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <div>
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                Precio fábrica actual
              </p>
              <p className="text-lg font-bold text-slate-800 dark:text-slate-100 font-mono mt-0.5">
                {formatCOP(producto?.precio_fabrica)}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                Precio almacén actual
              </p>
              <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">
                {formatCOP(producto?.precio_almacen)}
              </p>
            </div>
            {tendencia && historial.length > 0 && (
              <div className="ml-auto flex gap-3">
                {tendencia.totalSubidas > 0 && (
                  <div className="text-center">
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Subidas</p>
                    <p className="text-sm font-bold text-red-500 dark:text-red-400 mt-0.5">{tendencia.totalSubidas}</p>
                  </div>
                )}
                {tendencia.totalBajadas > 0 && (
                  <div className="text-center">
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Bajadas</p>
                    <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{tendencia.totalBajadas}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Contenido: Timeline */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <Loader2 className="w-8 h-8 text-indigo-500 dark:text-indigo-400 animate-spin" />
              <p className="text-slate-500 text-sm">Cargando historial…</p>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <AlertCircle className="w-8 h-8 text-red-500 dark:text-red-400" />
              <p className="text-slate-500 dark:text-slate-400 text-sm">{error}</p>
            </div>
          )}

          {!loading && !error && historial.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <Clock className="w-10 h-10 text-slate-300 dark:text-slate-700" />
              <div className="text-center">
                <p className="text-slate-500 dark:text-slate-400 font-medium">Sin cambios registrados</p>
                <p className="text-slate-400 dark:text-slate-600 text-sm mt-1">
                  El historial se crea automáticamente al editar el precio fábrica.
                </p>
              </div>
            </div>
          )}

          {!loading && !error && historial.length > 0 && (
            <div>
              {historial.map((h, idx) => (
                <TimelineItem
                  key={h.id}
                  h={h}
                  isFirst={idx === 0}
                  isLast={idx === historial.length - 1}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {!loading && historial.length > 0 && (
          <div className="px-4 sm:px-6 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center">
            <span className="text-xs text-slate-500">
              {historial.length} {historial.length === 1 ? 'cambio registrado' : 'cambios registrados'}
            </span>
          </div>
        )}

      </div>
    </div>
  )
}
