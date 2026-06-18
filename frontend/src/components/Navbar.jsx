import { useEffect, useState } from 'react'
import { Sun, Moon, Wrench } from 'lucide-react'
import logoImg from '../assets/logo_clean.png'

// Logo imagen real — se adapta al modo claro/oscuro vía CSS filter
function DAutomotrizLogo({ className = '', dark = false }) {
  return (
    <img
      src={logoImg}
      alt="D. Automotriz"
      className={className}
      style={{
        filter: dark
          ? 'invert(1) brightness(2)'
          : 'none',
        transition: 'filter 0.3s ease',
      }}
    />
  )
}

export default function Navbar() {
  const [dark, setDark] = useState(() => {
    return document.documentElement.classList.contains('dark') ||
           localStorage.getItem('theme') === 'dark' ||
           (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)
  })

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [dark])

  return (
    <header className="sticky top-0 z-40 transition-all duration-300
                       bg-white/90 dark:bg-slate-950/90 backdrop-blur-md
                       border-b border-slate-200 dark:border-slate-800/80">
      {/* Barra de acento superior — firma visual automotriz */}
      <div className="h-1 bg-gradient-to-r from-orange-600 via-orange-400 to-amber-400" />

      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-14 sm:h-16 justify-between gap-4">

          {/* Logo imagen */}
          <DAutomotrizLogo className="h-8 sm:h-10 w-auto" dark={dark} />

          {/* Acciones */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Badge interno */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full
                            bg-orange-50 dark:bg-orange-500/10
                            border border-orange-200 dark:border-orange-500/20">
              <Wrench className="w-3 h-3 text-orange-500" />
              <span className="text-[10px] font-bold tracking-widest uppercase text-orange-600 dark:text-orange-400">
                Uso Interno
              </span>
            </div>

            {/* Toggle tema */}
            <button
              onClick={() => setDark(!dark)}
              title={dark ? 'Modo claro' : 'Modo oscuro'}
              className="p-2 rounded-lg transition-all duration-200 active:scale-95 cursor-pointer
                         text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100
                         bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700
                         border border-slate-200 dark:border-slate-700"
            >
              {dark
                ? <Sun className="w-4 h-4 text-amber-400" />
                : <Moon className="w-4 h-4 text-slate-600" />
              }
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
