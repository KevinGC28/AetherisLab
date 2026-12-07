import * as React from "react"
import { AZAR, evaluar, precisionPca } from "./nucleo"

export const ETAPAS = [0, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000]
const W = 520
const H = 240
const sx = (i: number) => 46 + (i / (ETAPAS.length - 1)) * (W - 60)

type Serie = { nombre: string; color: string; valores: number[]; punteada?: boolean }

function Grafica({ titulo, series, max, formato, ruido, onRuido, base }: { titulo: string; series: Serie[]; max: number; formato: (v: number) => string; ruido: number; onRuido: (d: number) => void; base?: number }) {
  const [sobre, setSobre] = React.useState<number | null>(null)
  const sy = (v: number) => 12 + (1 - v / max) * (H - 40)
  const actual = ETAPAS.indexOf(ruido)
  const i = sobre ?? (actual >= 0 ? actual : null)
  const indice = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect()
    const f = (((e.clientX - r.left) / r.width) * W - 46) / (W - 60)
    return Math.max(0, Math.min(ETAPAS.length - 1, Math.round(f * (ETAPAS.length - 1))))
  }
  return (
    <div className="pl-card">
      <h2>{titulo}</h2>
      <svg className="pl-plot md-grafica" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={titulo} onPointerMove={(e) => setSobre(indice(e))} onPointerLeave={() => setSobre(null)} onClick={(e) => onRuido(ETAPAS[indice(e as unknown as React.PointerEvent)])}>
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <g key={f}>
            <line className="pl-eje" x1={46} x2={W - 14} y1={sy(f * max)} y2={sy(f * max)} />
            <text x={40} y={sy(f * max) + 4} textAnchor="end">
              {formato(f * max)}
            </text>
          </g>
        ))}
        {ETAPAS.map((d, k) => (
          <text key={d} x={sx(k)} y={H - 8} textAnchor="middle">
            {d >= 1000 ? d / 1000 + "k" : d}
          </text>
        ))}
        {base !== undefined ? <line className="md-azar" x1={46} x2={W - 14} y1={sy(base)} y2={sy(base)} /> : null}
        {i !== null ? <line className="pl-cursor" x1={sx(i)} x2={sx(i)} y1={12} y2={H - 28} /> : null}
        {series.map((s) => (
          <g key={s.nombre}>
            <polyline fill="none" stroke={s.color} strokeWidth="2.5" strokeDasharray={s.punteada ? "7 5" : undefined} points={s.valores.map((v, k) => `${sx(k)},${sy(v)}`).join(" ")} />
            {s.valores.map((v, k) => (
              <circle key={k} cx={sx(k)} cy={sy(v)} r={k === i ? 5 : 3} fill={s.color} />
            ))}
          </g>
        ))}
      </svg>
      <div className="pl-leyenda">
        <span>{i === null ? "Toca un punto para inyectar ese ruido" : `${ETAPAS[i].toLocaleString("es-CO")} columnas`}</span>
        {series.map((s) => (
          <span key={s.nombre}>
            <i style={{ background: s.color }} />
            {s.nombre}
            {i !== null ? `: ${formato(s.valores[i])}` : ""}
          </span>
        ))}
        {base !== undefined ? <span>┄ adivinar la clase común: {formato(base)}</span> : null}
      </div>
    </div>
  )
}

/** calcula con una pequeña espera para que los deslizadores no se traben */
export function useDiferido<T>(calcular: () => T, dependencias: unknown[]) {
  const [valor, setValor] = React.useState<T | null>(null)
  const [ocupado, setOcupado] = React.useState(true)
  React.useEffect(() => {
    setOcupado(true)
    const t = setTimeout(() => {
      setValor(() => calcular())
      setOcupado(false)
    }, 150)
    return () => clearTimeout(t)
  }, dependencias) // eslint-disable-line react-hooks/exhaustive-deps
  return [valor, ocupado] as const
}

export default function Graficas({ ruido, onRuido, escala, k, componentes }: { ruido: number; onRuido: (d: number) => void; escala: number; k: number; componentes: number }) {
  const [crudo] = useDiferido(() => ETAPAS.map((d) => evaluar(d, escala, k)), [escala, k])
  const [conPca, ocupadoPca] = useDiferido(() => ETAPAS.map((d) => precisionPca(d, escala, k, componentes)), [escala, k, componentes])
  if (!crudo) return <p className="pl-lectura">Calculando las curvas…</p>
  const pct = (v: number) => Math.round(v * 100) + " %"
  return (
    <div className="pl-par pl-arriba">
      <Grafica
        titulo={"Precisión del KNN" + (ocupadoPca ? " (calculando PCA…)" : "")}
        max={1}
        formato={pct}
        ruido={ruido}
        onRuido={onRuido}
        base={AZAR}
        series={[
          { nombre: "Sin comprimir", color: "#d95926", valores: crudo.map((r) => r.precision) },
          ...(conPca ? [{ nombre: `Con PCA (${componentes})`, color: "#3987e5", valores: conPca, punteada: true }] : []),
        ]}
      />
      <Grafica
        titulo="Distancias entre puntos"
        max={Math.max(...crudo.map((r) => r.max)) * 1.05}
        formato={(v) => v.toFixed(1)}
        ruido={ruido}
        onRuido={onRuido}
        series={[
          { nombre: "Máxima", color: "#d9434e", valores: crudo.map((r) => r.max) },
          { nombre: "Media", color: "#9085e9", valores: crudo.map((r) => r.media), punteada: true },
          { nombre: "Mínima", color: "#1f9d55", valores: crudo.map((r) => r.min) },
        ]}
      />
    </div>
  )
}
