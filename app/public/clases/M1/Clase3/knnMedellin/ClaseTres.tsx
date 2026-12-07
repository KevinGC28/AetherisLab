import * as React from "react"
import "../../../../../src/classes/class-viewer.css"
import "../../Clase1/perceptronAetheris/perceptron-lab.css"
import "../../Clase1/perceptronAetheris/activaciones.css"
import "./knn.css"
import { BotonTema, useClaro } from "../../../../../src/tema"
import Mapa from "./Mapa"
import Practica from "./Practica"
import Programa from "./Programa"

const PASOS = [
  ["knn-explora", "1 · Explora"],
  ["knn-calcula", "2 · Calcula"],
  ["knn-programa", "3 · Programa"],
]

export default function ClaseTres({ onClose }: { onClose: () => void }) {
  const claro = useClaro()

  // cerrar con Escape y bloquear el scroll de la página de fondo
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div className={"cv-root pl-root" + (claro ? " pl-claro" : "")} role="dialog" aria-modal="true" aria-label="Módulo 1 · Clase 3">
      <header className="cv-top">
        <div className="cv-crumb">
          <span className="cv-crumb-mod">Módulo 1</span>
          <span className="cv-crumb-sep">/</span>
          <span>Clase 3 · Geometría KNN</span>
        </div>
        <BotonTema className="cv-close pl-tema" />
        <button type="button" className="cv-close" onClick={onClose}>
          Cerrar <kbd>Esc</kbd>
        </button>
      </header>
      <nav className="pl-pestanas" aria-label="Pasos de la clase">
        {PASOS.map(([id, nombre]) => (
          <button key={id} type="button" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })}>
            {nombre}
          </button>
        ))}
      </nav>
      <div className="cv-scroll">
        <div className="pl pl-activaciones">
          <h1>Brújula Urbana: clasificando Medellín</h1>
          <p className="pl-sub">K vecinos más cercanos (KNN) con datos simulados inspirados en MEData y SIATA.</p>
          <Mapa />
          <Practica />
          <Programa />
        </div>
      </div>
    </div>
  )
}
