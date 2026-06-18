import { useEffect, useRef } from 'react'
import { X, Printer } from 'lucide-react'
import JsBarcode from 'jsbarcode'
import QRCode from 'qrcode'
import toast from 'react-hot-toast'

// Detecta si el tema actual es oscuro
function isDarkMode() {
  return document.documentElement.classList.contains('dark')
}

export default function BarcodeQRModal({ producto, onClose }) {
  const barcodeRef = useRef(null)
  const qrRef = useRef(null)
  const printBarcodeRef = useRef(null)
  const printQrRef = useRef(null)

  const valueToEncode = producto.codigo_barras || producto.codigo
  const isFallback = !producto.codigo_barras

  useEffect(() => {
    if (!producto) return

    const dark = isDarkMode()

    // Generar código de barras en pantalla (adapta colores al tema)
    try {
      JsBarcode(barcodeRef.current, valueToEncode, {
        format: "CODE128",
        lineColor: dark ? "#f1f5f9" : "#1e293b",  // slate-100 en dark, slate-800 en light
        background: "transparent",
        width: 2,
        height: 60,
        displayValue: true,
        font: "monospace",
        fontSize: 12,
        textPosition: "bottom",
      })
    } catch (err) {
      console.error("Error generando código de barras:", err)
    }

    // Generar código de barras de impresión (blanco y negro estricto)
    try {
      JsBarcode(printBarcodeRef.current, valueToEncode, {
        format: "CODE128",
        lineColor: "#000000",
        background: "#ffffff",
        width: 2,
        height: 65,
        displayValue: true,
        font: "monospace",
        fontSize: 14,
        textPosition: "bottom",
      })
    } catch (err) {
      console.error("Error generando código de barras de impresión:", err)
    }

    // Generar QR de pantalla (adapta colores al tema)
    QRCode.toCanvas(qrRef.current, valueToEncode, {
      width: 140,
      margin: 1,
      color: dark
        ? { dark: "#f1f5f9", light: "#0f172a" }   // dark mode
        : { dark: "#1e293b", light: "#f8fafc" }    // light mode
    }, (err) => {
      if (err) console.error("Error generando QR:", err)
    })

    // Generar QR de impresión (blanco y negro)
    QRCode.toCanvas(printQrRef.current, valueToEncode, {
      width: 130,
      margin: 1,
      color: { dark: "#000000", light: "#ffffff" }
    }, (err) => {
      if (err) console.error("Error generando QR de impresión:", err)
    })
  }, [producto, valueToEncode])

  const handlePrint = () => {
    window.print()
    toast.success('Abriendo diálogo de impresión')
  }

  return (
    <>
      {/* Estilos para impresión */}
      <style>{`
        #print-label-area {
          display: none;
        }
        @media print {
          /* Ocultar todo lo demás de la página */
          body * {
            visibility: hidden !important;
          }
          #print-label-area, #print-label-area * {
            visibility: visible !important;
          }
          #print-label-area {
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            justify-content: center !important;
            position: absolute !important;
            left: 50% !important;
            top: 50% !important;
            transform: translate(-50%, -50%) !important;
            width: 80mm !important;
            height: auto !important;
            background: white !important;
            color: black !important;
            padding: 5mm !important;
            box-sizing: border-box !important;
          }
          @page {
            size: auto;
            margin: 0;
          }
        }
      `}</style>

      {/* ── Área de Impresión (Oculta en pantalla, visible en print) ── */}
      <div id="print-label-area" className="flex flex-col items-center text-black bg-white">
        <h2 className="text-center font-bold text-sm leading-tight max-w-full truncate">
          {producto.nombre}
        </h2>
        <p className="text-xs font-mono font-semibold text-gray-700 mt-1">
          Cód: {producto.codigo}
        </p>
        {producto.proveedor && (
          <p className="text-[10px] text-gray-500 max-w-full truncate">
            Prov: {producto.proveedor}
          </p>
        )}
        
        {/* Código de Barras en Print */}
        <div className="my-2">
          <svg ref={printBarcodeRef}></svg>
        </div>

        {/* Código QR en Print */}
        <div className="mt-1">
          <canvas ref={printQrRef}></canvas>
        </div>
        
        <p className="text-[9px] text-gray-400 mt-2 font-mono">
          App Taller Inventario
        </p>
      </div>

      {/* ── Overlay Modal en Pantalla ── */}
      <div
        className="fixed inset-0 z-50 modal-overlay flex items-center justify-center p-3 sm:p-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className="glass-card w-full max-w-lg max-h-[90vh] flex flex-col animate-slide-up shadow-2xl shadow-black/20 dark:shadow-black/60">
          
          {/* Header */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Etiqueta de Escaneo</h2>
              <p className="text-xs text-slate-500 mt-0.5 max-w-[320px] truncate" title={producto.nombre}>
                {producto.nombre}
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

          {/* Contenido */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            
            {/* Alerta de fallback si usa código interno */}
            {isFallback && (
              <div className="bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 rounded-lg p-3 text-xs text-indigo-700 dark:text-indigo-300">
                ⚠️ Este producto no tiene código de barras asignado. Generando representación visual usando su <strong>Código Interno ({producto.codigo})</strong>.
              </div>
            )}

            {/* Código de barras */}
            <div className="flex flex-col items-center bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold mb-3">CÓDIGO DE BARRAS</span>
              <div className="overflow-x-auto max-w-full p-2 flex justify-center bg-transparent">
                <svg ref={barcodeRef} className="max-w-full"></svg>
              </div>
              <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-300 mt-2 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/25 px-3 py-1 rounded-md">
                {valueToEncode}
              </span>
            </div>

            {/* Código QR */}
            <div className="flex flex-col items-center bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold mb-3">CÓDIGO QR</span>
              <div className="p-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-inner flex items-center justify-center">
                <canvas ref={qrRef}></canvas>
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-t border-slate-200 dark:border-slate-800">
            <span className="text-xs text-slate-500 truncate max-w-[180px]">
              Valor: {valueToEncode}
            </span>
            <div className="flex gap-2">
              <button onClick={onClose} className="btn-secondary text-xs">
                Cerrar
              </button>
              <button
                onClick={handlePrint}
                className="btn-primary flex items-center gap-1.5 py-2 px-3 text-xs"
              >
                <Printer className="w-4 h-4" />
                Imprimir Etiqueta
              </button>
            </div>
          </div>

        </div>
      </div>
    </>
  )
}
