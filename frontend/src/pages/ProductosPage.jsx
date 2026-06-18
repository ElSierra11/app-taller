import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Plus, Search, Filter, FileSpreadsheet, FileText,
  Package2, Tag, RefreshCw, X, ChevronLeft, ChevronRight,
  DollarSign, AlertTriangle, ShieldAlert, Camera,
  TrendingUp,
} from 'lucide-react'
import toast from 'react-hot-toast'

import {
  getProductos, getCategorias, getProveedores,
  deleteProducto, buildExportUrl, getMovimientosGlobal,
} from '../api/productos'
import ProductoTable    from '../components/ProductoTable'
import ProductoForm     from '../components/ProductoForm'
import HistorialModal   from '../components/HistorialModal'
import MovimientoModal  from '../components/MovimientoModal'
import MovimientosTable from '../components/MovimientosTable'
import BarcodeQRModal   from '../components/BarcodeQRModal'
import ScannerModal     from '../components/ScannerModal'
import { formatCOP }    from '../utils/formatters'

// ── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, accent = 'orange', onClick, clickable }) {
  const accents = {
    orange:  { ring: 'bg-orange-500/10 border-orange-400/30',  icon: 'text-orange-400',  glow: 'shadow-orange-500/10' },
    blue:    { ring: 'bg-blue-500/10 border-blue-400/30',      icon: 'text-blue-400',    glow: 'shadow-blue-500/10'   },
    emerald: { ring: 'bg-emerald-500/10 border-emerald-400/30',icon: 'text-emerald-400', glow: 'shadow-emerald-500/10'},
    red:     { ring: 'bg-red-500/10 border-red-400/30',        icon: 'text-red-400',     glow: 'shadow-red-500/10'    },
    amber:   { ring: 'bg-amber-500/10 border-amber-400/30',    icon: 'text-amber-400',   glow: 'shadow-amber-500/10'  },
  }
  const a = accents[accent] || accents.orange

  return (
    <div
      onClick={onClick}
      className={`glass-card px-4 sm:px-5 py-4 flex items-center gap-3 sm:gap-4
                  shadow-lg ${a.glow} animate-count-up
                  ${clickable ? 'cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition-transform duration-150' : ''}`}
    >
      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 ${a.ring}`}>
        <Icon className={`w-5 h-5 ${a.icon}`} />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest truncate">
          {label}
        </p>
        <p className="text-xl font-bold text-slate-800 dark:text-slate-50 leading-tight mt-0.5 truncate">
          {value}
        </p>
      </div>
    </div>
  )
}

// ── Badge filtro activo ───────────────────────────────────────────────────────
function FilterBadge({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold
                     text-orange-600 dark:text-orange-300
                     bg-orange-50 dark:bg-orange-500/10
                     border border-orange-200 dark:border-orange-500/25
                     px-2.5 py-1 rounded-full">
      <Filter className="w-3 h-3" />
      {label}
      <button onClick={onRemove} className="hover:text-orange-900 dark:hover:text-white ml-0.5 cursor-pointer transition-colors">
        <X className="w-3 h-3" />
      </button>
    </span>
  )
}

// ── Tab button ────────────────────────────────────────────────────────────────
function Tab({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-lg
                  transition-all duration-150 whitespace-nowrap cursor-pointer
                  ${active
                    ? 'bg-orange-500 text-white shadow-md shadow-orange-500/25'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                  }`}
    >
      {children}
    </button>
  )
}

const PAGE_SIZE = 50

