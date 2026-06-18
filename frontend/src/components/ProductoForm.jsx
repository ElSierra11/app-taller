import { useState, useEffect } from 'react'
import { X, Save, Calculator, Loader2, Barcode, ShieldAlert } from 'lucide-react'
import toast from 'react-hot-toast'
import { createProducto, updateProducto } from '../api/productos'

const EMPTY_FORM = {
  codigo:           '',
  codigo_proveedor: '',
  codigo_barras:    '',
  nombre:           '',
  descripcion:      '',
  categoria:        '',
  proveedor:        '',
  precio_fabrica:   '',
  iva:              '19',
  precio_almacen:   '',
  stock:            '0',
  stock_minimo:     '5',
  notas:            '',
}

function Field({ label, required, error, hint, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
        {label} {required && <span className="text-indigo-500 dark:text-indigo-400">*</span>}
      </label>
      {children}
      {hint && !error && (
        <p className="text-xs text-slate-400 dark:text-slate-600">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-red-500 dark:text-red-400 mt-0.5">{error}</p>
      )}
    </div>
  )
}

export default function ProductoForm({ producto, categorias, proveedores = [], onSave, onClose }) {
  const isEdit = Boolean(producto?.id)
  const [form, setForm]     = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  // Pre-llenar formulario al editar
  useEffect(() => {
    if (producto) {
      setForm({
        codigo:           producto.codigo           ?? '',
        codigo_proveedor: producto.codigo_proveedor ?? '',
        codigo_barras:    producto.codigo_barras    ?? '',
        nombre:           producto.nombre           ?? '',
        descripcion:      producto.descripcion      ?? '',
        categoria:        producto.categoria        ?? '',
        proveedor:        producto.proveedor        ?? '',
        precio_fabrica:   producto.precio_fabrica   ?? '',
        iva:              producto.iva              ?? '19',
        precio_almacen:   producto.precio_almacen   ?? '',
        stock:            producto.stock            ?? '0',
        stock_minimo:     producto.stock_minimo     ?? '5',
        notas:            producto.notas            ?? '',
      })
    } else {
      setForm(EMPTY_FORM)
    }
    setErrors({})
  }, [producto])

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }))

  // Calcula precio almacén sugerido
  const calcularSugerido = () => {
    const pf  = parseFloat(form.precio_fabrica)
    const iva = parseFloat(form.iva)
    if (isNaN(pf) || isNaN(iva)) {
      toast.error('Ingresa el precio fábrica e IVA primero')
      return
    }
    const sugerido = (pf * (1 + iva / 100)).toFixed(0)
    setForm((prev) => ({ ...prev, precio_almacen: sugerido }))
    toast.success(`Precio sugerido: $ ${parseInt(sugerido).toLocaleString('es-CO')}`)
  }

  const validate = () => {
    const e = {}
    if (!form.codigo.trim())         e.codigo         = 'Campo obligatorio'
    if (!form.nombre.trim())         e.nombre         = 'Campo obligatorio'
    if (!form.categoria.trim())      e.categoria      = 'Campo obligatorio'
    if (!form.precio_fabrica)        e.precio_fabrica = 'Campo obligatorio'
    else if (parseFloat(form.precio_fabrica) <= 0)
      e.precio_fabrica = 'Debe ser mayor a 0'
    if (!form.precio_almacen)        e.precio_almacen = 'Campo obligatorio'
    else if (parseFloat(form.precio_almacen) <= 0)
      e.precio_almacen = 'Debe ser mayor a 0'
    const iva = parseFloat(form.iva)
    if (isNaN(iva) || iva < 0 || iva > 100)
      e.iva = 'Debe estar entre 0 y 100'
    const stock = parseInt(form.stock, 10)
    if (isNaN(stock) || stock < 0)
      e.stock = 'No puede ser negativo'
    const stockMin = parseInt(form.stock_minimo, 10)
    if (isNaN(stockMin) || stockMin < 0)
      e.stock_minimo = 'No puede ser negativo'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setSaving(true)
    try {
      const payload = {
        ...form,
        precio_fabrica:  parseFloat(form.precio_fabrica),
        precio_almacen:  parseFloat(form.precio_almacen),
        iva:             parseFloat(form.iva),
        stock:           parseInt(form.stock, 10),
        stock_minimo:    parseInt(form.stock_minimo, 10),
      }
      if (isEdit) {
        await updateProducto(producto.id, payload)
        toast.success('Producto actualizado')
      } else {
        await createProducto(payload)
        toast.success('Producto creado')
      }
      onSave()
    } catch (err) {
      toast.error(err.displayMessage || 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  return (
    /* Overlay */
    <div
      className="fixed inset-0 z-50 modal-overlay flex items-center justify-center p-3 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Panel */}
      <div className="glass-card w-full max-w-2xl max-h-[94vh] flex flex-col animate-slide-up shadow-2xl shadow-black/20 dark:shadow-black/60">

        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
              {isEdit ? 'Editar Producto' : 'Nuevo Producto'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEdit ? `Modificando ${producto.codigo}` : 'Completa los datos del repuesto'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200
                       hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="px-4 sm:px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">

            {/* Código interno */}
            <Field label="Código Interno" required error={errors.codigo}>
              <input
                id="field-codigo"
                className="input-base"
                placeholder="ej. REP-001"
                value={form.codigo}
                onChange={set('codigo')}
              />
            </Field>

            {/* Código proveedor */}
            <Field label="Código Proveedor" error={errors.codigo_proveedor}>
              <input
                id="field-codigo-proveedor"
                className="input-base"
                placeholder="ej. FAB-2045-X"
                value={form.codigo_proveedor}
                onChange={set('codigo_proveedor')}
              />
            </Field>

            {/* Código de barras */}
            <div className="sm:col-span-2">
              <Field
                label="Código de Barras"
                error={errors.codigo_barras}
                hint="Puedes escanear o digitar el código de barras del repuesto"
              >
                <div className="relative">
                  <Barcode className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    id="field-codigo-barras"
                    className="input-base pl-9"
                    placeholder="ej. 7702011019283"
                    value={form.codigo_barras}
                    onChange={set('codigo_barras')}
                  />
                </div>
              </Field>
            </div>

            {/* Nombre */}
            <div className="sm:col-span-2">
              <Field label="Nombre del repuesto" required error={errors.nombre}>
                <input
                  id="field-nombre"
                  className="input-base"
                  placeholder="ej. Filtro de aceite motor 1.6"
                  value={form.nombre}
                  onChange={set('nombre')}
                />
              </Field>
            </div>

            {/* Descripción */}
            <div className="sm:col-span-2">
              <Field label="Descripción" error={errors.descripcion}>
                <input
                  id="field-descripcion"
                  className="input-base"
                  placeholder="ej. H CON RESISTOR 1.5 ROSCA 12×19mm"
                  value={form.descripcion}
                  onChange={set('descripcion')}
                />
              </Field>
            </div>

            {/* Categoría */}
            <Field label="Categoría" required error={errors.categoria}>
              <input
                id="field-categoria"
                className="input-base"
                placeholder="ej. Motor, Frenos, Eléctrico…"
                list="categorias-list"
                value={form.categoria}
                onChange={set('categoria')}
              />
              <datalist id="categorias-list">
                {categorias.map((c) => <option key={c} value={c} />)}
              </datalist>
            </Field>

            {/* Proveedor */}
            <Field label="Proveedor" error={errors.proveedor}>
              <input
                id="field-proveedor"
                className="input-base"
                placeholder="ej. RB MULTISERVICIOS, KOREATOS…"
                list="proveedores-list"
                value={form.proveedor}
                onChange={set('proveedor')}
              />
              <datalist id="proveedores-list">
                {proveedores.map((p) => <option key={p} value={p} />)}
              </datalist>
            </Field>

            {/* IVA */}
            <Field label="IVA (%)" required error={errors.iva}>
              <input
                id="field-iva"
                type="number"
                step="0.01"
                min="0"
                max="100"
                className="input-base"
                placeholder="19"
                value={form.iva}
                onChange={set('iva')}
              />
            </Field>

            {/* Precio fábrica */}
            <Field label="Precio sin IVA (COP)" required error={errors.precio_fabrica}>
              <input
                id="field-precio-fabrica"
                type="number"
                min="0"
                step="1"
                className="input-base"
                placeholder="ej. 5500"
                value={form.precio_fabrica}
                onChange={set('precio_fabrica')}
              />
            </Field>

            {/* Precio almacén + botón calcular */}
            <Field label="Precio Unitario (COP)" required error={errors.precio_almacen}>
              <div className="flex gap-2">
                <input
                  id="field-precio-almacen"
                  type="number"
                  min="0"
                  step="1"
                  className="input-base flex-1"
                  placeholder="ej. 6545"
                  value={form.precio_almacen}
                  onChange={set('precio_almacen')}
                />
                <button
                  type="button"
                  onClick={calcularSugerido}
                  title="Calcular precio sugerido (P. Fábrica × (1 + IVA/100))"
                  className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2.5
                             bg-slate-100 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-indigo-600/20
                             border border-slate-200 dark:border-slate-700
                             hover:border-indigo-300 dark:hover:border-indigo-500/50
                             text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-300
                             text-xs font-medium rounded-lg transition-all duration-200"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Calcular</span>
                </button>
              </div>
            </Field>

            {/* Stock inicial */}
            <Field label="Stock inicial" required error={errors.stock}>
              <input
                id="field-stock"
                type="number"
                min="0"
                step="1"
                className="input-base"
                placeholder="0"
                value={form.stock}
                onChange={set('stock')}
              />
            </Field>

            {/* Stock mínimo */}
            <Field
              label="Stock Mínimo"
              required
              error={errors.stock_minimo}
              hint="Alerta cuando el stock caiga por debajo de este valor"
            >
              <div className="relative">
                <ShieldAlert className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500 pointer-events-none" />
                <input
                  id="field-stock-minimo"
                  type="number"
                  min="0"
                  step="1"
                  className="input-base pl-9"
                  placeholder="5"
                  value={form.stock_minimo}
                  onChange={set('stock_minimo')}
                />
              </div>
            </Field>

            {/* Notas */}
            <div className="sm:col-span-2">
              <Field label="Notas" error={errors.notas}>
                <textarea
                  id="field-notas"
                  className="input-base resize-none"
                  rows={3}
                  placeholder="Observaciones, referencias cruzadas, compatibilidades…"
                  value={form.notas}
                  onChange={set('notas')}
                />
              </Field>
            </div>

          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-4 sm:px-6 py-4 border-t border-slate-200 dark:border-slate-800">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancelar
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={saving}
            className="btn-primary disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Guardando…</>
              : <><Save className="w-4 h-4" /> {isEdit ? 'Guardar cambios' : 'Crear producto'}</>
            }
          </button>
        </div>

      </div>
    </div>
  )
}
