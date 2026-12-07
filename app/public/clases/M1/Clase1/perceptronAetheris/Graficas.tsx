import * as React from "react"
import { LADO, puntaje, type Modelo, type Muestra } from "./perceptron"
import { pca2, punto } from "./pca"

const num = (v: number) => (v !== 0 && (Math.abs(v) >= 1000 || Math.abs(v) < 0.001) ? v.toExponential(1) : v.toFixed(3))

function Panel({ titulo, nota, children }: { titulo: string; nota: string; children: React.ReactNode }) {
  return (
    <article className="pl-panel">
      <header>
        <h2>{titulo}</h2>
        <p>{nota}</p>
      </header>
      {children}
    </article>
  )
}

/* ---- Líneas por época (con cursor) ---- */
type Serie = { nombre: string; color: string; valores: number[] }

function Lineas({ series, etiqueta }: { series: Serie[]; etiqueta: string }) {
  const [i, setI] = React.useState<number | null>(null)
  const W = 520
  const H = 230
  const IZQ = 52
  const n = series[0].valores.length
  const todos = series.flatMap((s) => s.valores)
  const min = Math.min(0, ...todos)
  let max = Math.max(0, ...todos)
  if (max === min) max = min + 1
  const x = (k: number) => IZQ + (n > 1 ? k / (n - 1) : 0.5) * (W - IZQ - 8)
  const y = (v: number) => 10 + ((max - v) / (max - min)) * (H - 34)
  const k = i !== null && i < n ? i : n - 1

  return (
    <>
      <svg
        className="pl-plot"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={etiqueta}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const f = (((e.clientX - r.left) / r.width) * W - IZQ) / (W - IZQ - 8)
          setI(Math.max(0, Math.min(n - 1, Math.round(f * (n - 1)))))
        }}
        onPointerLeave={() => setI(null)}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((f) => {
          const v = min + f * (max - min)
          return (
            <g key={f}>
              <line className="pl-eje" x1={IZQ} x2={W - 8} y1={y(v)} y2={y(v)} />
              <text x={IZQ - 8} y={y(v) + 3} textAnchor="end">
                {num(v)}
              </text>
            </g>
          )
        })}
        <text x={IZQ} y={H - 6}>
          época 1
        </text>
        <text x={W - 8} y={H - 6} textAnchor="end">
          época {n}
        </text>
        <line className="pl-cursor" x1={x(k)} x2={x(k)} y1={10} y2={H - 24} />
        {series.map((s) => (
          <g key={s.nombre} style={{ color: s.color }}>
            <polyline className="pl-linea" pathLength={1} points={s.valores.map((v, j) => `${x(j)},${y(v)}`).join(" ")} />
            <circle cx={x(k)} cy={y(s.valores[k])} r="4" fill="currentColor" />
          </g>
        ))}
      </svg>
      <div className="pl-leyenda">
        <span>Época {k + 1}</span>
        {series.map((s) => (
          <span key={s.nombre}>
            <i style={{ background: s.color }} />
            {s.nombre}: <b>{num(s.valores[k])}</b>
          </span>
        ))}
      </div>
    </>
  )
}

function Historial({ modelo }: { modelo: Modelo }) {
  const [tab, setTab] = React.useState<"error" | "params">("error")
  return (
    <Panel titulo="Aprendizaje por época" nota="Pasa el cursor para leer cada época.">
      <div className="pl-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "error"} onClick={() => setTab("error")}>
          Error
        </button>
        <button type="button" role="tab" aria-selected={tab === "params"} onClick={() => setTab("params")}>
          Sesgo y ‖w‖
        </button>
      </div>
      {tab === "error" ? (
        <Lineas key="e" etiqueta="Error por época" series={[{ nombre: "Error (MSE)", color: "#9085e9", valores: modelo.lossHistory }]} />
      ) : (
        <Lineas
          key="p"
          etiqueta="Sesgo y norma de los pesos por época"
          series={[
            { nombre: "Sesgo b", color: "#d95926", valores: modelo.biasHistory },
            { nombre: "‖w‖", color: "#3987e5", valores: modelo.normHistory },
          ]}
        />
      )}
    </Panel>
  )
}

