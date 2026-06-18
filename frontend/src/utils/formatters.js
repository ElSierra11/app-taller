/**
 * Formatea un número como moneda COP (pesos colombianos).
 * Ejemplo: 1250000 → "$ 1.250.000"
 */
export const formatCOP = (value) => {
  if (value === null || value === undefined || value === '') return '—'
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(value))
}

/**
 * Formatea una fecha ISO al formato local colombiano.
 * Ejemplo: "2024-01-15T10:30:00Z" → "15/01/2024 05:30"
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  return new Intl.DateTimeFormat('es-CO', {
    day:    '2-digit',
    month:  '2-digit',
    year:   'numeric',
    hour:   '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'America/Bogota',
  }).format(new Date(dateStr))
}

/**
 * Formatea una fecha ISO en formato corto.
 * Ejemplo: "2024-01-15T10:30:00Z" → "15 ene. 2024"
 */
export const formatDateShort = (dateStr) => {
  if (!dateStr) return '—'
  return new Intl.DateTimeFormat('es-CO', {
    day:   '2-digit',
    month: 'short',
    year:  'numeric',
    timeZone: 'America/Bogota',
  }).format(new Date(dateStr))
}

// Paleta de colores para categorías (asignación por hash del nombre)
const CATEGORY_COLORS = [
  { bg: 'bg-blue-500/10',   text: 'text-blue-400',   border: 'border border-blue-500/20' },
  { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border border-violet-500/20' },
  { bg: 'bg-emerald-500/10',text: 'text-emerald-400',border: 'border border-emerald-500/20' },
  { bg: 'bg-amber-500/10',  text: 'text-amber-400',  border: 'border border-amber-500/20' },
  { bg: 'bg-pink-500/10',   text: 'text-pink-400',   border: 'border border-pink-500/20' },
  { bg: 'bg-cyan-500/10',   text: 'text-cyan-400',   border: 'border border-cyan-500/20' },
  { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border border-orange-500/20' },
  { bg: 'bg-rose-500/10',   text: 'text-rose-400',   border: 'border border-rose-500/20' },
]

/**
 * Devuelve un objeto de clases Tailwind consistente para cada categoría,
 * derivado de un hash del nombre de la categoría.
 */
export const getCategoryColor = (category = '') => {
  let hash = 0
  for (let i = 0; i < category.length; i++) {
    hash = (hash << 5) - hash + category.charCodeAt(i)
    hash |= 0
  }
  return CATEGORY_COLORS[Math.abs(hash) % CATEGORY_COLORS.length]
}

/**
 * Calcula la variación porcentual entre dos precios.
 */
export const calcVariacion = (anterior, nuevo) => {
  if (!anterior || anterior === 0) return 0
  return (((nuevo - anterior) / anterior) * 100).toFixed(2)
}
