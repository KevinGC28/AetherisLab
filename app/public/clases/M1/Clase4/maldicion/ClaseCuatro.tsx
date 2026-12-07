import * as React from "react"
import "../../../../../src/classes/class-viewer.css"
import "../../Clase1/perceptronAetheris/perceptron-lab.css"
import "../../Clase1/perceptronAetheris/activaciones.css"
import "./maldicion.css"
import { BotonTema, useClaro } from "../../../../../src/tema"
import Plano from "./Plano"
import Graficas, { useDiferido } from "./Graficas"
import Rescate from "./Rescate"
import { Adivina, Calculos, Quiz } from "./Entrena"
import CodigoPractica from "./CodigoPractica"
import { AZAR, MAX_RUIDO, N_TEST, distanciasConsulta, evaluar, vecinos, type Punto } from "./nucleo"

const PASOS = [
  ["md-tortura", "1 · Tortura"],
  ["md-distancias", "2 · Distancias"],
  ["md-graficas", "3 · La maldición"],
  ["md-rescate", "4 · Rescate PCA"],
  ["md-calculos", "5 · Cálculos"],
  ["md-adivina", "6 · Adivina"],
  ["md-codigo", "7 · Código"],
  ["md-quiz", "8 · Quiz"],
]
const INICIO: Punto = { lat: 6.252, lon: -75.572 }
const miles = (v: number) => v.toLocaleString("es-CO")
// deslizador logarítmico: más precisión donde hay pocas columnas
const aColumnas = (p: number) => Math.round(Math.pow(MAX_RUIDO + 1, p / 1000) - 1)
const aPosicion = (d: number) => Math.round((1000 * Math.log(d + 1)) / Math.log(MAX_RUIDO + 1))

