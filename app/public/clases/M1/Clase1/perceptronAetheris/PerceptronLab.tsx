import * as React from "react"
import "../../../../../src/classes/class-viewer.css"
import "./perceptron-lab.css"
import Graficas, { Contribucion } from "./Graficas"
import { N_PIXELES, canvasAVector, entrenar, escalon, puntaje, type Modelo, type Muestra } from "./perceptron"

const SIZE = 280
const VACIO = () => new Array<number>(N_PIXELES).fill(0)

/* El dataset y el modelo sobreviven al cerrar y volver a abrir la clase (se pierden al recargar). */
const sesion: { datos: Muestra[]; modelo: Modelo | null; letra: string; lr: string; epochs: number } = {
  datos: [],
  modelo: null,
  letra: "C",
  lr: "0.1",
  epochs: 100,
}

/* ---- Lienzo de dibujo ---- */
type LienzoHandle = { limpiar: () => void }

const Lienzo = React.forwardRef<LienzoHandle, { onChange: (v: number[]) => void }>(function Lienzo({ onChange }, ref) {
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const ultimo = React.useRef<[number, number] | null>(null)
  const ctx = () => canvas.current!.getContext("2d", { willReadFrequently: true })!

  const limpiar = React.useCallback(() => {
    const c = ctx()
    c.fillStyle = "#000"
    c.fillRect(0, 0, SIZE, SIZE)
    onChange(VACIO())
  }, [onChange])

  React.useImperativeHandle(ref, () => ({ limpiar }), [limpiar])
  React.useEffect(limpiar, [limpiar])

  const punto = (e: React.PointerEvent): [number, number] => {
    const r = canvas.current!.getBoundingClientRect()
    return [((e.clientX - r.left) * SIZE) / r.width, ((e.clientY - r.top) * SIZE) / r.height]
  }
  const trazar = (a: [number, number], b: [number, number]) => {
    const c = ctx()
    c.strokeStyle = "#fff"
    c.lineWidth = 24
    c.lineCap = c.lineJoin = "round"
    c.beginPath()
    c.moveTo(...a)
    c.lineTo(...b)
    c.stroke()
    onChange(canvasAVector(c, SIZE))
  }
  const soltar = () => (ultimo.current = null)

  return (
    <canvas
      ref={canvas}
      className="pl-canvas"
      width={SIZE}
      height={SIZE}
      aria-label="Lienzo para dibujar una letra"
      onPointerDown={(e) => {
        if (e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        ultimo.current = punto(e)
        trazar(ultimo.current, ultimo.current)
      }}
      onPointerMove={(e) => {
        if (!ultimo.current) return
        const p = punto(e)
        trazar(ultimo.current, p)
        ultimo.current = p
      }}
      onPointerUp={soltar}
      onPointerCancel={soltar}
    />
  )
})

/* ---- Rejilla 8×8 en escala de grises (valores en [0, 1]) ---- */
function Rejilla({ valores, titulos, etiqueta }: { valores: number[]; titulos: string[]; etiqueta: string }) {
  return (
    <figure className="pl-figura">
      <div className="pl-rejilla" role="img" aria-label={etiqueta}>
        {valores.map((v, i) => {
          const g = Math.round(v * 255)
          return <span key={i} title={titulos[i]} style={{ background: `rgb(${g},${g},${g})` }} />
        })}
      </div>
      <figcaption>{etiqueta}</figcaption>
    </figure>
  )
}

/* ---- Botón de tema ---- */
const CLAVE_TEMA = "aetheris-tema"

function BotonTema({ claro, onClick }: { claro: boolean; onClick: () => void }) {
  const texto = claro ? "Cambiar a modo oscuro" : "Cambiar a modo claro"
  return (
    <button type="button" className="cv-close pl-tema" onClick={onClick} aria-label={texto} title={texto}>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {claro ? (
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

/* ---- Aplicación ---- */
export default function PerceptronLab({ onClose }: { onClose: () => void }) {
  const [datos, setDatos] = React.useState(sesion.datos)
  const [modelo, setModelo] = React.useState(sesion.modelo)
  const [letra, setLetra] = React.useState(sesion.letra)
  const [lr, setLr] = React.useState(sesion.lr)
  const [epochs, setEpochs] = React.useState(sesion.epochs)
  const [vector, setVector] = React.useState(VACIO)
  const [aviso, setAviso] = React.useState(false)
  const lienzo = React.useRef<LienzoHandle>(null)
  const panel = React.useRef<HTMLElement>(null)
  const [corrida, setCorrida] = React.useState(0)
  const [claro, setClaro] = React.useState(() => localStorage.getItem(CLAVE_TEMA) === "claro")

  React.useEffect(() => localStorage.setItem(CLAVE_TEMA, claro ? "claro" : "oscuro"), [claro])

  // tras pulsar "Entrenar", baja hasta las gráficas
  React.useEffect(() => {
    if (corrida) panel.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [corrida])

  React.useEffect(() => {
    Object.assign(sesion, { datos, modelo, letra, lr, epochs })
  }, [datos, modelo, letra, lr, epochs])

  // cerrar con Escape y bloquear el scroll de la página de fondo
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  const onDibujo = React.useCallback((v: number[]) => {
    setVector(v)
    setAviso(false)
  }, [])

  const positivas = datos.filter((d) => d.y === 1).length
  const negativas = datos.length - positivas
  const puedeEntrenar = positivas >= 1 && negativas >= 1
  const dibujado = vector.some((v) => v > 0)
  const tasa = Number(lr)
  const tasaValida = tasa >= 0.0001 && tasa <= 1000

  const guardar = (y: 0 | 1) => {
    if (!dibujado) return setAviso(true)
    setDatos((d) => [...d, { x: vector, y }])
    lienzo.current?.limpiar()
  }
  const reiniciarDataset = () => {
    setDatos([])
    lienzo.current?.limpiar()
  }
  // sin modelo no hay curva, predicción ni pesos: igual que al abrir la clase
  const reiniciarModelo = () => setModelo(null)

  const z = modelo ? puntaje(vector, modelo) : 0

  return (
    <div className={"cv-root pl-root" + (claro ? " pl-claro" : "")} role="dialog" aria-modal="true" aria-label="Módulo 1 · Clase 1">
      <header className="cv-top">
        <div className="cv-crumb">
          <span className="cv-crumb-mod">Módulo 1</span>
          <span className="cv-crumb-sep">/</span>
          <span>Clase 1 · El Perceptrón</span>
        </div>
        <BotonTema claro={claro} onClick={() => setClaro((v) => !v)} />
        <button type="button" className="cv-close" onClick={onClose}>
          Cerrar <kbd>Esc</kbd>
        </button>
      </header>

      <div className="cv-scroll">
        <div className="pl">
          <h1>El Perceptrón de Rosenblatt en tu Navegador</h1>
          <p className="pl-sub">Aetheris Lab · Semillero de Investigación en Machine Learning (ITM) — Clase 1: El Límite Lineal</p>

          <div className="pl-layout">
            <aside className="pl-card">
              <h2>Hiperparámetros del Modelo</h2>
              <label>
                Letra a reconocer (tu inicial)
                <input value={letra} onFocus={(e) => e.target.select()} onChange={(e) => setLetra(e.target.value.slice(-1).toUpperCase())} />
              </label>
              <label title="Prueba valores extremos (ej. 50.0 o 100.0) para observar el Reto de Profundización.">
                Tasa de Aprendizaje (η)
                <input type="number" min={0.0001} max={1000} step="any" value={lr} onChange={(e) => setLr(e.target.value)} />
                <small>{tasaValida ? "Reto: prueba 50 o 100." : "Usa un valor entre 0.0001 y 1000."}</small>
              </label>
              <label>
                Épocas máximas: <b>{epochs}</b>
                <input type="range" min={10} max={500} step={10} value={epochs} onChange={(e) => setEpochs(Number(e.target.value))} />
              </label>

              <h2>Dataset en Vivo</h2>
              <div className="pl-metricas">
                <div>
                  <small>Clase 1 ({letra})</small>
                  <strong>{positivas}</strong>
                </div>
                <div>
                  <small>Clase 0 (Otras)</small>
                  <strong>{negativas}</strong>
                </div>
              </div>
              <button type="button" onClick={reiniciarDataset} disabled={datos.length === 0}>
                Reiniciar Dataset
              </button>
              <button type="button" onClick={reiniciarModelo} disabled={!modelo}>
                Reiniciar Modelo
              </button>
            </aside>

            <div className="pl-columnas">
              <section className="pl-card">
                <h2>1. Dibuja una letra</h2>
                <p>
                  Dibuja la letra <b>{letra}</b> o cualquier otra letra distinta:
                </p>
                <Lienzo ref={lienzo} onChange={onDibujo} />
                <div className="pl-botones">
                  <button type="button" onClick={() => guardar(1)}>
                    Guardar como mi letra ({letra})
                  </button>
                  <button type="button" onClick={() => guardar(0)}>
                    Guardar como otra letra
                  </button>
                </div>
                <button type="button" onClick={() => lienzo.current?.limpiar()}>
                  Limpiar lienzo
                </button>
                {aviso ? <p className="pl-aviso is-warn">Dibuja algo antes de guardar.</p> : null}
              </section>

              <section className="pl-card">
                <h2>2. Visión de la Máquina (8×8)</h2>
                <p>
                  Así se ve tu dibujo comprimido en un vector <b>x</b> ∈ ℝ⁶⁴:
                </p>
                <Rejilla valores={vector} titulos={vector.map((v) => v.toFixed(2))} etiqueta="Entrada real al Perceptrón (64 píxeles)" />

                <h2>3. Entrenamiento</h2>
                {!puedeEntrenar ? (
                  <p className="pl-aviso">Guarda al menos 1 ejemplo de tu letra y 1 ejemplo de otra letra para entrenar.</p>
                ) : null}
                <button type="button" className="pl-primario" disabled={!puedeEntrenar || !tasaValida} onClick={() => {
                    setModelo(entrenar(datos, tasa, epochs))
                    setCorrida((c) => c + 1)
                  }}>
                  Entrenar Perceptrón
                </button>
              </section>

              <section className="pl-card">
                <h2>4. Predicción en Tiempo Real</h2>
                {!modelo ? (
                  <p className="pl-aviso is-warn">Entrena el modelo primero para probar predicciones en vivo.</p>
                ) : (
                  <>
                    <div aria-live="polite">
                      {!dibujado ? (
                        <p className="pl-aviso">Dibuja una letra en el lienzo para clasificarla.</p>
                      ) : escalon(z) === 1 ? (
                        <p className="pl-aviso is-ok">¡Es la letra {letra}! (Clase 1)</p>
                      ) : (
                        <p className="pl-aviso is-no">No es {letra} (Clase 0)</p>
                      )}
                    </div>
                    <div className="pl-metricas" title="Si z ≥ 0 clasifica como 1; si z < 0 clasifica como 0.">
                      <div>
                        <small>Producto punto + sesgo (z = x·w + b)</small>
                        <strong>{z.toFixed(4)}</strong>
                      </div>
                    </div>
                    <Contribucion modelo={modelo} datos={datos} vector={vector} />
                  </>
                )}
              </section>
            </div>
          </div>

          {modelo ? (
            <section ref={panel} key={corrida} className="pl-resultados" aria-label="Visualizaciones del entrenamiento">
              <h2>Radiografía del modelo</h2>
              <Graficas modelo={modelo} datos={datos} vector={vector} />
            </section>
          ) : null}
        </div>
      </div>
    </div>
  )
}
