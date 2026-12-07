import * as React from "react"
import { CAPAS, DATOS, adelante, crear, entrenarEpoca, medir, type Estado } from "./red"

const MAPA = 48
const AZUL = [57, 135, 229]
const NARANJA = [217, 89, 38]
const XS = [50, 190, 330, 470]
const posY = (capa: number, i: number) => 150 + (i - (CAPAS[capa] - 1) / 2) * 46

export default function Entrenamiento() {
  const [red, setRed] = React.useState<Estado>(() => crear())
  const [sesgo, setSesgo] = React.useState(0)
  const [dropout, setDropout] = React.useState(0.2)
  const [eta, setEta] = React.useState(0.3)
  const [velocidad, setVelocidad] = React.useState(8)
  const [corriendo, setCorriendo] = React.useState(false)
  const [sonda, setSonda] = React.useState<[number, number]>([0.2, 0.3])
  const raiz = React.useRef<HTMLElement>(null)
  const mapa = React.useRef<HTMLCanvasElement>(null)

  const epoca = React.useCallback(() => setRed((r) => entrenarEpoca(r, { sesgo, dropout, eta })), [sesgo, dropout, eta])

  React.useEffect(() => {
    if (!corriendo) return
    const reloj = setInterval(() => {
      if (raiz.current?.offsetParent) epoca() // en pausa si la pestaña de la clase está oculta
    }, 1000 / velocidad)
    return () => clearInterval(reloj)
  }, [corriendo, velocidad, epoca])

  // mapa de decisión: color según lo que la red predice en cada punto
  React.useEffect(() => {
    const ctx = mapa.current!.getContext("2d")!
    const img = ctx.createImageData(MAPA, MAPA)
    for (let f = 0; f < MAPA; f++)
      for (let c = 0; c < MAPA; c++) {
        const p = adelante(red.capas, [(c / (MAPA - 1)) * 2 - 1, 1 - (f / (MAPA - 1)) * 2], sesgo)[3][0]
        img.data.set([...AZUL.map((v, k) => NARANJA[k] + (v - NARANJA[k]) * p).map((v) => v * 0.55), 255], (f * MAPA + c) * 4)
      }
    ctx.putImageData(img, 0, 0)
  }, [red.capas, sesgo])

  const ahora = React.useMemo(() => medir(red.capas, sesgo), [red.capas, sesgo])
  // lo que pasa con el punto elegido, con las neuronas que descansaron en la última época
  const a = adelante(red.capas, sonda, sesgo, red.mascara, 1)
  const apagadas = red.mascara.flat().filter(Boolean).length
  const inactivas = [1, 2].reduce((s, l) => s + a[l].filter((v, i) => v === 0 && !red.mascara[l - 1][i]).length, 0)

  return (
    <section ref={raiz}>
      <h2 className="pl-seccion">6. Entrena una red y observa sus neuronas</h2>
      <p className="pl-sub">La red aprende a separar los puntos de dentro de un círculo (azul) de los de fuera (naranja). Las neuronas ocultas usan ReLU.</p>

      <div className="pl-card pl-ajustes">
        <div className="pl-deslizadores">
          <label>
            <span>
              Sesgo extra b = <b>{sesgo.toFixed(1)}</b>
            </span>
            <input type="range" min={-3} max={2} step={0.1} value={sesgo} onChange={(e) => setSesgo(+e.target.value)} />
          </label>
          <label>
            <span>
              Dropout = <b>{Math.round(dropout * 100)} %</b>
            </span>
            <input type="range" min={0} max={0.8} step={0.05} value={dropout} onChange={(e) => setDropout(+e.target.value)} />
          </label>
          <label>
            <span>
              Tasa de aprendizaje η = <b>{eta.toFixed(2)}</b>
            </span>
            <input type="range" min={0.01} max={2} step={0.01} value={eta} onChange={(e) => setEta(+e.target.value)} />
          </label>
          <label>
            <span>
              Velocidad = <b>{velocidad}</b> épocas/s
            </span>
            <input type="range" min={1} max={40} value={velocidad} onChange={(e) => setVelocidad(+e.target.value)} />
          </label>
        </div>
        <div className="pl-controles">
          <button type="button" className="pl-primario" onClick={() => setCorriendo((v) => !v)}>
            {corriendo ? "❚❚ Pausar" : "▶ Entrenar"}
          </button>
          <button type="button" onClick={epoca} disabled={corriendo}>
            Avanzar 1 época
          </button>
          <button
            type="button"
            onClick={() => {
              setCorriendo(false)
              setRed((r) => crear(r.semilla))
            }}
          >
            Reiniciar red
          </button>
        </div>
        <div className="pl-metricas">
          {[
            ["Época", red.epoca],
            ["Pérdida", ahora.perdida.toFixed(3)],
            ["Acierto", Math.round(ahora.acierto * 100) + " %"],
            ["Apagadas por dropout", apagadas],
            ["Inactivas (ReLU = 0)", inactivas],
          ].map(([t, v]) => (
            <div key={t}>
              <small>{t}</small>
              <strong>{v}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="pl-par pl-red-par">
        <div className="pl-card">
          <h2>Neuronas en esta época</h2>
          <svg className="pl-red" viewBox="0 0 520 300" role="img" aria-label="Red neuronal y activación de sus neuronas">
            {red.capas.map((capa, l) =>
              capa.w.map((fila, i) =>
                fila.map((w, j) => (
                  <line
                    key={`${l}-${i}-${j}`}
                    x1={XS[l]}
                    y1={posY(l, j)}
                    x2={XS[l + 1]}
                    y2={posY(l + 1, i)}
                    stroke={w > 0 ? "#e5707a" : "#5b9bea"}
                    strokeWidth={Math.min(3.5, 0.3 + Math.abs(w))}
                    opacity={a[l][j] === 0 && l > 0 ? 0.07 : 0.45}
                  />
                )),
              ),
            )}
            {a.map((capa, l) =>
              capa.map((v, i) => {
                const oculta = l === 1 || l === 2
                const fuera = oculta && red.mascara[l - 1][i]
                const fuerza = l === 0 ? Math.abs(v) : Math.min(1, v)
                return (
                  <g key={`${l}-${i}`} transform={`translate(${XS[l]} ${posY(l, i)})`} className={fuera ? "is-fuera" : oculta && v === 0 ? "is-inactiva" : "is-activa"}>
                    <title>{fuera ? "Apagada por dropout" : `Activación ${v.toFixed(2)}`}</title>
                    <circle r="17" style={fuera || (oculta && v === 0) ? undefined : { fill: `color-mix(in srgb, var(--aetheris-accent) ${Math.round(20 + fuerza * 80)}%, var(--pl-panel))` }} />
                    <text y="4">{fuera ? "✕" : v.toFixed(1)}</text>
                  </g>
                )
              }),
            )}
          </svg>
          <div className="pl-leyenda">
            <span>
              <i style={{ background: "var(--aetheris-accent)" }} />
              Activa
            </span>
            <span>
              <i className="pl-i-inactiva" />
              Inactiva (0)
            </span>
            <span>✕ Dropout</span>
          </div>
        </div>

        <div className="pl-card">
          <h2>Mapa de decisión</h2>
          <div
            className="pl-mapa"
            onPointerDown={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              setSonda([((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2])
            }}
          >
            <canvas ref={mapa} width={MAPA} height={MAPA} aria-label="Predicción de la red en el plano" />
            <svg viewBox="-1 -1 2 2">
              {DATOS.map((d, i) => (
                <circle key={i} cx={d.x[0]} cy={-d.x[1]} r="0.025" fill={`rgb(${d.y ? AZUL : NARANJA})`} stroke="#fff" strokeWidth="0.006" />
              ))}
              <circle cx={sonda[0]} cy={-sonda[1]} r="0.07" fill="none" stroke="#fff" strokeWidth="0.022" />
            </svg>
          </div>
          <p className="pl-lectura">Haz clic para elegir qué punto recorre la red (anillo blanco). Salida: {a[3][0].toFixed(2)}.</p>
        </div>
      </div>

      <div className="pl-card pl-ajustes">
        <h2>Activación por época</h2>
        <p className="pl-lectura">
          Cada fila es una neurona oculta y cada columna una época (las últimas 80). Más brillo = la activan más datos. Gris = ningún dato la activa. Punto =
          apagada por dropout en esa época.
        </p>
        <svg className="pl-historial" viewBox="0 0 840 196" role="img" aria-label="Historial de activación de las neuronas">
          {Array.from({ length: 12 }, (_, i) => (
            <text key={i} x={34} y={i * 16 + (i >= 6 ? 4 : 0) + 11} textAnchor="end">
              {i < 6 ? "A" : "B"}
              {(i % 6) + 1}
            </text>
          ))}
          {red.historial.map((h, c) =>
            h.activas.map((f, i) => (
              <g key={`${c}-${i}`} transform={`translate(${40 + c * 10} ${i * 16 + (i >= 6 ? 4 : 0)})`}>
                <rect width="9" height="14" rx="2" style={{ fill: f === 0 ? "var(--pl-celda)" : `color-mix(in srgb, var(--aetheris-accent) ${Math.round(18 + f * 82)}%, var(--pl-celda))` }} />
                {h.apagadas[i] ? <circle cx="4.5" cy="7" r="2.2" /> : null}
              </g>
            )),
          )}
        </svg>
        {red.historial.length === 0 ? <p className="pl-lectura">Pulsa Entrenar para empezar a registrar épocas.</p> : null}
      </div>
      <p className="pl-lectura">
        Prueba: baja el sesgo hasta −3 y verás neuronas que dejan de activarse y la red deja de aprender. Para simplificar, el dropout sortea las neuronas una
        vez por época.
      </p>
    </section>
  )
}