/* ---- Cuadrícula 8×8 con color según el signo ---- */
function Calor({ valores, positivo, negativo, etiqueta }: { valores: number[]; positivo: string; negativo: string; etiqueta: string }) {
  const [i, setI] = React.useState<number | null>(null)
  const max = Math.max(...valores.map(Math.abs))
  return (
    <>
      <div className="pl-calor" role="img" aria-label={etiqueta} onPointerLeave={() => setI(null)}>
        {valores.map((v, j) => {
          const f = max > 0 ? Math.abs(v) / max : 0
          const color = v > 0 ? positivo : negativo
          return (
            <span
              key={j}
              onPointerEnter={() => setI(j)}
              style={
                v === 0
                  ? undefined
                  : { background: `color-mix(in srgb, ${color} ${Math.round(18 + f * 72)}%, var(--pl-celda))`, boxShadow: `0 0 ${Math.round(f * 14)}px -3px ${color}` }
              }
            >
              {v > 0 ? "+" : v < 0 ? "−" : ""}
            </span>
          )
        })}
      </div>
      <p className="pl-lectura">
        {i === null ? "Pasa el cursor sobre una celda." : `Fila ${Math.floor(i / LADO) + 1}, columna ${(i % LADO) + 1}: ${num(valores[i])}`}
      </p>
    </>
  )
}

const Clave = ({ items }: { items: [string, string][] }) => (
  <div className="pl-leyenda">
    {items.map(([color, texto]) => (
      <span key={texto}>
        <i style={{ background: color }} />
        {texto}
      </span>
    ))}
  </div>
)

/* ---- Proyección PCA con la frontera de decisión ---- */
function Frontera({ datos, modelo, vector, predicciones }: { datos: Muestra[]; modelo: Modelo; vector: number[]; predicciones: number[] }) {
  const base = React.useMemo(() => (datos.length >= 2 ? pca2(datos.map((d) => d.x)) : null), [datos])
  const titulo = "Frontera de decisión (PCA 64D → 2D)"
  if (!base) {
    return (
      <Panel titulo={titulo} nota="Se necesitan al menos 2 muestras guardadas.">
        <p className="pl-lectura">Guarda ejemplos para ver la proyección.</p>
      </Panel>
    )
  }

  const W = 520
  const H = 340
  const puntos = datos.map((d, i) => ({ p: base.proyectar(d.x), y: d.y, falla: predicciones[i] !== undefined && predicciones[i] !== d.y }))
  const actual = vector.some((v) => v > 0) ? base.proyectar(vector) : null
  const todos = [...puntos.map((q) => q.p), ...(actual ? [actual] : [])]
  // misma escala en ambos ejes para no deformar el ángulo de la recta
  const [x0, x1] = [Math.min(...todos.map((p) => p[0])), Math.max(...todos.map((p) => p[0]))]
  const [y0, y1] = [Math.min(...todos.map((p) => p[1])), Math.max(...todos.map((p) => p[1]))]
  const escala = Math.min((W - 80) / Math.max(x1 - x0, 1), (H - 80) / Math.max(y1 - y0, 1))
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2
  const sx = (a: number) => W / 2 + (a - cx) * escala
  const sy = (b: number) => H / 2 - (b - cy) * escala

  // en el plano PCA: x = media + a·v1 + b·v2, así que z = c + a·(w·v1) + b·(w·v2)
  const c = puntaje(base.media, modelo)
  const n1 = punto(modelo.weights, base.ejes[0])
  const n2 = punto(modelo.weights, base.ejes[1])
  const norma = Math.hypot(n1, n2)
  let recta: React.ReactNode = null
  if (norma > 1e-9) {
    const d = (c + n1 * cx + n2 * cy) / norma // distancia con signo del centro a la recta
    const px = cx - (d * n1) / norma
    const py = cy - (d * n2) / norma
    const L = (W + H) / escala + Math.abs(d)
    const ax = px - (L * n2) / norma
    const ay = py + (L * n1) / norma
    const bx = px + (L * n2) / norma
    const by = py - (L * n1) / norma
    // lado z ≥ 0: desplazar la recta en la dirección del vector normal
    const ox = (L * n1) / norma
    const oy = (L * n2) / norma
    recta = (
      <>
        <polygon className="pl-region" points={[[ax, ay], [bx, by], [bx + ox, by + oy], [ax + ox, ay + oy]].map(([a, b]) => `${sx(a)},${sy(b)}`).join(" ")} />
        <line className="pl-frontera" x1={sx(ax)} y1={sy(ay)} x2={sx(bx)} y2={sy(by)} />
      </>
    )
  }
  const visible = norma > 1e-9 && Math.abs(c + n1 * cx + n2 * cy) / norma < Math.hypot(W, H) / 2 / escala

  return (
    <Panel titulo={titulo} nota={`Varianza explicada: CP1 ${(base.varianza[0] * 100).toFixed(0)} % · CP2 ${(base.varianza[1] * 100).toFixed(0)} %`}>
      <svg className="pl-plot" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Muestras proyectadas en 2D y frontera de decisión">
        {recta}
        {puntos.map((q, i) => (
          <g key={i} transform={`translate(${sx(q.p[0])} ${sy(q.p[1])})`}>
            <title>{`Muestra ${i + 1}: clase ${q.y}${q.falla ? " (mal clasificada)" : ""}`}</title>
            <circle r="14" fill="transparent" />
            {q.y === 1 ? <circle r="6" fill="#3987e5" /> : <rect x="-5.5" y="-5.5" width="11" height="11" fill="#d95926" />}
            {q.falla ? <circle r="11" className="pl-falla" /> : null}
          </g>
        ))}
        {actual ? (
          <path transform={`translate(${sx(actual[0])} ${sy(actual[1])})`} d="M0-9L9 0L0 9L-9 0Z" className="pl-actual">
            <title>Tu dibujo actual</title>
          </path>
        ) : null}
        <text x={W - 8} y={H - 8} textAnchor="end">
          CP1 →
        </text>
        <text x={8} y={16}>
          ↑ CP2
        </text>
      </svg>
      <div className="pl-leyenda">
        <span>
          <b style={{ color: "#3987e5" }}>●</b> Clase 1
        </span>
        <span>
          <b style={{ color: "#d95926" }}>■</b> Clase 0
        </span>
        <span>◇ Dibujo actual</span>
      </div>
      <p className="pl-lectura">
        {visible ? "Zona sombreada: z ≥ 0 (Clase 1). " : "La frontera queda fuera de la vista. "}
        La recta es el corte del hiperplano con este plano 2D; como los puntos vienen de 64D, alguno puede verse del lado contrario. Un anillo marca los
        realmente mal clasificados.
      </p>
    </Panel>
  )
}

