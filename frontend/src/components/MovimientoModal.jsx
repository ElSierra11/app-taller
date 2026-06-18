import { useState } from 'react'
import { X, ArrowDownToLine, ArrowUpFromLine, Loader2, Package } from 'lucide-react'
import toast from 'react-hot-toast'
import { registrarMovimiento } from '../api/productos'
import { formatCOP } from '../utils/formatters'

export default function MovimientoModal({ producto, onClose, onSuccess }) {
  const [tipo, setTipo]         = useState('entrada')
  const [cantidad, setCantidad] = useState('')
  const [notas, setNotas]       = useState('')
  const [saving, setSaving]     = useState(false)

  const stockNuevo = (() => {
    const cant = parseInt(cantidad, 10)
    if (!cant || cant <= 0) return null
    if (tipo === 'entrada') return producto.stock + cant
    const res = producto.stock - cant
    return res < 0 ? null : res
  })()

  const insuficiente =
    tipo === 'salida' &&
    parseInt(cantidad, 10) > 0 &&
    parseInt(cantidad, 10) > producto.stock

  const handleSubmit = async (e) => {
    e.preventDefault()
    const cant = parseInt(cantidad, 10)
    if (!cant || cant <= 0) {
      toast.error('Ingresa una cantidad válida mayor a 0')
      return
    }
    if (insuficiente) {
      toast.error(`Stock insuficiente. Solo hay ${producto.stock} unidades.`)
      return
    }
    setSaving(true)
    try {
      const res = await registrarMovimiento(producto.id, { tipo, cantidad: cant, notas })
      toast.success(
        tipo === 'entrada'
          ? `Entrada registrada — Nuevo stock: ${res.data.stock_actual} u.`
          : `Salida registrada — Nuevo stock: ${res.data.stock_actual} u.`
      )
      onSuccess(res.data.stock_actual)
    } catch (err) {
      toast.error(err.displayMessage || 'Error al registrar movimiento')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 modal-overlay flex items-center justify-center p-3 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="glass-card w-full max-w-md max-h-[92vh] flex flex-col animate-slide-up shadow-2xl shadow-black/30 dark:shadow-black/60 overflow-y-auto">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20
                            flex items-center justify-center">
              <Package className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Movimiento de Stock</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <span className="font-mono text-indigo-600 dark:text-indigo-300">{producto.codigo}</span>
                {' '}— {producto.nombre}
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

        {/* Stock actual */}
        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800 flex items-center gap-6">
          <div>
            <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Stock actual
            </p>
            <p className={`text-2xl font-bold font-mono mt-0.5 ${
              producto.stock === 0 ? 'text-red-500 dark:text-red-400' :
              producto.stock <= 5  ? 'text-amber-500 dark:text-amber-400' : 'text-slate-800 dark:text-slate-100'
            }`}>
              {producto.stock} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">unidades</span>
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Precio almacén
            </p>
            <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">
              {formatCOP(producto.precio_almacen)}
            </p>
          </div>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">

          {/* Tipo */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Tipo de movimiento <span className="text-indigo-500 dark:text-indigo-400">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTipo('entrada')}
                className={`flex items-center justify-center gap-2 py-3 rounded-lg border
                            font-semibold text-sm transition-all duration-200
                            ${tipo === 'entrada'
                              ? 'bg-emerald-50 dark:bg-emerald-600/20 border-emerald-400 dark:border-emerald-500/50 text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-500'
                            }`}
              >
                <ArrowDownToLine className="w-4 h-4" />
                Entrada
              </button>
              <button
                type="button"
                onClick={() => setTipo('salida')}
                className={`flex items-center justify-center gap-2 py-3 rounded-lg border
                            font-semibold text-sm transition-all duration-200
                            ${tipo === 'salida'
                              ? 'bg-rose-50 dark:bg-rose-600/20 border-rose-400 dark:border-rose-500/50 text-rose-700 dark:text-rose-300'
                              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-500'
                            }`}
              >
                <ArrowUpFromLine className="w-4 h-4" />
                Salida
              </button>
            </div>
          </div>

          {/* Cantidad */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Cantidad <span className="text-indigo-500 dark:text-indigo-400">*</span>
            </label>
            <input
              id="field-cantidad"
              type="number"
              min="1"
              step="1"
              className={`input-base text-lg font-mono text-center
                          ${insuficiente ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="0"
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              autoFocus
            />
            {insuficiente && (
              <p className="text-xs text-red-500 dark:text-red-400">
                Stock insuficiente — solo hay {producto.stock} unidades disponibles.
              </p>
            )}
          </div>

          {/* Vista previa del nuevo stock */}
          {stockNuevo !== null && (
            <div className={`flex items-center justify-between rounded-lg px-4 py-3 border
                             ${tipo === 'entrada'
                               ? 'bg-emerald-50 dark:bg-emerald-500/5 border-emerald-200 dark:border-emerald-500/20'
                               : 'bg-rose-50 dark:bg-rose-500/5 border-rose-200 dark:border-rose-500/20'
                             }`}>
              <span className="text-xs text-slate-500">Stock resultante</span>
              <span className={`text-xl font-bold font-mono ${
                tipo === 'entrada' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}>
                {stockNuevo} u.
              </span>
            </div>
          )}

          {/* Notas */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Notas (opcional)
            </label>
            <textarea
              id="field-notas-mov"
              className="input-base resize-none"
              rows={2}
              placeholder="Ej: Compra factura #1234, venta a cliente…"
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
            />
          </div>

        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 dark:border-slate-800">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving || insuficiente}
            className={`btn-primary disabled:opacity-60 disabled:cursor-not-allowed
                        ${tipo === 'salida' ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-900/30' : ''}`}
          >
            {saving
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Guardando…</>
              : tipo === 'entrada'
                ? <><ArrowDownToLine className="w-4 h-4" /> Registrar entrada</>
                : <><ArrowUpFromLine className="w-4 h-4" /> Registrar salida</>
            }
          </button>
        </div>

      </div>
    </div>
  )
}
