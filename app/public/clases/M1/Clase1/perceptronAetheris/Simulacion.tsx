import * as React from "react"
import Plano, { ZS } from "./Plano"

const FUNCIONES = {
  "Escalón": (z: number) => (z >= 0 ? 1 : 0),
  ReLU: (z: number) => Math.max(0, z),
  Sigmoide: (z: number) => 1 / (1 + Math.exp(-z)),
}
type Nombre = keyof typeof FUNCIONES

const W1 = 1.5
const W2 = -1
const B = -0.5
const n = (v: number) => +v.toFixed(2)

export default function Simulacion() {
  const [paso, setPaso] = React.useState(0)
  const [nombre, setNombre] = React.useState<Nombre>("Escalón")
  const [x1, setX1] = React.useState(2)
  const [x2, setX2] = React.useState(1)
  const f = FUNCIONES[nombre]
  const z = x1 * W1 + x2 * W2 + B
  const a = f(z)

  const pasos = [
    ["Entradas", `La neurona recibe dos números: x₁ = ${x1} y x₂ = ${x2}.`],
    ["Pesos", `Cada entrada se multiplica por su importancia: ${x1}·(${W1}) = ${n(x1 * W1)} y ${x2}·(${W2}) = ${n(x2 * W2)}.`],
    ["Suma y sesgo", `Se suman y se añade el sesgo b = ${B}: z = ${n(z)}.`],
    ["Activación", `La función ${nombre} recibe z = ${n(z)}. Mira el punto sobre la curva.`],
    ["Salida", `La neurona entrega a = ${n(a)}.`],
  ]
  const ir = (d: number) => setPaso((p) => Math.max(0, Math.min(pasos.length - 1, p + d)))
  const luz = (k: number) => "pl-nodo" + (paso === k ? " is-activo" : paso > k ? " is-hecho" : "")

  return (
    <section>
      <h2 className="pl-seccion">5. Cómo funciona, paso a paso</h2>
      <p className="pl-sub">Avanza y retrocede con las flechas.</p>
      <div
        className="pl-card"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.target as HTMLElement).tagName === "INPUT") return
          if (e.key === "ArrowRight") ir(1)
          if (e.key === "ArrowLeft") ir(-1)
        }}
      >
        <div className="pl-controles">
          <label>
            x₁ = {x1}
            <input type="range" min={-3} max={3} step={0.5} value={x1} onChange={(e) => setX1(+e.target.value)} />
          </label>
          <label>
            x₂ = {x2}
            <input type="range" min={-3} max={3} step={0.5} value={x2} onChange={(e) => setX2(+e.target.value)} />
          </label>
          <div className="pl-tabs">
            {(Object.keys(FUNCIONES) as Nombre[]).map((k) => (
              <button key={k} type="button" aria-selected={k === nombre} onClick={() => setNombre(k)}>
                {k}
              </button>
            ))}
          </div>
        </div>

        <div className="pl-par">
          <svg className="pl-neurona" viewBox="0 0 520 240" role="img" aria-label="Diagrama de una neurona">
            {[
              [60, x1, W1, "x₁"],
              [180, x2, W2, "x₂"],
            ].map(([y, x, w, t]) => (
              <g key={t as string}>
                <line className={luz(1)} x1={80} y1={y as number} x2={220} y2={120} />
                <text className={luz(1)} x={150} y={((y as number) + 120) / 2 - 10}>
                  × {w}
                </text>
                <g className={luz(0)}>
                  <circle cx={55} cy={y as number} r={27} />
                  <text x={55} y={(y as number) + 5}>
                    {x}
                  </text>
                </g>
              </g>
            ))}
            <line className={luz(3)} x1={260} y1={120} x2={320} y2={120} />
            <line className={luz(4)} x1={390} y1={120} x2={440} y2={120} />
            <g className={luz(2)}>
              <circle cx={230} cy={120} r={38} />
              <text x={230} y={125}>
                {paso >= 2 ? n(z) : "Σ"}
              </text>
              <text x={230} y={182}>
                + b ({B})
              </text>
            </g>
            <g className={luz(3)}>
              <rect x={320} y={90} width={70} height={60} rx={10} />
              <text x={355} y={125}>
                f
              </text>
            </g>
            <g className={luz(4)}>
              <circle cx={475} cy={120} r={35} />
              <text x={475} y={125}>
                {paso >= 4 ? n(a) : "a"}
              </text>
            </g>
          </svg>
          <div>
            <Plano curvas={[{ nombre, color: "#3987e5", ys: ZS.map(f) }]} punto={paso >= 3 ? [Math.max(-5, Math.min(5, z)), f(Math.max(-5, Math.min(5, z)))] : undefined} />
          </div>
        </div>

        <div className="pl-pasos">
          <button type="button" onClick={() => ir(-1)} disabled={paso === 0} aria-label="Paso anterior">
            ←
          </button>
          <p aria-live="polite">
            <b>
              {paso + 1}/{pasos.length} · {pasos[paso][0]}.
            </b>{" "}
            {pasos[paso][1]}
          </p>
          <button type="button" onClick={() => ir(1)} disabled={paso === pasos.length - 1} aria-label="Paso siguiente">
            →
          </button>
        </div>
      </div>
    </section>
  )
}
