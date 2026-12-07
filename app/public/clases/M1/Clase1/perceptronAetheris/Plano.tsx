import * as React from "react"

export type Curva = { nombre: string; color: string; ys: (number | null)[]; punteada?: boolean }

/** z de −5 a 5 en pasos de 0.05 (incluye el 0 exacto) */
export const ZS = Array.from({ length: 201 }, (_, i) => (i - 100) / 20)

export default function Plano({ curvas, punto, alto = 260 }: { curvas: Curva[]; punto?: [number, number]; alto?: number }) {
  const [i, setI] = React.useState<number | null>(null)
  const W = 520
  const H = alto
  const todos = curvas.flatMap((c) => c.ys).filter((v): v is number => v !== null)
  // se recorta a ±20 para que una función que crece mucho no aplaste el resto
  const min = Math.max(-20, Math.min(-1, ...todos))
  const max = Math.min(20, Math.max(1.2, ...todos))
  const sx = (z: number) => 40 + ((z + 5) / 10) * (W - 50)
  const sy = (v: number) => 10 + ((max - v) / (max - min)) * (H - 34)
  const trazo = (ys: Curva["ys"]) => ys.map((v, k) => (v === null ? "" : `${k && ys[k - 1] !== null ? "L" : "M"}${sx(ZS[k])} ${sy(v)}`)).join("")

  return (
    <>
      <svg
        className="pl-plot"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={"Gráfica de " + curvas.map((c) => c.nombre).join(" y ")}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const z = ((((e.clientX - r.left) / r.width) * W - 40) / (W - 50)) * 10 - 5
          setI(Math.max(0, Math.min(200, Math.round((z + 5) * 20))))
        }}
        onPointerLeave={() => setI(null)}
      >
        <svg x="0" y="0" width={W} height={H} overflow="hidden">
          {[-5, -2.5, 0, 2.5, 5].map((z) => (
            <g key={z}>
              <line className="pl-eje" x1={sx(z)} x2={sx(z)} y1={10} y2={H - 24} />
              <text x={sx(z)} y={H - 6} textAnchor="middle">
                {z}
              </text>
            </g>
          ))}
          {[min, 0, max].map((v) => (
            <g key={v}>
              <line className={v === 0 ? "pl-cursor" : "pl-eje"} x1={40} x2={W - 10} y1={sy(v)} y2={sy(v)} />
              <text x={34} y={sy(v) + 4} textAnchor="end">
                {+v.toFixed(1)}
              </text>
            </g>
          ))}
          {curvas.map((c) => (
            <path key={c.nombre} d={trazo(c.ys)} fill="none" stroke={c.color} strokeWidth={c.punteada ? 3 : 2.5} strokeDasharray={c.punteada ? "7 6" : undefined} />
          ))}
          {i !== null ? <line className="pl-cursor" x1={sx(ZS[i])} x2={sx(ZS[i])} y1={10} y2={H - 24} /> : null}
          {punto ? <circle cx={sx(punto[0])} cy={sy(punto[1])} r="6" fill="var(--md-accent-fg-color)" /> : null}
        </svg>
      </svg>
      <div className="pl-leyenda">
        <span>{i === null ? "Pasa el cursor para leer valores" : `z = ${ZS[i].toFixed(2)}`}</span>
        {curvas.map((c) => (
          <span key={c.nombre}>
            <i style={{ background: c.color }} />
            {c.nombre}
            {i !== null ? `: ${c.ys[i]?.toFixed(3) ?? "—"}` : ""}
          </span>
        ))}
      </div>
    </>
  )
}
