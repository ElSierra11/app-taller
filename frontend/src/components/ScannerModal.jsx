import { useEffect, useRef, useState } from 'react'
import { X, Camera, RefreshCw } from 'lucide-react'
import { Html5Qrcode } from 'html5-qrcode'
import toast from 'react-hot-toast'

export default function ScannerModal({ onClose, onScan }) {
  const [cameras, setCameras] = useState([])
  const [activeCameraId, setActiveCameraId] = useState('')
  const [loading, setLoading] = useState(true)
  const [permissionError, setPermissionError] = useState(false)
  const scannerRef = useRef(null)
  const scannerInstance = useRef(null)

  // Consultar cámaras disponibles
  useEffect(() => {
    Html5Qrcode.getCameras()
      .then((devices) => {
        if (devices && devices.length > 0) {
          setCameras(devices)
          // Preferir cámara trasera por defecto
          const backCamera = devices.find((d) =>
            d.label.toLowerCase().includes('back') ||
            d.label.toLowerCase().includes('trasera') ||
            d.label.toLowerCase().includes('environment')
          )
          setActiveCameraId(backCamera ? backCamera.id : devices[0].id)
        } else {
          toast.error('No se detectaron cámaras en este dispositivo')
        }
        setLoading(false)
      })
      .catch((err) => {
        console.error('Error al obtener cámaras:', err)
        setPermissionError(true)
        setLoading(false)
        toast.error('Permiso de cámara denegado o no disponible')
      })

    return () => {
      // Limpieza al desmontar
      stopScanner()
    }
  }, [])

  // Iniciar el escáner cuando tengamos una cámara activa
  useEffect(() => {
    if (!activeCameraId) return

    // Detener escáner anterior si existía
    stopScanner().then(() => {
      startScanner(activeCameraId)
    })

    return () => {
      stopScanner()
    }
  }, [activeCameraId])

  const startScanner = async (cameraId) => {
    try {
      const html5QrCode = new Html5Qrcode('scanner-view')
      scannerInstance.current = html5QrCode

      await html5QrCode.start(
        cameraId,
        {
          fps: 15,
          qrbox: (width, height) => {
            // Ajustar el recuadro para que sea ideal para códigos de barra largos
            const minSize = Math.min(width, height)
            const boxWidth = Math.floor(width * 0.8)
            const boxHeight = Math.floor(minSize * 0.45)
            return { width: boxWidth, height: boxHeight }
          },
          aspectRatio: 1.0,
        },
        (decodedText) => {
          // Éxito al escanear
          onScan(decodedText)
          toast.success(`Código escaneado: ${decodedText}`)
          onClose()
        },
        (errorMessage) => {
          // Error callback silencioso (se dispara por cada frame no decodificado)
        }
      )
    } catch (err) {
      console.error('Error al iniciar el escáner:', err)
      toast.error('No se pudo iniciar la cámara seleccionada')
    }
  }

  const stopScanner = async () => {
    if (scannerInstance.current && scannerInstance.current.isScanning) {
      try {
        await scannerInstance.current.stop()
      } catch (err) {
        console.error('Error al detener el escáner:', err)
      }
      scannerInstance.current = null
    }
  }

  const handleCameraChange = (e) => {
    setActiveCameraId(e.target.value)
  }

  return (
    <div
      className="fixed inset-0 z-50 modal-overlay flex items-center justify-center p-3 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="glass-card w-full max-w-md max-h-[90vh] flex flex-col animate-slide-up shadow-2xl shadow-black/30 dark:shadow-black/60">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">Escanear Código</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Visor de Cámara */}
        <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden min-h-[300px]">
          
          {/* El div donde html5-qrcode va a renderizar el video */}
          <div id="scanner-view" className="w-full h-full max-h-[350px]"></div>

          {/* Animación del visor de escaneo */}
          {!loading && !permissionError && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              {/* Contenedor del recuadro del scanner */}
              <div className="w-[80%] h-[160px] border-2 border-indigo-500/50 rounded-lg relative flex flex-col justify-between p-1 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                {/* Esquinas estilizadas */}
                <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-indigo-400 -mt-[2px] -ml-[2px] rounded-tl"></div>
                <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-indigo-400 -mt-[2px] -mr-[2px] rounded-tr"></div>
                <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-indigo-400 -mb-[2px] -ml-[2px] rounded-bl"></div>
                <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-indigo-400 -mb-[2px] -mr-[2px] rounded-br"></div>

                {/* Línea láser animada */}
                <div className="w-full h-[2px] bg-red-500 animate-pulse relative shadow-[0_0_8px_#ef4444] top-1/2 -translate-y-1/2"></div>
              </div>
            </div>
          )}

          {/* Cargador */}
          {loading && (
            <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center gap-3">
              <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
              <p className="text-xs text-slate-400 font-medium">Iniciando cámara...</p>
            </div>
          )}

          {/* Error de permisos */}
          {permissionError && (
            <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center p-6 text-center gap-3">
              <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <X className="w-6 h-6 text-red-400" />
              </div>
              <p className="text-sm font-semibold text-slate-200">Acceso a cámara denegado</p>
              <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
                Por favor, habilita los permisos de cámara para esta pestaña en la configuración del navegador para poder escanear repuestos.
              </p>
            </div>
          )}
        </div>

        {/* Footer / Selector de Cámara */}
        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 flex flex-col gap-2">
          {cameras.length > 1 && (
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-500 dark:text-slate-450 uppercase tracking-wider">
                Seleccionar Cámara
              </label>
              <select
                value={activeCameraId}
                onChange={handleCameraChange}
                className="input-base text-xs py-1.5 cursor-pointer appearance-none"
              >
                {cameras.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label || `Cámara ${cameras.indexOf(c) + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="flex justify-between items-center mt-1">
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              Coloca el código frente a la cámara
            </span>
            <button onClick={onClose} className="btn-secondary py-1 px-3 text-xs">
              Cancelar
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
