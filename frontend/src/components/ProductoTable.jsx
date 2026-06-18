import { useState } from 'react'
import {
  Pencil, Trash2, Clock, ChevronUp, ChevronDown,
  ChevronsUpDown, PackageX, AlertTriangle, ArrowLeftRight,
  Barcode,
} from 'lucide-react'
import { formatCOP, formatDate, getCategoryColor } from '../utils/formatters'

const SORT_ICONS = {
  asc:  <ChevronUp   className="w-3 h-3 inline ml-1 text-orange-400" />,
  desc: <ChevronDown className="w-3 h-3 inline ml-1 text-orange-400" />,
  none: <ChevronsUpDown className="w-3 h-3 inline ml-1 text-slate-500" />,
}

const COLUMNS = [
  { key: 'codigo',             label: 'Código',        sortable: true  },
  { key: 'codigo_proveedor',   label: 'Cód. Proveedor',sortable: false },
  { key: 'nombre',             label: 'Nombre',        sortable: true  },
  { key: 'categoria',          label: 'Categoría',     sortable: true  },
  { key: 'proveedor',          label: 'Proveedor',     sortable: true  },
  { key: 'precio_fabrica',     label: 'Sin IVA',       sortable: true  },
  { key: 'iva',                label: 'IVA',           sortable: false },
  { key: 'precio_almacen',     label: 'Unitario',      sortable: true  },
  { key: 'stock',              label: 'Stock',         sortable: true  },
  { key: 'precio_total_stock', label: 'Total Stock',   sortable: true  },
]

// ── Stock badge ───────────────────────────────────────────────────────────────
function StockBadge({ stock, stockMinimo = 5 }) {
  if (stock === 0) return (
    <span className="inline-flex items-center gap-1 font-mono font-bold text-xs
                     text-red-500 dark:text-red-400
                     bg-red-50 dark:bg-red-500/10
                     border border-red-200 dark:border-red-500/25
                     px-2 py-0.5 rounded-md">
      <AlertTriangle className="w-3 h-3" /> 0
    </span>
  )
  if (stock < stockMinimo) return (
    <span className="inline-flex items-center gap-1 font-mono font-bold text-xs
                     text-amber-500 dark:text-amber-400
                     bg-amber-50 dark:bg-amber-500/10
                     border border-amber-200 dark:border-amber-500/25
                     px-2 py-0.5 rounded-md">
      <AlertTriangle className="w-3 h-3" /> {stock}
    </span>
  )
  return (
    <span className="font-mono font-semibold text-xs
                     text-emerald-600 dark:text-emerald-400
                     bg-emerald-50 dark:bg-emerald-500/10
                     border border-emerald-200 dark:border-emerald-500/20
                     px-2 py-0.5 rounded-md">
      {stock}
    </span>
  )
}

// ── Botón eliminar con confirmación ───────────────────────────────────────────
function DeleteButton({ onConfirm }) {
  const [asking, setAsking] = useState(false)
  if (asking) return (
    <div className="flex items-center gap-1 animate-fade-in">
      <button
        onClick={() => { onConfirm(); setAsking(false) }}
        className="px-2 py-0.5 text-[11px] font-bold bg-red-500 hover:bg-red-400 text-white rounded-md transition-colors"
      >
        Sí
      </button>
      <button
        onClick={() => setAsking(false)}
        className="px-2 py-0.5 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 rounded-md transition-colors hover:text-slate-700"
      >
        No
      </button>
    </div>
  )
  return (
    <button
      onClick={() => setAsking(true)}
      title="Eliminar"
      className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 dark:hover:text-red-400
                 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all duration-150"
    >
      <Trash2 className="w-3.5 h-3.5" />
    </button>
  )
}

// ── Acción icono ─────────────────────────────────────────────────────────────
function ActionBtn({ icon: Icon, onClick, title, hoverColor = 'hover:text-orange-500 dark:hover:text-orange-400', hoverBg = 'hover:bg-orange-50 dark:hover:bg-orange-500/10' }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`p-1.5 rounded-lg text-slate-400 dark:text-slate-500
                  ${hoverColor} ${hoverBg}
                  transition-all duration-150`}
    >
      <Icon className="w-3.5 h-3.5" />
    </button>
  )
}

