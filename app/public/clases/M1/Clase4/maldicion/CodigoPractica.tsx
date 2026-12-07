import * as React from "react"
import Codigo, { useBorrador } from "../../Clase1/perceptronAetheris/Codigo"
import { revisarPython, type Revision } from "../../Clase1/perceptronAetheris/python"
import { BLOQUES, LABORATORIO, REVISOR, type Bloque } from "./ejercicios"
import { Barras } from "./Entrena"

type Grafica =
  | { tipo: "lineas"; etiquetas: string[]; series: [string, number[]][] }
  | { tipo: "matriz"; valores: number[][] }
  | { tipo: "tira"; valores: number[] }
  | { tipo: "barras"; etiquetas: string[]; valores: number[] }
  | { tipo: "nube"; puntos: [number, number][]; clases: number[] }

const TONOS = ["#d95926", "#3987e5", "#9085e9"]
const CLASES = ["#1f9d55", "#c98500", "#d9434e"]

/** dibuja lo que devolvió el código del estudiante */
function Dibujo({ g }: { g: Grafica }) {
  if (g.tipo === "barras") return <Barras filas={g.etiquetas.map((e, i) => [e, g.valores[i]])} />
  if (g.tipo === "matriz")
    return (
      <div className="md-matriz" style={{ gridTemplateColumns: `repeat(${g.valores[0].length}, 1fr)` }}>
        {g.valores.flatMap((f, i) =>
          f.map((v, j) => <i key={`${i}-${j}`} title={v.toFixed(2)} style={{ background: v > 0 ? "#d9434e" : "#3987e5", opacity: Math.min(1, 0.12 + Math.abs(v) / 2) }} />),
        )}
      </div>
    )
  if (g.tipo === "tira") {
    const max = Math.max(...g.valores, 1e-9)
    return (
      <svg className="md-tira" viewBox="0 0 400 70">
        <line className="pl-eje" x1={5} x2={395} y1={50} y2={50} />
        {g.valores.map((v, i) => (
          <line key={i} x1={5 + (v / max) * 390} x2={5 + (v / max) * 390} y1={20} y2={50} />
        ))}
        <text x={5} y={66}>
          0
        </text>
        <text x={395} y={66} textAnchor="end">
          {max.toFixed(1)}
        </text>
      </svg>
    )
  }
  if (g.tipo === "nube") {
    const xs = g.puntos.map((p) => p[0])
    const ys = g.puntos.map((p) => p[1])
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    return (
      <svg className="md-nube" viewBox="0 0 320 220">
        {g.puntos.map(([x, y], i) => (
          <circle key={i} cx={10 + ((x - x0) / (x1 - x0 || 1)) * 300} cy={210 - ((y - y0) / (y1 - y0 || 1)) * 200} r="4" fill={CLASES[g.clases[i]]} />
        ))}
      </svg>
    )
  }
  const x = (i: number) => 40 + (i / Math.max(1, g.etiquetas.length - 1)) * 440
  const y = (v: number) => 10 + (1 - v) * 180
  return (
    <>
      <svg className="pl-plot" viewBox="0 0 500 220">
        {[0, 0.25, 0.5, 0.75, 1].map((v) => (
          <g key={v}>
            <line className="pl-eje" x1={40} x2={480} y1={y(v)} y2={y(v)} />
            <text x={34} y={y(v) + 4} textAnchor="end">
              {v * 100}
            </text>
          </g>
        ))}
        {g.etiquetas.map((e, i) => (
          <text key={i} x={x(i)} y={212} textAnchor="middle">
            {e}
          </text>
        ))}
        {g.series.map(([nombre, valores], s) => (
          <g key={nombre}>
            <polyline fill="none" stroke={TONOS[s]} strokeWidth="2.5" points={valores.map((v, i) => `${x(i)},${y(v)}`).join(" ")} />
            {valores.map((v, i) => (
              <circle key={i} cx={x(i)} cy={y(v)} r="4" fill={TONOS[s]}>
                <title>{`${nombre}: ${Math.round(v * 100)} %`}</title>
              </circle>
            ))}
          </g>
        ))}
      </svg>
      <div className="pl-leyenda">
        {g.series.map(([nombre], s) => (
          <span key={nombre}>
            <i style={{ background: TONOS[s] }} />
            {nombre} (%)
          </span>
        ))}
      </div>
    </>
  )
}

type Resultado = Revision & { grafica?: Grafica | null }

function usePython(modo: string) {
  const [res, setRes] = React.useState<Resultado | null>(null)
  const [ocupado, setOcupado] = React.useState(false)
  const ejecutar = async (codigo: string) => {
    setOcupado(true)
    try {
      setRes((await revisarPython(REVISOR, modo + "\n" + codigo)) as Resultado)
    } catch (e) {
      setRes({ salida: "", error: (e as Error).message, pruebas: [] })
    }
    setOcupado(false)
  }
  return { res, setRes, ocupado, ejecutar }
}