export default function ClaseCuatro({ onClose }: { onClose: () => void }) {
  const claro = useClaro()
  const [ruido, setRuido] = React.useState(0)
  const [escala, setEscala] = React.useState(0.5)
  const [k, setK] = React.useState(7)
  const [n, setN] = React.useState(5)
  const [punto, setPunto] = React.useState(INICIO)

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

  const [medida] = useDiferido(() => evaluar(ruido, escala, k), [ruido, escala, k])
  const distancias = React.useMemo(() => distanciasConsulta(punto, ruido, escala), [punto, ruido, escala])
  const cercanos = vecinos(distancias, k)
  const min = Math.min(...distancias)
  const max = Math.max(...distancias)
  const media = distancias.reduce((s, v) => s + v, 0) / distancias.length
  const brecha = (max - min) / min

  const plano = <Plano punto={punto} onPunto={setPunto} ruido={ruido} escala={escala} k={k} />
  const control = (etiqueta: string, valor: number, cambiar: (v: number) => void, min: number, max: number, paso: number) => (
    <label>
      <span>
        {etiqueta} = <b>{valor}</b>
      </span>
      <input type="range" min={min} max={max} step={paso} value={valor} onChange={(e) => cambiar(+e.target.value)} />
    </label>
  )

  return (
    <div className={"cv-root pl-root" + (claro ? " pl-claro" : "")} role="dialog" aria-modal="true" aria-label="Módulo 1 · Clase 4">
      <header className="cv-top">
        <div className="cv-crumb">
          <span className="cv-crumb-mod">Módulo 1</span>
          <span className="cv-crumb-sep">/</span>
          <span>Clase 4 · Maldición Dimensional</span>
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

      {/* la prueba de tortura queda siempre a la mano */}
      <div className="md-barra pl">
        <p aria-live="polite">
          <b>{miles(ruido)}</b> columnas basura · precisión <b>{medida ? Math.round(medida.precision * 100) + " %" : "…"}</b>
        </p>
        <input
          type="range"
          min={0}
          max={1000}
          value={aPosicion(ruido)}
          aria-label="Columnas de ruido"
          aria-valuetext={ruido + " columnas"}
          onChange={(e) => setRuido(aColumnas(+e.target.value))}
        />
        <div>
          <button type="button" onClick={() => setRuido(Math.min(MAX_RUIDO, ruido + 10))}>
            Inyectar +10
          </button>
          <button type="button" onClick={() => setRuido(100)}>
            Saltar a 100
          </button>
          <button type="button" onClick={() => setRuido(1000)}>
            Inyectar 1.000
          </button>
          <button type="button" className="pl-primario" onClick={() => setRuido(5000)}>
            Golpe de 5.000
          </button>
          <button
            type="button"
            onClick={() => {
              setRuido(0)
              setEscala(0.5)
              setK(7)
              setN(5)
              setPunto(INICIO)
            }}
          >
            Reiniciar a estado limpio
          </button>
        </div>
      </div>

      <div className="cv-scroll">
        <div className="pl pl-activaciones">
          <h1>El Experimento del Ruido: rompiendo nuestro propio modelo</h1>
          <p className="pl-sub">
            Tomamos el KNN de Medellín y le metemos columnas que no dicen nada de la ciudad. Datos simulados; la precisión se mide en {N_TEST} puntos que el
            modelo no conoce.
          </p>

          <section id="md-tortura">
            <h2 className="pl-seccion">1. El modelo sano frente a la prueba de tortura</h2>
            <p className="pl-sub">Arrastra el “?” y mira a quién escucha. Luego inyecta ruido con la barra de arriba: los vecinos dejan de estar cerca.</p>
            <div className="pl-par md-principal">
              <div className="pl-card">{plano}</div>
              <div className="pl-card">
                {control("K vecinos", k, setK, 1, 25, 1)}
                {control("Intensidad del ruido", escala, setEscala, 0.1, 1, 0.05)}
                <p className="pl-lectura">Las 8 columnas reales están estandarizadas (desviación 1). Intensidad 0.5 = cada columna basura varía la mitad que una real.</p>
                <div className="pl-metricas">
                  <div>
                    <small>Precisión</small>
                    <strong>{medida ? Math.round(medida.precision * 100) + " %" : "…"}</strong>
                  </div>
                  <div>
                    <small>Adivinando</small>
                    <strong>{Math.round(AZAR * 100)} %</strong>
                  </div>
                </div>
                <p className="pl-datos">Columnas: 8 de ciudad (ubicación, aire, tráfico) + {miles(ruido)} de ruido.</p>
              </div>
            </div>
          </section>

          <section id="md-distancias">
            <h2 className="pl-seccion">2. El vecino más cercano frente al más lejano</h2>
            <p className="pl-sub">Cada raya es la distancia desde tu punto a uno de los 150 registros. El eje empieza en cero.</p>
            <div className="pl-card">
              <svg className="md-tira" viewBox="0 0 800 90" role="img" aria-label="Distancias desde el punto de consulta">
                <line className="pl-eje" x1={10} x2={790} y1={60} y2={60} />
                {Array.from(distancias, (d, j) => (
                  <line key={j} className={cercanos.includes(j) ? "is-vecino" : ""} x1={10 + (d / (max * 1.03)) * 780} x2={10 + (d / (max * 1.03)) * 780} y1={30} y2={60} />
                ))}
                <text x={10} y={80}>
                  0
                </text>
                <text x={790} y={80} textAnchor="end">
                  {(max * 1.03).toFixed(1)}
                </text>
              </svg>
              <div className="pl-metricas">
                <div>
                  <small>Más cercano</small>
                  <strong>{min.toFixed(2)}</strong>
                </div>
                <div>
                  <small>Media</small>
                  <strong>{media.toFixed(2)}</strong>
                </div>
                <div>
                  <small>Más lejano</small>
                  <strong>{max.toFixed(2)}</strong>
                </div>
                <div>
                  <small>Brecha (lejano − cercano) / cercano</small>
                  <strong>{Math.round(brecha * 100)} %</strong>
                </div>
              </div>
              <p className={"pl-aviso" + (brecha < 0.25 ? " is-no" : brecha < 1 ? " is-warn" : "")}>
                {brecha < 0.25
                  ? "Todos están casi a la misma distancia: hablar de “vecindario cercano” ya no tiene sentido."
                  : brecha < 1
                    ? "Las distancias se están apelmazando."
                    : "Hay vecinos claramente cercanos y otros claramente lejanos."}
              </p>
              <div className="pl-deslizadores">
                {control("K vecinos", k, setK, 1, 25, 1)}
                {control("Intensidad del ruido", escala, setEscala, 0.1, 1, 0.05)}
              </div>
            </div>
            <div className="pl-par pl-ajustes pl-arriba">
              <div className="pl-card">
                <h2>Mueve tu punto de referencia</h2>
                {plano}
              </div>
              <div className="pl-card">
                <h2>Tus {k} vecinos frente al más lejano</h2>
                {[...cercanos.map((j, i) => ["Vecino " + (i + 1), distancias[j]] as const), ["El más lejano", max] as const].map(([t, d]) => (
                  <div key={t} className="md-fila">
                    <span>{t}</span>
                    <i style={{ width: `${(d / max) * 100}%` }} className={t === "El más lejano" ? "is-lejano" : ""} />
                    <b>{d.toFixed(1)}</b>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section id="md-graficas">
            <h2 className="pl-seccion">3. La maldición de la dimensionalidad</h2>
            <p className="pl-sub">Pasa el cursor para leer cada etapa y haz clic para inyectar ese nivel de ruido en toda la página.</p>
            <Graficas ruido={ruido} onRuido={setRuido} escala={escala} k={k} componentes={n} />
          </section>

          <section id="md-rescate">
            <h2 className="pl-seccion">4. Rescate con PCA</h2>
            <p className="pl-sub">
              PCA combina las columnas en unas pocas “direcciones principales”, las de mayor variación, y KNN vuelve a medir solo en ellas.
            </p>
            <Rescate ruido={ruido} escala={escala} k={k} n={n} onN={setN} />
          </section>

          <section id="md-calculos">
            <h2 className="pl-seccion">5. Entrena el cálculo</h2>
            <p className="pl-sub">Ejercicios ilimitados con números nuevos cada vez.</p>
            <Calculos />
          </section>

          <section id="md-adivina">
            <h2 className="pl-seccion">6. Adivina antes de ver</h2>
            <p className="pl-sub">Apuesta qué pasará y compáralo con el experimento real.</p>
            <Adivina />
          </section>

          <section id="md-codigo">
            <h2 className="pl-seccion">7. Código puro</h2>
            <p className="pl-sub">
              Python con NumPy (ya disponible como np). Primero juega con los parámetros y luego escribe las piezas. La primera ejecución puede tardar cerca de un
              minuto.
            </p>
            <CodigoPractica />
          </section>

          <section id="md-quiz">
            <h2 className="pl-seccion">8. Ponte a prueba</h2>
            <Quiz />
          </section>
        </div>
      </div>
    </div>
  )
}
