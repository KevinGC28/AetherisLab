import * as React from "react"
import { LIM, TRAIN, consulta, distanciasConsulta, vecinos, type Punto } from "./nucleo"
import { ALERTAS, votar, type Alerta } from "../../Clase3/knnMedellin/datos"

export const COLOR: Record<Alerta, string> = { Verde: "#1f9d55", Amarillo: "#c98500", Rojo: "#d9434e" }

export const Marca = ({ alerta, r }: { alerta: Alerta; r: number }) =>
  alerta === "Verde" ? (
    <circle r={r} fill={COLOR.Verde} />
  ) : alerta === "Amarillo" ? (
    <path d={`M0 ${-r * 1.2}L${r * 1.15} ${r * 0.85}H${-r * 1.15}Z`} fill={COLOR.Amarillo} />
  ) : (
    <rect x={-r} y={-r} width={2 * r} height={2 * r} fill={COLOR.Rojo} />
  )

const W = 400
const H = Math.round((W * (LIM.latMax - LIM.latMin)) / (LIM.lonMax - LIM.lonMin))
const sx = (lon: number) => ((lon - LIM.lonMin) / (LIM.lonMax - LIM.lonMin)) * W
const sy = (lat: number) => ((LIM.latMax - lat) / (LIM.latMax - LIM.latMin)) * H

type Props = { punto: Punto; onPunto: (p: Punto) => void; ruido: number; escala: number; k: number }

/** Plano de Medellín: se arrastra el punto de consulta y se ven los vecinos que elige el modelo. */
export default function Plano({ punto, onPunto, ruido, escala, k }: Props) {
  const arrastrando = React.useRef(false)
  const cercanos = React.useMemo(() => vecinos(distanciasConsulta(punto, ruido, escala), k), [punto, ruido, escala, k])
  const prediccion = votar(cercanos.map((j) => TRAIN[j].alerta))
  const sana = consulta(punto).alerta

  const mover = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect()
    const lim = (v: number) => Math.max(0.01, Math.min(0.99, v))
    onPunto({
      lon: LIM.lonMin + lim((e.clientX - r.left) / r.width) * (LIM.lonMax - LIM.lonMin),
      lat: LIM.latMax - lim((e.clientY - r.top) / r.height) * (LIM.latMax - LIM.latMin),
    })
  }

  return (
    <>
      <div className="md-mapa">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          tabIndex={0}
          aria-label="Plano de Medellín. Arrastra o usa las flechas para mover el punto de consulta"
          onPointerDown={(e) => {
            arrastrando.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
            mover(e)
          }}
          onPointerMove={(e) => arrastrando.current && mover(e)}
          onPointerUp={() => (arrastrando.current = false)}
          onPointerCancel={() => (arrastrando.current = false)}
          onKeyDown={(e) => {
            const d = { ArrowUp: [0.004, 0], ArrowDown: [-0.004, 0], ArrowLeft: [0, -0.004], ArrowRight: [0, 0.004] }[e.key]
            if (!d) return
            e.preventDefault()
            onPunto({ lat: punto.lat + d[0], lon: punto.lon + d[1] })
          }}
        >
          {cercanos.map((j) => (
            <line key={j} className="md-lazo" x1={sx(punto.lon)} y1={sy(punto.lat)} x2={sx(TRAIN[j].lon)} y2={sy(TRAIN[j].lat)} />
          ))}
          {TRAIN.map((c, j) => (
            <g key={j} transform={`translate(${sx(c.lon)} ${sy(c.lat)})`}>
              {cercanos.includes(j) ? <circle r="9" className="md-halo" /> : null}
              <Marca alerta={c.alerta} r={cercanos.includes(j) ? 5 : 3} />
            </g>
          ))}
          <g transform={`translate(${sx(punto.lon)} ${sy(punto.lat)})`}>
            <circle r="11" fill={COLOR[prediccion]} stroke="#fff" strokeWidth="2.5" />
            <text className="md-q" y="4.5">
              ?
            </text>
          </g>
        </svg>
      </div>
      <div className="pl-leyenda">
        {ALERTAS.map((a) => (
          <span key={a}>
            <svg width="12" height="12" viewBox="-7 -8 14 15">
              <Marca alerta={a} r={6} />
            </svg>{" "}
            {a}
          </span>
        ))}
      </div>
      <p className="md-veredicto" aria-live="polite">
        El modelo dice <b style={{ color: COLOR[prediccion] }}>{prediccion}</b> · según la ciudad es <b style={{ color: COLOR[sana] }}>{sana}</b>{" "}
        {prediccion === sana ? "✓" : "✗"}
      </p>
    </>
  )
}