/* ---- Contribución por píxel (va en la columna de predicción) ---- */
export function Contribucion({ modelo, datos, vector }: { modelo: Modelo; datos: Muestra[]; vector: number[] }) {
  // sin dibujo en el lienzo (se vacía al guardar) se usa la última muestra, para no mostrar todo en cero
  const hayDibujo = vector.some((v) => v > 0)
  const entrada = hayDibujo ? vector : (datos[datos.length - 1]?.x ?? vector)
  const origen = hayDibujo
    ? "Tu dibujo actual: solo se encienden los píxeles que pintaste."
    : datos.length
      ? "Lienzo vacío: se muestra la última muestra guardada. Dibuja arriba para analizar la tuya."
      : "Dibuja en el lienzo para ver qué píxeles suman o restan."
  const aporte = entrada.map((x, i) => x * modelo.weights[i])
  const favor = aporte.reduce((s, v) => s + Math.max(v, 0), 0)
  const contra = aporte.reduce((s, v) => s + Math.min(v, 0), 0)
  return (
    <>
      <h2>Contribución por píxel (xᵢ · wᵢ)</h2>
      <p className="pl-lectura">{origen}</p>
        <Calor valores={aporte} positivo="#2fbf71" negativo="#e5545f" etiqueta="Contribución de cada píxel al puntaje" />
        <Clave items={[["#2fbf71", "+ a favor"], ["#e5545f", "− en contra"]]} />
        <p className="pl-lectura">
          A favor {num(favor)} · en contra {num(contra)} · sesgo {num(modelo.bias)} → z = {num(puntaje(entrada, modelo))}
        </p>
    </>
  )
}

/* ---- Panel completo ---- */
export default function Graficas({ modelo, datos, vector, predicciones }: { modelo: Modelo; datos: Muestra[]; vector: number[]; predicciones: number[] }) {
  return (
    <div className="pl-graficas">
      <Historial modelo={modelo} />
      <Frontera datos={datos} modelo={modelo} vector={vector} predicciones={predicciones} />
      <Panel titulo="Mapa de calor de los pesos" nota={`Lo que el perceptrón aprendió · sesgo b = ${num(modelo.bias)}`}>
        <Calor valores={modelo.weights} positivo="#e5707a" negativo="#5b9bea" etiqueta="Pesos aprendidos en una matriz de 8 por 8" />
        <Clave items={[["#5b9bea", "− peso negativo"], ["#e5707a", "+ peso positivo"]]} />
      </Panel>
    </div>
  )
}