// ── Tarjeta móvil ─────────────────────────────────────────────────────────────
function ProductoCard({ p, onEdit, onHistorial, onMovimiento, onDelete, onBarcode }) {
  const catColor = getCategoryColor(p.categoria)
  const bajo = p.stock < (p.stock_minimo ?? 5)

  return (
    <div className={`glass-card p-4 flex flex-col gap-3 transition-all duration-200
      ${p.stock === 0 ? 'border-red-200 dark:border-red-500/20' : bajo ? 'border-amber-200 dark:border-amber-500/20' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="font-mono text-orange-600 dark:text-orange-400 font-semibold text-xs
                           bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/20
                           px-2 py-0.5 rounded-md self-start">
            {p.codigo}
          </span>
          {p.codigo_barras ? (
            <button onClick={() => onBarcode?.(p)}
              className="flex items-center gap-1 font-mono text-slate-500 text-[10px]
                               bg-slate-100 dark:bg-slate-800/60 hover:text-orange-600 dark:hover:text-orange-400
                               border border-slate-200 dark:border-slate-700/50
                               px-2 py-0.5 rounded-md self-start transition-all cursor-pointer">
              <Barcode className="w-2.5 h-2.5" /> {p.codigo_barras}
            </button>
          ) : (
            <button onClick={() => onBarcode?.(p)}
              className="flex items-center gap-1 font-mono text-slate-400 text-[10px]
                               hover:text-orange-600 dark:hover:text-orange-400
                               border border-transparent hover:border-orange-200 dark:hover:border-orange-500/20
                               px-2 py-0.5 rounded-md self-start transition-all cursor-pointer">
              <Barcode className="w-2.5 h-2.5" /> Generar
            </button>
          )}
        </div>
        <StockBadge stock={p.stock} stockMinimo={p.stock_minimo} />
      </div>

      <div>
        <p className="text-slate-800 dark:text-slate-100 font-semibold text-sm leading-tight">{p.nombre}</p>
        {p.proveedor && <p className="text-slate-400 text-xs mt-0.5">{p.proveedor}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className={`category-pill ${catColor.bg} ${catColor.text} ${catColor.border}`}>{p.categoria}</span>
        {bajo && (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold
                           text-amber-600 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10
                           border border-amber-200 dark:border-amber-500/20 px-2 py-0.5 rounded-full">
            <AlertTriangle className="w-2.5 h-2.5" /> Mín. {p.stock_minimo} u.
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-800/30 rounded-lg p-3 border border-slate-100 dark:border-slate-800/60">
        <div>
          <p className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Sin IVA</p>
          <p className="text-xs font-mono text-slate-600 dark:text-slate-300 mt-0.5">{formatCOP(p.precio_fabrica)}</p>
        </div>
        <div>
          <p className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Unitario</p>
          <p className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">{formatCOP(p.precio_almacen)}</p>
        </div>
        <div>
          <p className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Total</p>
          <p className="text-xs font-mono text-slate-700 dark:text-slate-100 font-bold mt-0.5">
            {p.stock > 0 ? formatCOP(p.precio_total_stock) : <span className="text-slate-300 dark:text-slate-600">—</span>}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800/50">
        <button onClick={() => onEdit(p)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium
                     text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-500/10
                     hover:bg-orange-100 dark:hover:bg-orange-500/20 border border-orange-200 dark:border-orange-500/20 transition-all">
          <Pencil className="w-3.5 h-3.5" /> Editar
        </button>
        <button onClick={() => onMovimiento(p)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium
                     text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10
                     hover:bg-emerald-100 dark:hover:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/20 transition-all">
          <ArrowLeftRight className="w-3.5 h-3.5" /> Stock
        </button>
        <button onClick={() => onHistorial(p)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium
                     text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/60
                     hover:bg-slate-200 dark:hover:bg-slate-700/60 border border-slate-200 dark:border-slate-700/50 transition-all">
          <Clock className="w-3.5 h-3.5" /> Historial
        </button>
        <DeleteButton onConfirm={() => onDelete(p.id)} />
      </div>
    </div>
  )
}

// ── Tabla principal ───────────────────────────────────────────────────────────
export default function ProductoTable({ productos, loading, onEdit, onHistorial, onMovimiento, onDelete, onBarcode }) {
  const [sort, setSort] = useState({ key: '', dir: 'none' })

  const handleSort = (key) => {
    setSort((prev) => {
      if (prev.key !== key) return { key, dir: 'asc' }
      if (prev.dir === 'asc')  return { key, dir: 'desc' }
      return { key: '', dir: 'none' }
    })
  }

  const sorted = [...productos].sort((a, b) => {
    if (!sort.key || sort.dir === 'none') return 0
    const va = a[sort.key] ?? ''
    const vb = b[sort.key] ?? ''
    const cmp = typeof va === 'number' ? va - vb : String(va).localeCompare(String(vb), 'es')
    return sort.dir === 'asc' ? cmp : -cmp
  })

  // Skeleton loader
  if (loading) return (
    <div className="glass-card overflow-hidden animate-pulse">
      <div className="flex gap-4 px-4 py-3 border-b border-slate-100 dark:border-slate-800">
        {COLUMNS.map((c) => <div key={c.key} className="h-2.5 bg-slate-200 dark:bg-slate-800 rounded flex-1" />)}
      </div>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex gap-4 px-4 py-4 border-b border-slate-50 dark:border-slate-800/40">
          {COLUMNS.map((c) => <div key={c.key} className="h-3 bg-slate-100 dark:bg-slate-800/60 rounded flex-1" />)}
        </div>
      ))}
    </div>
  )

  // Empty state
  if (sorted.length === 0) return (
    <div className="glass-card flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800/60
                      border border-slate-200 dark:border-slate-700
                      flex items-center justify-center">
        <PackageX className="w-7 h-7 text-slate-400 dark:text-slate-600" />
      </div>
      <div className="text-center">
        <p className="text-slate-600 dark:text-slate-400 font-semibold text-sm">Sin productos</p>
        <p className="text-slate-400 dark:text-slate-600 text-sm mt-1">No hay resultados con los filtros actuales.</p>
      </div>
    </div>
  )

  return (
    <>
      {/* Móvil — tarjetas */}
      <div className="md:hidden flex flex-col gap-3">
        {sorted.map((p) => (
          <ProductoCard key={p.id} p={p}
            onEdit={onEdit} onHistorial={onHistorial}
            onMovimiento={onMovimiento} onDelete={onDelete} onBarcode={onBarcode}
          />
        ))}
        <p className="text-xs text-slate-400 text-center py-1">{sorted.length} productos</p>
      </div>

      {/* Desktop — tabla */}
      <div className="hidden md:block glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px]">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/30">
                {COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    className="table-header"
                    onClick={() => col.sortable && handleSort(col.key)}
                    style={{ cursor: col.sortable ? 'pointer' : 'default' }}
                  >
                    {col.label}
                    {col.sortable && SORT_ICONS[sort.key === col.key ? sort.dir : 'none']}
                  </th>
                ))}
                <th className="table-header text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((p, idx) => {
                const catColor = getCategoryColor(p.categoria)
                const bajo = p.stock < (p.stock_minimo ?? 5)
                return (
                  <tr
                    key={p.id}
                    className={`border-b border-slate-50 dark:border-slate-800/40 transition-colors duration-100
                      hover:bg-orange-50/40 dark:hover:bg-orange-500/5 group
                      ${idx % 2 !== 0 ? 'bg-slate-50/30 dark:bg-slate-900/20' : ''}
                      ${p.stock === 0 ? 'opacity-75' : ''}`}
                  >
                    {/* Código */}
                    <td className="table-cell">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-mono text-orange-600 dark:text-orange-400 font-semibold text-xs
                                         bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/20
                                         px-2 py-0.5 rounded-md self-start">
                          {p.codigo}
                        </span>
                        {p.codigo_barras ? (
                          <button onClick={() => onBarcode?.(p)}
                            className="flex items-center gap-1 font-mono text-slate-400 text-[10px]
                                             hover:text-orange-500 dark:hover:text-orange-400
                                             bg-slate-100 dark:bg-slate-800/60 hover:bg-orange-50 dark:hover:bg-orange-500/10
                                             border border-slate-200 dark:border-slate-700/40 hover:border-orange-200 dark:hover:border-orange-500/30
                                             px-2 py-0.5 rounded-md self-start mt-0.5 transition-all cursor-pointer">
                            <Barcode className="w-2.5 h-2.5" /> {p.codigo_barras}
                          </button>
                        ) : (
                          <button onClick={() => onBarcode?.(p)}
                            className="flex items-center gap-1 font-mono text-slate-300 dark:text-slate-600 text-[10px]
                                             hover:text-orange-500 dark:hover:text-orange-400
                                             border border-transparent hover:border-orange-200 dark:hover:border-orange-500/20
                                             px-2 py-0.5 rounded-md self-start mt-0.5 transition-all cursor-pointer">
                            <Barcode className="w-2.5 h-2.5" /> Generar
                          </button>
                        )}
                      </div>
                    </td>

                    {/* Cód. proveedor */}
                    <td className="table-cell">
                      {p.codigo_proveedor
                        ? <span className="font-mono text-slate-500 dark:text-slate-400 text-xs
                                            bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700
                                            px-2 py-0.5 rounded-md">
                            {p.codigo_proveedor}
                          </span>
                        : <span className="text-slate-300 dark:text-slate-700">—</span>
                      }
                    </td>

                    {/* Nombre */}
                    <td className="table-cell max-w-[190px]">
                      <span className="text-slate-800 dark:text-slate-100 font-medium truncate block text-sm" title={p.nombre}>
                        {p.nombre}
                      </span>
                    </td>

                    {/* Categoría */}
                    <td className="table-cell">
                      <span className={`category-pill ${catColor.bg} ${catColor.text} ${catColor.border}`}>
                        {p.categoria}
                      </span>
                    </td>

                    {/* Proveedor */}
                    <td className="table-cell max-w-[130px]">
                      {p.proveedor
                        ? <span className="text-slate-400 dark:text-slate-500 text-xs truncate block" title={p.proveedor}>{p.proveedor}</span>
                        : <span className="text-slate-300 dark:text-slate-700">—</span>
                      }
                    </td>

                    {/* Precio sin IVA */}
                    <td className="table-cell text-right font-mono text-slate-500 dark:text-slate-400 text-xs">
                      {formatCOP(p.precio_fabrica)}
                    </td>

                    {/* IVA */}
                    <td className="table-cell text-center">
                      <span className="text-slate-400 text-xs">{p.iva}%</span>
                    </td>

                    {/* Precio unitario */}
                    <td className="table-cell text-right font-mono text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
                      {formatCOP(p.precio_almacen)}
                    </td>

                    {/* Stock */}
                    <td className="table-cell text-center">
                      <div className="flex flex-col items-center gap-0.5">
                        <StockBadge stock={p.stock} stockMinimo={p.stock_minimo} />
                        {bajo && p.stock > 0 && (
                          <span className="text-[9px] text-amber-400/70 font-mono">mín.{p.stock_minimo}</span>
                        )}
                      </div>
                    </td>

                    {/* Total stock */}
                    <td className="table-cell text-right font-mono font-bold text-slate-700 dark:text-slate-100 text-sm">
                      {p.stock > 0
                        ? formatCOP(p.precio_total_stock)
                        : <span className="text-slate-300 dark:text-slate-700 font-normal">—</span>
                      }
                    </td>

                    {/* Acciones */}
                    <td className="table-cell">
                      <div className="flex items-center justify-center gap-0.5">
                        <ActionBtn icon={Pencil} onClick={() => onEdit(p)} title="Editar"
                          hoverColor="hover:text-orange-500 dark:hover:text-orange-400"
                          hoverBg="hover:bg-orange-50 dark:hover:bg-orange-500/10" />
                        <ActionBtn icon={ArrowLeftRight} onClick={() => onMovimiento(p)} title="Movimiento stock"
                          hoverColor="hover:text-emerald-500 dark:hover:text-emerald-400"
                          hoverBg="hover:bg-emerald-50 dark:hover:bg-emerald-500/10" />
                        <ActionBtn icon={Clock} onClick={() => onHistorial(p)} title="Historial"
                          hoverColor="hover:text-slate-700 dark:hover:text-slate-200"
                          hoverBg="hover:bg-slate-100 dark:hover:bg-slate-700" />
                        <ActionBtn icon={Barcode} onClick={() => onBarcode?.(p)} title="Etiqueta"
                          hoverColor="hover:text-blue-500 dark:hover:text-blue-400"
                          hoverBg="hover:bg-blue-50 dark:hover:bg-blue-500/10" />
                        <DeleteButton onConfirm={() => onDelete(p.id)} />
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Footer tabla */}
        <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
          <span className="text-xs text-slate-400">{sorted.length} {sorted.length === 1 ? 'producto' : 'productos'}</span>
          {sorted.filter(p => p.stock === 0).length > 0 && (
            <span className="text-xs text-red-400">
              {sorted.filter(p => p.stock === 0).length} sin stock
            </span>
          )}
        </div>
      </div>
    </>
  )
}
