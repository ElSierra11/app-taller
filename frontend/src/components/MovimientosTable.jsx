import { ArrowDownToLine, ArrowUpFromLine, Calendar, FileText, HelpCircle } from 'lucide-react'
import { formatDate } from '../utils/formatters'

function TipoBadge({ tipo, display }) {
  if (tipo === 'entrada') {
    return (
      <span className="inline-flex items-center gap-1 font-semibold text-xs
                       text-emerald-600 dark:text-emerald-400
                       bg-emerald-50 dark:bg-emerald-500/10
                       border border-emerald-200 dark:border-emerald-500/20 px-2 py-0.5 rounded-full">
        <ArrowDownToLine className="w-3 h-3" />
        {display}
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 font-semibold text-xs
                     text-rose-600 dark:text-rose-400
                     bg-rose-50 dark:bg-rose-500/10
                     border border-rose-200 dark:border-rose-500/20 px-2 py-0.5 rounded-full">
      <ArrowUpFromLine className="w-3 h-3" />
      {display}
    </span>
  )
}

// ── Tarjeta mobile por movimiento ─────────────────────────────────────────────
function MovimientoCard({ m }) {
  return (
    <div className={`glass-card p-4 flex flex-col gap-3 transition-all duration-200
      ${m.tipo === 'entrada'
        ? 'border-emerald-100 dark:border-emerald-500/15'
        : 'border-rose-100 dark:border-rose-500/15'
      }`}
    >
      {/* Fila sup: tipo + fecha */}
      <div className="flex items-start justify-between gap-2">
        <TipoBadge tipo={m.tipo} display={m.tipo_display} />
        <span className="flex items-center gap-1 text-[11px] text-slate-500 font-mono">
          <Calendar className="w-3 h-3" />
          {formatDate(m.fecha)}
        </span>
      </div>

      {/* Repuesto */}
      <div>
        <span className="font-mono text-indigo-600 dark:text-indigo-300 font-medium text-[11px]
                         bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 px-1.5 py-0.5 rounded-md">
          {m.producto_codigo}
        </span>
        <p className="text-slate-800 dark:text-slate-100 font-medium text-sm mt-1 leading-tight">{m.producto_nombre}</p>
      </div>

      {/* Movimiento de stock */}
      <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900/30 rounded-lg p-3 border border-slate-200 dark:border-slate-800/60">
        <div className="text-center flex-1">
          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Cantidad</p>
          <p className={`text-lg font-bold font-mono mt-0.5 ${
            m.tipo === 'entrada' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
          }`}>
            {m.tipo === 'entrada' ? '+' : '-'}{m.cantidad}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-[2] justify-center">
          <div className="text-center">
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Antes</p>
            <p className="text-sm font-mono text-slate-500 dark:text-slate-400 mt-0.5">{m.stock_anterior} u.</p>
          </div>
          <span className="text-slate-300 dark:text-slate-700 text-lg">→</span>
          <div className="text-center">
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Después</p>
            <p className="text-sm font-mono text-indigo-600 dark:text-indigo-200 font-medium mt-0.5">{m.stock_posterior} u.</p>
          </div>
        </div>
      </div>

      {/* Notas */}
      {m.notas && (
        <div className="flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400
                        bg-slate-50 dark:bg-slate-900/20
                        border border-slate-200 dark:border-slate-800/40 rounded-lg px-3 py-2">
          <FileText className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 flex-shrink-0 mt-0.5" />
          <span>{m.notas}</span>
        </div>
      )}
    </div>
  )
}

export default function MovimientosTable({ movimientos, loading }) {
  if (loading) {
    return (
      <div className="glass-card overflow-hidden">
        <div className="animate-pulse">
          <div className="flex gap-4 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-3 bg-slate-200 dark:bg-slate-800 rounded flex-1" />
            ))}
          </div>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-4 px-4 py-4 border-b border-slate-100 dark:border-slate-800/50">
              {Array.from({ length: 6 }).map((_, j) => (
                <div key={j} className="h-3 bg-slate-100 dark:bg-slate-800/60 rounded flex-1" />
              ))}
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (movimientos.length === 0) {
    return (
      <div className="glass-card flex flex-col items-center justify-center py-20 gap-4">
        <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-800/60
                        border border-slate-200 dark:border-slate-700/50
                        flex items-center justify-center">
          <HelpCircle className="w-7 h-7 text-slate-400 dark:text-slate-500" />
        </div>
        <div className="text-center">
          <p className="text-slate-500 dark:text-slate-400 font-medium">Sin movimientos registrados</p>
          <p className="text-slate-400 dark:text-slate-600 text-sm mt-1">
            No se han registrado entradas o salidas de stock para ningún producto aún.
          </p>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Vista mobile: tarjetas */}
      <div className="md:hidden flex flex-col gap-3">
        {movimientos.map((m) => (
          <MovimientoCard key={m.id} m={m} />
        ))}
      </div>

      {/* Vista desktop: tabla */}
      <div className="hidden md:block glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="table-header">Fecha / Hora</th>
                <th className="table-header">Repuesto</th>
                <th className="table-header text-center">Tipo</th>
                <th className="table-header text-center">Cantidad</th>
                <th className="table-header text-center">Stock Anterior</th>
                <th className="table-header text-center">Stock Posterior</th>
                <th className="table-header">Notas / Justificación</th>
              </tr>
            </thead>
            <tbody>
              {movimientos.map((m, idx) => (
                <tr
                  key={m.id}
                  className={`
                    border-b border-slate-100 dark:border-slate-800/50 transition-colors duration-100
                    hover:bg-indigo-50/50 dark:hover:bg-indigo-600/5
                    ${idx % 2 === 0 ? '' : 'bg-slate-50/50 dark:bg-slate-900/20'}
                  `}
                >
                  {/* Fecha */}
                  <td className="table-cell font-mono text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                      {formatDate(m.fecha)}
                    </div>
                  </td>

                  {/* Repuesto */}
                  <td className="table-cell max-w-[250px]">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-mono text-indigo-600 dark:text-indigo-300 font-medium text-xs self-start
                                       bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 px-1.5 py-0.5 rounded-md">
                        {m.producto_codigo}
                      </span>
                      <span className="text-slate-800 dark:text-slate-100 font-medium text-sm truncate mt-1" title={m.producto_nombre}>
                        {m.producto_nombre}
                      </span>
                    </div>
                  </td>

                  {/* Tipo de movimiento */}
                  <td className="table-cell text-center">
                    <TipoBadge tipo={m.tipo} display={m.tipo_display} />
                  </td>

                  {/* Cantidad */}
                  <td className="table-cell text-center font-mono font-bold text-slate-700 dark:text-slate-200">
                    {m.cantidad} u.
                  </td>

                  {/* Stock Anterior */}
                  <td className="table-cell text-center font-mono text-slate-500 dark:text-slate-500 text-sm">
                    {m.stock_anterior} u.
                  </td>

                  {/* Stock Posterior */}
                  <td className="table-cell text-center font-mono text-indigo-600 dark:text-indigo-200 font-medium text-sm">
                    {m.stock_posterior} u.
                  </td>

                  {/* Notas */}
                  <td className="table-cell max-w-[250px]">
                    {m.notas ? (
                      <div className="flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <FileText className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 flex-shrink-0 mt-0.5" />
                        <span className="break-words">{m.notas}</span>
                      </div>
                    ) : (
                      <span className="text-slate-300 dark:text-slate-600 italic text-xs">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
