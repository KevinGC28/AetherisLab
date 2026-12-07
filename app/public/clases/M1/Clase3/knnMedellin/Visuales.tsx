import * as React from "react"
import { distancia, votar, type Alerta, type Metrica } from "./datos"

const f2 = (v: number) => +v.toFixed(2)

function Pasos({ textos, paso, onPaso }: { textos: string[]; paso: number; onPaso: (p: number) => void }) {
  return (
    <div className="pl-pasos">
      <button type="button" onClick={() => onPaso(paso - 1)} disabled={paso === 0} aria-label="Paso anterior">
        ←
      </button>
      <p aria-live="polite">
        <b>
          Paso {paso + 1}/{textos.length}.
        </b>{" "}
        {textos[paso]}
      </p>
      <button type="button" onClick={() => onPaso(paso + 1)} disabled={paso === textos.length - 1} aria-label="Paso siguiente">
        →
      </button>
    </div>
  )
}

/* ---- 1 y 2: distancia entre dos listas de números ---- */
const A = [1, 2, 3, 2]
const B = [4, 6, 1, 3]
const COLUMNAS = ["x (km)", "y (km)", "PM2.5/10", "incid./10"]

export function VisualDistancia({ metrica }: { metrica: Metrica }) {
  const [paso, setPaso] = React.useState(0)
  const euc = metrica === "euclidiana"
  const dif = A.map((v, i) => v - B[i])
  const transformadas = dif.map((v) => (euc ? v * v : Math.abs(v)))
  const suma = transformadas.reduce((s, v) => s + v, 0)

  const textos = [
    "Llegan dos listas, a y b, con la misma cantidad de números.",
    "Resta posición por posición: la primera con la primera, la segunda con la segunda…",
    euc ? "Eleva cada diferencia al cuadrado." : "Quita el signo a cada diferencia (valor absoluto).",
    "Suma todos esos valores en un solo número.",
    ...(euc ? ["Saca la raíz cuadrada de la suma. Eso es lo que se devuelve."] : ["Esa suma ya es la distancia: se devuelve tal cual."]),
  ]
  const filas: [string, number[], number][] = [
    ["a", A, 0],
    ["b", B, 0],
    ["a − b", dif, 1],
    [euc ? "(a − b)²" : "|a − b|", transformadas, 2],
  ]
  const px = (v: number) => 20 + v * 32
  const py = (v: number) => 220 - v * 30

  return (
    <>
      <svg className="kn-dibujo" viewBox="0 0 200 230" role="img" aria-label={euc ? "Línea recta entre los dos puntos" : "Recorrido por cuadras entre los dos puntos"}>
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i}>
            <line className="pl-eje" x1={px(0)} x2={px(5)} y1={py(i)} y2={py(i)} />
            {i <= 5 ? <line className="pl-eje" x1={px(i)} x2={px(i)} y1={py(0)} y2={py(7)} /> : null}
          </g>
        ))}
        <path className={"kn-lado" + (paso >= 1 ? " is-on" : "")} d={`M${px(A[0])} ${py(A[1])}H${px(B[0])}V${py(B[1])}`} />
        {paso >= 1 ? (
          <>
            <text x={px((A[0] + B[0]) / 2)} y={py(A[1]) + 14}>
              {Math.abs(dif[0])}
            </text>
            <text x={px(B[0]) + 12} y={py((A[1] + B[1]) / 2)}>
              {Math.abs(dif[1])}
            </text>
          </>
        ) : null}
        {euc && paso >= 4 ? <line className="kn-recta" x1={px(A[0])} y1={py(A[1])} x2={px(B[0])} y2={py(B[1])} /> : null}
        {[A, B].map((p, i) => (
          <g key={i}>
            <circle className="kn-punto" cx={px(p[0])} cy={py(p[1])} r="6" />
            <text x={px(p[0]) - 12} y={py(p[1]) - 6}>
              {i ? "b" : "a"}
            </text>
          </g>
        ))}
      </svg>
      <table className="pl-tabla">
        <thead>
          <tr>
            <th />
            {COLUMNAS.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map(([nombre, valores, desde]) => (
            <tr key={nombre} className={paso === desde ? "is-activa" : ""}>
              <th>{nombre}</th>
              {valores.map((v, i) => (
                <td key={i}>{paso >= desde ? v : "·"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="pl-datos">
        {paso < 3 ? "total = ·" : `suma = ${transformadas.join(" + ")} = ${suma}`}
        {euc && paso >= 4 ? ` → √${suma} = ${f2(Math.sqrt(suma))}` : ""}
      </p>
      <p className="pl-lectura">El dibujo muestra las dos primeras columnas; la cuenta usa las cuatro.</p>
      <Pasos textos={textos} paso={paso} onPaso={setPaso} />
    </>
  )
}

/* ---- 3: elegir los K vecinos ---- */
const FILAS: [string, number, number, Alerta][] = [
  ["Popular", 7, 6, "Verde"],
  ["Laureles", 1, 2, "Amarillo"],
  ["Guayabal", 6, 1, "Rojo"],
  ["Centro", 2, 1, "Rojo"],
  ["Robledo", 0, 5, "Verde"],
]

export function VisualVecinos() {
  const [paso, setPaso] = React.useState(0)
  const [k, setK] = React.useState(3)
  const medidas = FILAS.map(([zona, x, y, alerta]) => ({ zona, x, y, alerta, d: f2(distancia([0, 0], [x, y], "manhattan")) }))
  const lista = paso >= 2 ? [...medidas].sort((a, b) => a.d - b.d) : medidas
  const textos = [
    "Tienes el punto nuevo en (0, 0) y las filas conocidas, cada una con su alerta.",
    "Recorre TODAS las filas y mide la distancia con la función que recibes. Guarda juntas la distancia y la alerta.",
    "Ordena esas parejas de menor a mayor distancia.",
    `Quédate solo con las primeras K = ${k} y devuélvelas.`,
  ]
  return (
    <>
      <table className="pl-tabla">
        <thead>
          <tr>
            <th>Fila</th>
            <th>(x, y)</th>
            <th>Pareja que guardas</th>
          </tr>
        </thead>
        <tbody>
          {lista.map((m, i) => (
            <tr key={m.zona} className={paso === 3 ? (i < k ? "is-activa" : "kn-fuera") : ""}>
              <td>{m.zona}</td>
              <td>
                ({m.x}, {m.y})
              </td>
              <td className="kn-mono">{paso >= 1 ? `(${m.d}, "${m.alerta}")` : `? · ${m.alerta}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <label>
        <span>
          K = <b>{k}</b>
        </span>
        <input type="range" min={1} max={5} value={k} onChange={(e) => setK(+e.target.value)} />
      </label>
      <p className="pl-lectura">Aquí las distancias son por cuadras; tu función debe usar la que le pasen.</p>
      <Pasos textos={textos} paso={paso} onPaso={setPaso} />
    </>
  )
}

/* ---- 4: votación ---- */
const CASOS: Record<string, [number, Alerta][]> = {
  "Con mayoría": [
    [1, "Rojo"],
    [2, "Verde"],
    [3, "Verde"],
  ],
  "Con empate": [
    [1, "Amarillo"],
    [2, "Rojo"],
    [3, "Rojo"],
    [4, "Amarillo"],
  ],
}
const COLOR: Record<Alerta, string> = { Verde: "#1f9d55", Amarillo: "#c98500", Rojo: "#d9434e" }

export function VisualVoto() {
  const [caso, setCaso] = React.useState("Con mayoría")
  const [paso, setPaso] = React.useState(0)
  const vecinos = CASOS[caso]
  const conteo = new Map<Alerta, number>()
  vecinos.forEach(([, a]) => conteo.set(a, (conteo.get(a) ?? 0) + 1))
  const max = Math.max(...conteo.values())
  const ganadora = votar(vecinos.map((v) => v[1]))
  const empate = [...conteo.values()].filter((v) => v === max).length > 1
  const textos = [
    "Recibes las parejas (distancia, alerta), ya ordenadas de la más cercana a la más lejana.",
    "Cuenta cuántos votos tiene cada alerta.",
    "Busca cuál es el mayor número de votos.",
    empate ? `Hay empate: recorre los vecinos en orden y gana la primera alerta con ${max} votos → ${ganadora}.` : `Solo una tiene ${max} votos → se devuelve "${ganadora}".`,
  ]
  return (
    <>
      <div className="pl-tabs">
        {Object.keys(CASOS).map((c) => (
          <button
            key={c}
            type="button"
            aria-selected={c === caso}
            onClick={() => {
              setCaso(c)
              setPaso(0)
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="kn-fichas">
        {vecinos.map(([d, a], i) => (
          <span key={i} className={paso === 3 && i === vecinos.findIndex((v) => v[1] === ganadora) ? "is-elegida" : ""} style={{ borderColor: COLOR[a] }}>
            ({d}, "{a}")
          </span>
        ))}
      </div>
      <div className="kn-barras">
        {[...conteo].map(([a, n]) => (
          <div key={a}>
            <span>{a}</span>
            <i style={{ width: paso >= 1 ? `${(n / vecinos.length) * 100}%` : 0, background: COLOR[a], opacity: paso >= 2 && n < max ? 0.3 : 1 }} />
            <b>{paso >= 1 ? n : "·"}</b>
          </div>
        ))}
      </div>
      <Pasos textos={textos} paso={paso} onPaso={setPaso} />
    </>
  )
}
