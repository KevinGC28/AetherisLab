/* Tema claro/oscuro de todo el sitio: se guarda en el navegador y se marca en <html data-tema>. */
import * as React from "react"

const CLAVE = "aetheris-tema"
const oyentes = new Set<() => void>()
let claro = localStorage.getItem(CLAVE) === "claro"

const aplicar = () => (document.documentElement.dataset.tema = claro ? "claro" : "oscuro")
aplicar()

function alternar() {
  claro = !claro
  localStorage.setItem(CLAVE, claro ? "claro" : "oscuro")
  aplicar()
  oyentes.forEach((f) => f())
}

const suscribir = (f: () => void) => {
  oyentes.add(f)
  return () => void oyentes.delete(f)
}

export const useClaro = () => React.useSyncExternalStore(suscribir, () => claro)

export function BotonTema({ className }: { className?: string }) {
  const esClaro = useClaro()
  const texto = esClaro ? "Cambiar a modo oscuro" : "Cambiar a modo claro"
  return (
    <button type="button" className={className} onClick={alternar} aria-label={texto} title={texto}>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {esClaro ? (
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        )}
      </svg>
    </button>
  )
}
