import * as React from "react"

/* Mini red SIREN (2 → 12 → 12 → 3) con pesos aleatorios fijos: cada píxel (x, y) entra a la red y sale un color.
   No está entrenada; sirve para ver cómo la frecuencia ω controla el detalle. */
const N = 12
const LADO = 160

// generador con semilla: todos los estudiantes ven la misma red
let semilla = 7
const azar = (limite: number) => {
  semilla = (semilla * 16807) % 2147483647
  return (semilla / 2147483647) * 2 * limite - limite
}
const capa = (filas: number, cols: number, limite: number) => Array.from({ length: filas }, () => Array.from({ length: cols }, () => azar(limite)))
const W1 = capa(N, 2, 1)
const B1 = capa(N, 1, Math.PI)
const W2 = capa(N, N, Math.sqrt(6 / N))
const B2 = capa(N, 1, Math.PI)
const W3 = capa(3, N, Math.sqrt(6 / N))

/** (x, y) en [-1, 1] -> color RGB. (fx, fy) es la posición del cursor, que desplaza las ondas. */
function red(x: number, y: number, omega: number, fx: number, fy: number, h1: Float64Array, h2: Float64Array) {
  for (let i = 0; i < N; i++) h1[i] = Math.sin(omega * (W1[i][0] * x + W1[i][1] * y) + B1[i][0])
  for (let i = 0; i < N; i++) {
    let s = B2[i][0] + (i % 2 ? fx : fy) * 1.5
    for (let j = 0; j < N; j++) s += W2[i][j] * h1[j]
    h2[i] = Math.sin(s)
  }
  return W3.map((fila) => Math.round(127.5 + 127.5 * Math.sin(1.5 * fila.reduce((s, w, j) => s + w * h2[j], 0))))
}

function pintar(canvas: HTMLCanvasElement, omega: number, fx: number, fy: number) {
  const ctx = canvas.getContext("2d")!
  const lado = canvas.width
  const img = ctx.createImageData(lado, lado)
  const h1 = new Float64Array(N)
  const h2 = new Float64Array(N)
  for (let f = 0; f < lado; f++)
    for (let c = 0; c < lado; c++) {
      const [r, g, b] = red((c / (lado - 1)) * 2 - 1, 1 - (f / (lado - 1)) * 2, omega, fx, fy, h1, h2)
      img.data.set([r, g, b, 255], (f * lado + c) * 4)
    }
  ctx.putImageData(img, 0, 0)
}

const COMPARAR = [3, 10, 30]

function Muestra({ omega, activa, onClick }: { omega: number; activa: boolean; onClick: () => void }) {
  const ref = React.useRef<HTMLCanvasElement>(null)
  React.useEffect(() => pintar(ref.current!, omega, 0, 0), [omega])
  return (
    <button type="button" className="pl-muestra" aria-pressed={activa} onClick={onClick}>
      <canvas ref={ref} width={96} height={96} />
      ω = {omega}
    </button>
  )
}

export default function Siren() {
  const lienzo = React.useRef<HTMLCanvasElement>(null)
  const [omega, setOmega] = React.useState(10)
  const [cursor, setCursor] = React.useState<[number, number]>([0, 0])
  const [x, y] = cursor

  // un repintado por fotograma como máximo
  React.useEffect(() => {
    const id = requestAnimationFrame(() => pintar(lienzo.current!, omega, x, y))
    return () => cancelAnimationFrame(id)
  }, [omega, x, y])

  const rgb = red(x, y, omega, x, y, new Float64Array(N), new Float64Array(N))
  const color = `rgb(${rgb.join(",")})`

  return (
    <section>
      <h2 className="pl-seccion">7. Aplicación: redes SIREN</h2>
      <p className="pl-sub">Una SIREN usa sin(ω·z) como activación y representa una imagen como función de las coordenadas: color = red(x, y).</p>
      <div className="pl-par">
        <div className="pl-card">
          <canvas
            ref={lienzo}
            className="pl-siren"
            width={LADO}
            height={LADO}
            aria-label="Imagen generada por la red SIREN"
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              const lim = (v: number) => Math.max(-1, Math.min(1, v))
              setCursor([lim(((e.clientX - r.left) / r.width) * 2 - 1), lim(1 - ((e.clientY - r.top) / r.height) * 2)])
            }}
          />
          <p className="pl-lectura">Mueve el cursor sobre el lienzo.</p>
        </div>
        <div className="pl-card">
          <div className="pl-metricas">
            <div>
              <small>x</small>
              <strong>{x.toFixed(3)}</strong>
            </div>
            <div>
              <small>y</small>
              <strong>{y.toFixed(3)}</strong>
            </div>
          </div>
          <div className="pl-color">
            <span style={{ background: color, boxShadow: `0 0 24px ${color}` }} />
            <code>{color}</code>
          </div>
          <label>
            Frecuencia de onda ω = <b>{omega}</b>
            <input type="range" min={1} max={40} value={omega} onChange={(e) => setOmega(+e.target.value)} />
          </label>
          <p>
            <b>Compara el detalle</b> (clic para aplicar):
          </p>
          <div className="pl-comparar">
            {COMPARAR.map((w) => (
              <Muestra key={w} omega={w} activa={omega === w} onClick={() => setOmega(w)} />
            ))}
          </div>
          <p className="pl-lectura">
            ω baja produce manchas suaves; ω alta, detalle fino. Esta red usa pesos aleatorios y no está entrenada: una SIREN real ajusta esos pesos para
            reconstruir una imagen concreta.
          </p>
        </div>
      </div>
    </section>
  )
}