export default function ProductosPage() {
  const [productos,   setProductos]   = useState([])
  const [categorias,  setCategorias]  = useState([])
  const [proveedores, setProveedores] = useState([])
  const [totalCount,  setTotalCount]  = useState(0)
  const [loading,     setLoading]     = useState(true)

  const [activeTab, setActiveTab] = useState('inventario')

  const [movimientos,           setMovimientos]           = useState([])
  const [loadingMovimientos,    setLoadingMovimientos]    = useState(false)
  const [totalMovimientosCount, setTotalMovimientosCount] = useState(0)
  const [movimientosPage,       setMovimientosPage]       = useState(1)
  const [movimientosSearch,     setMovimientosSearch]     = useState('')
  const [movimientosTipo,       setMovimientosTipo]       = useState('')

  const [search,    setSearch]    = useState('')
  const [categoria, setCategoria] = useState('')
  const [bajoStock, setBajoStock] = useState(false)
  const [page,      setPage]      = useState(1)

  const [showForm,           setShowForm]           = useState(false)
  const [editingProducto,    setEditingProducto]    = useState(null)
  const [showHistorial,      setShowHistorial]      = useState(false)
  const [historialProducto,  setHistorialProducto]  = useState(null)
  const [showMovimiento,     setShowMovimiento]     = useState(false)
  const [movimientoProducto, setMovimientoProducto] = useState(null)
  const [showBarcode,        setShowBarcode]        = useState(false)
  const [barcodeProducto,    setBarcodeProducto]    = useState(null)
  const [showScanner,        setShowScanner]        = useState(false)

  const searchTimer = useRef(null)
  const [debouncedSearch, setDebouncedSearch] = useState('')
  useEffect(() => {
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => { setDebouncedSearch(search); setPage(1) }, 380)
    return () => clearTimeout(searchTimer.current)
  }, [search])

  const movSearchTimer = useRef(null)
  const [debouncedMovSearch, setDebouncedMovSearch] = useState('')
  useEffect(() => {
    clearTimeout(movSearchTimer.current)
    movSearchTimer.current = setTimeout(() => { setDebouncedMovSearch(movimientosSearch); setMovimientosPage(1) }, 380)
    return () => clearTimeout(movSearchTimer.current)
  }, [movimientosSearch])

  const fetchProductos = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page }
      if (debouncedSearch) params.search     = debouncedSearch
      if (categoria)       params.categoria  = categoria
      if (bajoStock)       params.bajo_stock = 'true'
      const res = await getProductos(params)
      if (res.data?.results !== undefined) {
        setProductos(res.data.results); setTotalCount(res.data.count)
      } else {
        setProductos(res.data); setTotalCount(res.data.length)
      }
    } catch { toast.error('Error al cargar los productos') }
    finally  { setLoading(false) }
  }, [debouncedSearch, categoria, bajoStock, page])

  useEffect(() => { fetchProductos() }, [fetchProductos])

  const fetchAuxiliares = useCallback(() => {
    getCategorias().then((r) => setCategorias(r.data)).catch(() => {})
    getProveedores().then((r) => setProveedores(r.data)).catch(() => {})
  }, [])
  useEffect(() => { fetchAuxiliares() }, [fetchAuxiliares])

  const fetchMovimientos = useCallback(async () => {
    setLoadingMovimientos(true)
    try {
      const params = { page: movimientosPage }
      if (debouncedMovSearch) params.search = debouncedMovSearch
      if (movimientosTipo)    params.tipo   = movimientosTipo
      const res = await getMovimientosGlobal(params)
      if (res.data?.results !== undefined) {
        setMovimientos(res.data.results); setTotalMovimientosCount(res.data.count)
      } else {
        setMovimientos(res.data); setTotalMovimientosCount(res.data.length)
      }
    } catch { toast.error('Error al cargar el historial') }
    finally  { setLoadingMovimientos(false) }
  }, [debouncedMovSearch, movimientosTipo, movimientosPage])

  useEffect(() => { if (activeTab === 'historial') fetchMovimientos() }, [activeTab, fetchMovimientos])

  const handleEdit   = (p) => { setEditingProducto(p); setShowForm(true) }
  const handleNew    = ()  => { setEditingProducto(null); setShowForm(true) }
  const handleDelete = async (id) => {
    try { await deleteProducto(id); toast.success('Producto eliminado'); fetchProductos() }
    catch { toast.error('No se pudo eliminar') }
  }
  const handleFormSave    = () => { setShowForm(false); fetchProductos(); fetchAuxiliares() }
  const handleHistorial   = (p) => { setHistorialProducto(p); setShowHistorial(true) }
  const handleMovimiento  = (p) => { setMovimientoProducto(p); setShowMovimiento(true) }
  const handleMovimientoSuccess = (nuevoStock) => {
    setProductos((prev) => prev.map((p) =>
      p.id === movimientoProducto.id
        ? { ...p, stock: nuevoStock, precio_total_stock: parseFloat(p.precio_almacen) * nuevoStock }
        : p
    ))
    setShowMovimiento(false); fetchAuxiliares(); fetchMovimientos()
  }
  const handleExport = (tipo) => {
    const params = {}
    if (debouncedSearch) params.search    = debouncedSearch
    if (categoria)       params.categoria = categoria
    if (bajoStock)       params.bajo_stock = 'true'
    window.open(buildExportUrl(tipo, params), '_blank')
  }

  const toggleBajoStock = () => { setBajoStock((v) => !v); setPage(1) }
  const clearFilters    = () => { setSearch(''); setCategoria(''); setBajoStock(false); setPage(1) }
  const hasFilters      = Boolean(search || categoria || bajoStock)
  const totalPages      = Math.ceil(totalCount / PAGE_SIZE)

  const clearMovimientosFilters = () => { setMovimientosSearch(''); setMovimientosTipo(''); setMovimientosPage(1) }
  const hasMovimientosFilters   = Boolean(movimientosSearch || movimientosTipo)
  const totalMovimientosPages   = Math.ceil(totalMovimientosCount / PAGE_SIZE)

  const sinStock       = productos.filter((p) => p.stock === 0).length
  const bajoStockCount = productos.filter((p) => p.stock > 0 && p.stock < (p.stock_minimo ?? 5)).length
  const valorTotal     = productos.reduce((acc, p) => acc + (p.precio_total_stock || 0), 0)

  return (
    <div className="space-y-5 sm:space-y-6 animate-fade-in">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-50 tracking-tight">
            Inventario de Repuestos
          </h1>
          <p className="text-slate-400 dark:text-slate-500 text-sm mt-0.5">
            {totalCount > 0 ? `${totalCount} referencias · ${categorias.length} categorías` : 'Cargando…'}
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button onClick={() => handleExport('excel')} className="btn-secondary py-2 text-xs gap-1.5">
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" /> Excel
          </button>
          <button onClick={() => handleExport('pdf')} className="btn-secondary py-2 text-xs gap-1.5">
            <FileText className="w-3.5 h-3.5 text-red-400" /> PDF
          </button>
          <button onClick={handleNew} className="btn-primary">
            <Plus className="w-4 h-4" /> Nuevo
          </button>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard icon={Package2}   label="Productos"     value={totalCount}         accent="blue"    />
        <StatCard icon={Tag}        label="Categorías"    value={categorias.length}  accent="orange"  />
        <StatCard icon={TrendingUp} label="Valor stock"   value={formatCOP(valorTotal)} accent="emerald" />
        {sinStock > 0
          ? <StatCard icon={AlertTriangle} label="Sin stock"       value={sinStock}       accent="red"   />
          : bajoStockCount > 0
          ? <StatCard icon={ShieldAlert}   label="Bajo mínimo"     value={bajoStockCount} accent="amber" onClick={toggleBajoStock} clickable />
          : <StatCard icon={DollarSign}    label="Todo en orden"   value="✓ OK"           accent="emerald" />
        }
      </div>

      {/* ── Alerta bajo stock ── */}
      {bajoStockCount > 0 && (
        <button
          onClick={toggleBajoStock}
          className={`w-full glass-card px-4 py-3 flex items-center justify-between gap-3
                      transition-all duration-200 cursor-pointer text-left
                      ${bajoStock
                        ? 'border-amber-400/50 bg-amber-500/5'
                        : 'border-amber-200 dark:border-amber-500/20 hover:border-amber-400/40'}`}
        >
          <div className="flex items-center gap-2.5">
            <ShieldAlert className={`w-4 h-4 flex-shrink-0 ${bajoStock ? 'text-amber-400' : 'text-amber-500'}`} />
            <span className="text-sm font-semibold text-amber-600 dark:text-amber-300">
              {bajoStockCount} repuesto{bajoStockCount !== 1 ? 's' : ''} bajo el stock mínimo
            </span>
          </div>
          <span className={`text-[11px] px-2.5 py-1 rounded-full font-bold
            ${bajoStock
              ? 'bg-amber-100 dark:bg-amber-400/20 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-400/40'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700'}`}
          >
            {bajoStock ? 'Mostrando ↑' : 'Ver →'}
          </span>
        </button>
      )}

      {/* ── Tabs pill-style ── */}
      <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/60 p-1 rounded-xl w-fit">
        <Tab active={activeTab === 'inventario'} onClick={() => setActiveTab('inventario')}>
          Inventario
        </Tab>
        <Tab active={activeTab === 'historial'} onClick={() => setActiveTab('historial')}>
          Movimientos
        </Tab>
      </div>

      {/* ── Tab: Inventario ── */}
      {activeTab === 'inventario' && (
        <>
          {/* Filtros */}
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar por código, nombre, proveedor…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-base pl-9 pr-16"
              />
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {search && (
                  <button onClick={() => setSearch('')} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button onClick={() => setShowScanner(true)} className="p-1 text-slate-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors cursor-pointer" title="Escanear">
                  <Camera className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="relative sm:w-44">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <select
                value={categoria}
                onChange={(e) => { setCategoria(e.target.value); setPage(1) }}
                className="input-base pl-9 appearance-none cursor-pointer"
              >
                <option value="">Todas las categorías</option>
                {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <button
              onClick={toggleBajoStock}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium
                          transition-all duration-150 active:scale-95 whitespace-nowrap
                          ${bajoStock
                            ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-400/40 text-amber-700 dark:text-amber-300'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'}`}
            >
              <ShieldAlert className="w-4 h-4" />
              <span className="hidden sm:inline">Bajo stock</span>
            </button>

            <button onClick={fetchProductos} disabled={loading} className="btn-secondary px-3 disabled:opacity-50" title="Refrescar">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Filtros activos */}
          {hasFilters && (
            <div className="flex items-center gap-2 flex-wrap animate-slide-down">
              <span className="text-xs text-slate-400">Filtros:</span>
              {debouncedSearch && <FilterBadge label={`"${debouncedSearch}"`} onRemove={() => setSearch('')} />}
              {categoria && <FilterBadge label={categoria} onRemove={() => setCategoria('')} />}
              {bajoStock && <FilterBadge label="Bajo stock mínimo" onRemove={() => setBajoStock(false)} />}
              <button onClick={clearFilters} className="text-xs text-slate-400 hover:text-orange-500 underline underline-offset-2 transition-colors">
                Limpiar todo
              </button>
            </div>
          )}

          <ProductoTable
            productos={productos} loading={loading}
            onEdit={handleEdit} onHistorial={handleHistorial}
            onMovimiento={handleMovimiento} onDelete={handleDelete}
            onBarcode={(p) => { setBarcodeProducto(p); setShowBarcode(true) }}
          />

          {totalPages > 1 && (
            <div className="flex items-center justify-between py-1">
              <span className="text-xs text-slate-400">
                Página {page} de {totalPages} — {totalCount} productos
              </span>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary px-2.5 py-1.5 text-xs disabled:opacity-40">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary px-2.5 py-1.5 text-xs disabled:opacity-40">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ── Tab: Historial ── */}
      {activeTab === 'historial' && (
        <>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 animate-fade-in">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar por código o nombre…"
                value={movimientosSearch}
                onChange={(e) => setMovimientosSearch(e.target.value)}
                className="input-base pl-9 pr-9"
              />
              {movimientosSearch && (
                <button onClick={() => setMovimientosSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="relative sm:w-44">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <select
                value={movimientosTipo}
                onChange={(e) => { setMovimientosTipo(e.target.value); setMovimientosPage(1) }}
                className="input-base pl-9 appearance-none cursor-pointer"
              >
                <option value="">Todos los tipos</option>
                <option value="entrada">Entradas</option>
                <option value="salida">Salidas</option>
              </select>
            </div>

            <button onClick={fetchMovimientos} disabled={loadingMovimientos} className="btn-secondary px-3 disabled:opacity-50" title="Refrescar">
              <RefreshCw className={`w-4 h-4 ${loadingMovimientos ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {hasMovimientosFilters && (
            <div className="flex items-center gap-2 flex-wrap animate-slide-down">
              <span className="text-xs text-slate-400">Filtros:</span>
              {debouncedMovSearch && <FilterBadge label={`"${debouncedMovSearch}"`} onRemove={() => setMovimientosSearch('')} />}
              {movimientosTipo && <FilterBadge label={movimientosTipo === 'entrada' ? 'Entradas' : 'Salidas'} onRemove={() => setMovimientosTipo('')} />}
              <button onClick={clearMovimientosFilters} className="text-xs text-slate-400 hover:text-orange-500 underline underline-offset-2 transition-colors">
                Limpiar todo
              </button>
            </div>
          )}

          <MovimientosTable movimientos={movimientos} loading={loadingMovimientos} />

          {totalMovimientosPages > 1 && (
            <div className="flex items-center justify-between py-1">
              <span className="text-xs text-slate-400">
                Página {movimientosPage} de {totalMovimientosPages} — {totalMovimientosCount} movimientos
              </span>
              <div className="flex items-center gap-2">
                <button onClick={() => setMovimientosPage((p) => Math.max(1, p - 1))} disabled={movimientosPage === 1} className="btn-secondary px-2.5 py-1.5 text-xs disabled:opacity-40">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={() => setMovimientosPage((p) => Math.min(totalMovimientosPages, p + 1))} disabled={movimientosPage === totalMovimientosPages} className="btn-secondary px-2.5 py-1.5 text-xs disabled:opacity-40">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ── Modales ── */}
      {showForm && (
        <ProductoForm producto={editingProducto} categorias={categorias} proveedores={proveedores}
          onSave={handleFormSave} onClose={() => setShowForm(false)} />
      )}
      {showHistorial && (
        <HistorialModal producto={historialProducto} onClose={() => setShowHistorial(false)} />
      )}
      {showMovimiento && movimientoProducto && (
        <MovimientoModal producto={movimientoProducto} onClose={() => setShowMovimiento(false)} onSuccess={handleMovimientoSuccess} />
      )}
      {showBarcode && barcodeProducto && (
        <BarcodeQRModal producto={barcodeProducto} onClose={() => setShowBarcode(false)} />
      )}
      {showScanner && (
        <ScannerModal onClose={() => setShowScanner(false)} onScan={(code) => setSearch(code)} />
      )}
    </div>
  )
}