const MISIONES = [
  "Haz que «Sin PCA» caiga por debajo del 60 % con solo 100 columnas basura.",
  "Con 2000 columnas, logra que PCA gane por 10 puntos o más.",
  "Pon COMPONENTES = 1 y luego 60. ¿Cuál aguanta mejor el ruido? ¿Por qué?",
  "Prueba K = 1 y K = 31. ¿Cuál es más estable?",
  "Añade 5000 a NIVELES_DE_RUIDO. ¿PCA todavía rescata? (puede tardar unos segundos)",
]

function Laboratorio() {
  const [codigo, setCodigo] = useBorrador("md-lab", LABORATORIO)
  const [hechas, setHechas] = React.useState<boolean[]>(MISIONES.map(() => false))
  const py = usePython("lab")
  return (
    <>
      <div className="pl-par pl-arriba">
        <div className="pl-card">
          <h2>Laboratorio: el experimento completo en código</h2>
          <Codigo etiqueta="Experimento del ruido en Python" valor={codigo} onChange={setCodigo} onEjecutar={() => py.ejecutar(codigo)} />
          <div className="pl-controles">
            <button type="button" className="pl-primario" disabled={py.ocupado} onClick={() => py.ejecutar(codigo)}>
              {py.ocupado ? "Ejecutando…" : "▶ Ejecutar experimento"}
            </button>
            <button type="button" onClick={() => window.confirm("¿Volver al código original?") && (setCodigo(LABORATORIO), py.setRes(null))}>
              Restaurar
            </button>
          </div>
        </div>
        <div className="pl-card">
          <h2>Resultados</h2>
          {py.res?.grafica ? <Dibujo g={py.res.grafica} /> : <p className="pl-lectura">Ejecuta para ver la gráfica.</p>}
          <pre className="pl-consola">{py.res ? py.res.salida || "(sin salida)" : "Consola"}</pre>
          {py.res?.error ? <pre className="pl-aviso is-no pl-error">{py.res.error}</pre> : null}
          <h2>Misiones</h2>
          {MISIONES.map((m, i) => (
            <label key={m} className="md-mision">
              <input type="checkbox" checked={hechas[i]} onChange={() => setHechas(hechas.map((v, j) => (j === i ? !v : v)))} />
              <span>{m}</span>
            </label>
          ))}
        </div>
      </div>
    </>
  )
}

function Ejercicio({ b, numero }: { b: Bloque; numero: number }) {
  const [codigo, setCodigo] = useBorrador("md-" + b.id, b.plantilla)
  const [pistas, setPistas] = React.useState(0)
  const py = usePython(b.id)
  const bien = py.res !== null && !py.res.error && py.res.pruebas.every(([, t]) => !t)
  return (
    <div className="md-ejercicio">
      <h3>
        Ejercicio {numero} · {b.titulo} {bien ? <span>✓</span> : null}
      </h3>
      <p className="pl-sub">{b.idea}</p>
      <div className="pl-par pl-arriba">
        <div className="pl-card">
          <Codigo etiqueta={b.titulo} valor={codigo} onChange={(v) => (setCodigo(v), py.setRes(null))} onEjecutar={() => py.ejecutar(codigo)} />
          <div className="pl-controles">
            <button type="button" className="pl-primario" disabled={py.ocupado} onClick={() => py.ejecutar(codigo)}>
              {py.ocupado ? "Probando…" : "▶ Probar"}
            </button>
            <button type="button" disabled={pistas === b.pistas.length} onClick={() => setPistas(pistas + 1)}>
              💡 Pista ({pistas}/{b.pistas.length})
            </button>
          </div>
          {b.pistas.slice(0, pistas).map((p) => (
            <p key={p} className="pl-aviso is-warn">
              {p}
            </p>
          ))}
        </div>
        <div className="pl-card" aria-live="polite">
          {py.res ? (
            <>
              <ul className="pl-lista">
                {py.res.pruebas.map(([n, t]) => (
                  <li key={n}>
                    {t ? "✗" : "✓"} {n}
                  </li>
                ))}
              </ul>
              {py.res.error ? <pre className="pl-aviso is-no pl-error">{py.res.error}</pre> : null}
              {py.res.salida ? <pre className="pl-datos">{py.res.salida}</pre> : null}
              {py.res.grafica ? <Dibujo g={py.res.grafica} /> : null}
              {bien ? <p className="pl-aviso is-ok">¡Funciona!</p> : null}
            </>
          ) : (
            <p className="pl-lectura">Aquí verás las comprobaciones y el dibujo de lo que haga tu código.</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default function CodigoPractica() {
  return (
    <>
      <Laboratorio />
      {BLOQUES.map((b, i) => (
        <Ejercicio key={b.id} b={b} numero={i + 1} />
      ))}
    </>
  )
}
