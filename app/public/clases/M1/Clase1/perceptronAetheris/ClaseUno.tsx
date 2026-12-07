import * as React from "react"
import "../../../../../src/classes/class-viewer.css"
import "./perceptron-lab.css"
import "./activaciones.css"
import { BotonTema, useClaro } from "../../../../../src/tema"
import Activaciones from "./Activaciones"
import PerceptronLab from "./PerceptronLab"
import PrimerPerceptron from "./PrimerPerceptron"

const PESTANAS = [
  ["activaciones", "Funciones de activación"],
  ["primero", "Tu primer perceptrón"],
  ["cv", "Perceptrones en CV"],
] as const
type Pestana = (typeof PESTANAS)[number][0]

let ultima: Pestana = "activaciones" // se recuerda al cerrar y volver a abrir

export default function ClaseUno({ onClose }: { onClose: () => void }) {
  const claro = useClaro()
  const [pestana, setPestana] = React.useState<Pestana>(ultima)
  // hueco de la barra superior donde la pestaña de CV pone su botón "Editar perceptrón"
  const [barra, setBarra] = React.useState<HTMLDivElement | null>(null)

  const elegir = (p: Pestana) => setPestana((ultima = p))

  return (
    <div className={"cv-root pl-root" + (claro ? " pl-claro" : "")} role="dialog" aria-modal="true" aria-label="Módulo 1 · Clase 1">
      <header className="cv-top">
        <div className="cv-crumb">
          <span className="cv-crumb-mod">Módulo 1</span>
          <span className="cv-crumb-sep">/</span>
          <span>Clase 1 · El Perceptrón</span>
        </div>
        <div ref={setBarra} />
        <BotonTema className="cv-close pl-tema" />
        <button type="button" className="cv-close" onClick={onClose}>
          Cerrar <kbd>Esc</kbd>
        </button>
      </header>

      <div className="pl-pestanas" role="tablist">
        {PESTANAS.map(([id, nombre]) => (
          <button key={id} type="button" role="tab" id={"tab-" + id} aria-selected={pestana === id} onClick={() => elegir(id)}>
            {nombre}
          </button>
        ))}
      </div>

      {/* las tres quedan montadas para no perder dibujos ni código al cambiar de pestaña */}
      <div className="pl-vista" role="tabpanel" aria-labelledby="tab-activaciones" hidden={pestana !== "activaciones"}>
        <div className="cv-scroll">
          <Activaciones />
        </div>
      </div>
      <div className="pl-vista" role="tabpanel" aria-labelledby="tab-primero" hidden={pestana !== "primero"}>
        <div className="cv-scroll">
          <PrimerPerceptron />
        </div>
      </div>
      <div className="pl-vista" role="tabpanel" aria-labelledby="tab-cv" hidden={pestana !== "cv"}>
        <PerceptronLab onClose={onClose} barra={pestana === "cv" ? barra : null} />
      </div>
    </div>
  )
}
