import * as React from "react"

export type Vista = { x0: number; x1: number; y0: number; y1: number }
export const VISTA_INICIAL: Vista = { x0: -6, x1: 6, y0: -2, y1: 2 }

const W = 520
const H = 250

/** marcas "redondas" (1, 2 o 5 × 10ⁿ) dentro del rango */
function marcas(a: number, b: number) {
  const bruto = (b - a) / 6
  const base = 10 ** Math.floor(Math.log10(bruto))
  const paso = base * ([1, 2, 5, 10].find((m) => m * base >= bruto) ?? 10)
  const out: number[] = []
  for (let k = Math.ceil(a / paso); k * paso <= b; k++) out.push(+(k * paso).toPrecision(12))
  return out
}

type Props = { xs: number[]; ys: (number | null)[]; vista: Vista; onVista: React.Dispatch<React.SetStateAction<Vista>> }

/* Gráfica con zoom (rueda o botones) y desplazamiento (arrastrar). */
export default function PlanoZoom({ xs, ys, vista, onVista }: Props) {
  const svg = React.useRef<SVGSVGElement>(null)
  const arrastre = React.useRef<[number, number] | null>(null)
  const [cursor, setCursor] = React.useState<number | null>(null)
  const { x0, x1, y0, y1 } = vista
  const sx = (x: number) => ((x - x0) / (x1 - x0)) * W
  const sy = (y: number) => ((y1 - y) / (y1 - y0)) * H

  /** posición del puntero como fracción del recuadro */
  const fraccion = (e: { clientX: number; clientY: number }) => {
    const r = svg.current!.getBoundingClientRect()
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] as [number, number]
  }

  const zoom = React.useCallback(
    (factor: number, fx = 0.5, fy = 0.5) =>
      onVista((v) => {
        const ancho = (v.x1 - v.x0) * factor
        if (ancho < 0.05 || ancho > 2000) return v
        const alto = (v.y1 - v.y0) * factor
        const cx = v.x0 + fx * (v.x1 - v.x0)
        const cy = v.y1 - fy * (v.y1 - v.y0)
        return { x0: cx - fx * ancho, x1: cx + (1 - fx) * ancho, y0: cy - (1 - fy) * alto, y1: cy + fy * alto }
      }),
    [onVista],
  )

  // la rueda necesita un listener no pasivo para que la página no se desplace a la vez
  React.useEffect(() => {
    const el = svg.current!
    const rueda = (e: WheelEvent) => {
      e.preventDefault()
      zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004), ...fraccion(e))
    }
    el.addEventListener("wheel", rueda, { passive: false })
    return () => el.removeEventListener("wheel", rueda)
  }, [zoom])

  const soltar = () => (arrastre.current = null)
  const trazo = ys
    .map((v, k) => (v === null ? "" : `${k && ys[k - 1] !== null ? "L" : "M"}${sx(xs[k]).toFixed(1)} ${Math.max(-H, Math.min(2 * H, sy(v))).toFixed(1)}`))
    .join("")

  let cerca = -1
  if (cursor !== null) xs.forEach((x, k) => (cerca < 0 || Math.abs(x - cursor) < Math.abs(xs[cerca] - cursor) ? (cerca = k) : 0))
  const valor = cerca >= 0 && Math.abs(xs[cerca] - cursor!) < (x1 - x0) / 50 ? ys[cerca] : null

  return (
    <>
      <div className="pl-zoom">
        <button type="button" onClick={() => zoom(0.7)} aria-label="Acercar">
          +
        </button>
        <button type="button" onClick={() => zoom(1 / 0.7)} aria-label="Alejar">
          −
        </button>
        <button type="button" onClick={() => onVista(VISTA_INICIAL)}>
          Restablecer
        </button>
      </div>
      <svg
        ref={svg}
        className="pl-plot pl-movible"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Gráfica interactiva de tu función"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          arrastre.current = fraccion(e)
        }}
        onPointerMove={(e) => {
          const [fx, fy] = fraccion(e)
          setCursor(x0 + fx * (x1 - x0))
          if (!arrastre.current) return
          const dx = fx - arrastre.current[0]
          const dy = fy - arrastre.current[1]
          arrastre.current = [fx, fy]
          onVista((v) => {
            const mx = dx * (v.x1 - v.x0)
            const my = dy * (v.y1 - v.y0)
            return { x0: v.x0 - mx, x1: v.x1 - mx, y0: v.y0 + my, y1: v.y1 + my }
          })
        }}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onPointerLeave={() => setCursor(null)}
      >
        {marcas(x0, x1).map((x) => (
          <g key={"x" + x}>
            <line className={x === 0 ? "pl-cursor" : "pl-eje"} x1={sx(x)} x2={sx(x)} y1={0} y2={H} />
            <text x={sx(x) + 3} y={H - 5}>
              {x}
            </text>
          </g>
        ))}
        {marcas(y0, y1).map((y) => (
          <g key={"y" + y}>
            <line className={y === 0 ? "pl-cursor" : "pl-eje"} x1={0} x2={W} y1={sy(y)} y2={sy(y)} />
            <text x={4} y={sy(y) - 3}>
              {y}
            </text>
          </g>
        ))}
        <path d={trazo} fill="none" stroke="#d95926" strokeWidth="2.5" />
        {valor !== null ? <circle cx={sx(xs[cerca])} cy={sy(valor)} r="5" fill="var(--md-accent-fg-color)" /> : null}
      </svg>
      <p className="pl-lectura">
        {valor !== null ? `z = ${xs[cerca].toPrecision(3)} → ${valor.toPrecision(4)}` : "Rueda para hacer zoom · arrastra para moverte"}
      </p>
    </>
  )
}
