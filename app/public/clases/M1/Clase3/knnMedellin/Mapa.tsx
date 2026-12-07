import * as React from "react"
import { ALERTAS, LIMITES, REGISTROS, ZONAS, aVector, distancia, votar, type Alerta, type Metrica, type Registro } from "./datos"

const { latMin, latMax, lonMin, lonMax } = LIMITES
const W = 500
const H = Math.round((W * (latMax - latMin)) / (lonMax - lonMin))
const sx = (lon: number) => ((lon - lonMin) / (lonMax - lonMin)) * W
const sy = (lat: number) => ((latMax - lat) / (latMax - latMin)) * H

const COLOR: Record<Alerta, string> = { Verde: "#1f9d55", Amarillo: "#c98500", Rojo: "#d9434e" }
const RGB: Record<Alerta, number[]> = { Verde: [31, 157, 85], Amarillo: [201, 133, 0], Rojo: [217, 67, 78] }
const NOMBRE: Record<Metrica, string> = { euclidiana: "Euclidiana (dron)", manhattan: "Manhattan (cuadras)" }

/** forma distinta por nivel, para no depender solo del color */
const Marca = ({ alerta, r = 6 }: { alerta: Alerta; r?: number }) =>
  alerta === "Verde" ? (
    <circle r={r} fill={COLOR.Verde} />
  ) : alerta === "Amarillo" ? (
    <path d={`M0 ${-r * 1.2}L${r * 1.15} ${r * 0.85}H${-r * 1.15}Z`} fill={COLOR.Amarillo} />
  ) : (
    <rect x={-r} y={-r} width={2 * r} height={2 * r} fill={COLOR.Rojo} />
  )

type Punto = { lat: number; lon: number; pm25: number; incidentes: number }

function vecinos(punto: Punto, k: number, m: Metrica, conVariables: boolean) {
  const q = aVector(punto, conVariables)
  return REGISTROS.map((r) => ({ r, d: distancia(q, aVector(r, conVariables), m) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, k)
}
const predecir = (v: { r: Registro }[]) => votar(v.map((x) => x.r.alerta))

export default function Mapa() {
  const [punto, setPunto] = React.useState<Punto>({ lat: 6.262, lon: -75.575, pm25: 30, incidentes: 20 })
  const [k, setK] = React.useState(5)
  const [metrica, setMetrica] = React.useState<Metrica>("euclidiana")
  const [conVariables, setConVariables] = React.useState(true)
  const [frontera, setFrontera] = React.useState(true)
  const fondo = React.useRef<HTMLCanvasElement>(null)
  const arrastrando = React.useRef(false)

  const porMetrica = {
    euclidiana: vecinos(punto, k, "euclidiana", conVariables),
    manhattan: vecinos(punto, k, "manhattan", conVariables),
  }
  const activos = porMetrica[metrica]
  const prediccion = predecir(activos)

  // frontera de decisión: qué diría KNN en cada celda, con las mismas variables del punto nuevo
  React.useEffect(() => {
    const c = fondo.current!
    const ctx = c.getContext("2d")!
    ctx.clearRect(0, 0, c.width, c.height)
    if (!frontera) return
    const vectores = REGISTROS.map((r) => [aVector(r, conVariables), r.alerta] as const)
    const img = ctx.createImageData(c.width, c.height)
    for (let f = 0; f < c.height; f++)
      for (let col = 0; col < c.width; col++) {
        const q = aVector(
          { ...punto, lat: latMax - ((f + 0.5) / c.height) * (latMax - latMin), lon: lonMin + ((col + 0.5) / c.width) * (lonMax - lonMin) },
          conVariables,
        )
        const cercanos = vectores
          .map(([v, a]) => [distancia(q, v, metrica), a] as const)
          .sort((a, b) => a[0] - b[0])
          .slice(0, k)
        img.data.set([...RGB[votar(cercanos.map((x) => x[1]))], 70], (f * c.width + col) * 4)
      }
    ctx.putImageData(img, 0, 0)
  }, [punto.pm25, punto.incidentes, k, metrica, conVariables, frontera]) // mover el punto no cambia la frontera

  const mover = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect()
    const lim = (v: number) => Math.max(0, Math.min(1, v))
    setPunto((p) => ({
      ...p,
      lon: lonMin + lim((e.clientX - r.left) / r.width) * (lonMax - lonMin),
      lat: latMax - lim((e.clientY - r.top) / r.height) * (latMax - latMin),
    }))
  }

  const deslizador = (etiqueta: string, clave: keyof Punto, min: number, max: number, paso: number, decimales = 0) => (
    <label>
      <span>
        {etiqueta} = <b>{punto[clave].toFixed(decimales)}</b>
      </span>
      <input type="range" min={min} max={max} step={paso} value={punto[clave]} onChange={(e) => setPunto({ ...punto, [clave]: +e.target.value })} />
    </label>
  )

  const px = sx(punto.lon)
  const py = sy(punto.lat)

  return (
    <section id="knn-explora">
      <h2 className="pl-seccion">1. Explora la ciudad</h2>
      <p className="pl-sub">
        KNN no aprende fórmulas: guarda los puntos conocidos y, ante uno nuevo, pregunta a sus K vecinos más cercanos. “Dime quiénes son tus vecinos y te diré
        quién eres.”
      </p>
      <div className="pl-par kn-principal">
        <div className="pl-card">
          <div className="kn-mapa">
            <canvas ref={fondo} width={60} height={Math.round((60 * H) / W)} />
            <svg
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label="Plano esquemático de Medellín con los registros y el punto nuevo"
              onPointerDown={(e) => {
                arrastrando.current = true
                e.currentTarget.setPointerCapture(e.pointerId)
                mover(e)
              }}
              onPointerMove={(e) => arrastrando.current && mover(e)}
              onPointerUp={() => (arrastrando.current = false)}
              onPointerCancel={() => (arrastrando.current = false)}
            >
              <path className="kn-rio" d={`M${sx(-75.575)} ${H}C${sx(-75.578)} ${sy(6.23)} ${sx(-75.577)} ${sy(6.255)} ${sx(-75.573)} ${sy(6.27)}S${sx(-75.563)} ${sy(6.3)} ${sx(-75.556)} 0`} />
              {ZONAS.map(([n, lat, lon]) => (
                <text key={n} x={sx(lon)} y={sy(lat + 0.0062)}>
                  {n}
                </text>
              ))}
              {activos.map(({ r }, i) => {
                const x = sx(r.lon)
                const y = sy(r.lat)
                const recta = `M${px} ${py}L${x} ${y}`
                const cuadras = `M${px} ${py}H${x}V${y}`
                return (
                  <g key={i}>
                    <path className="kn-otra" d={metrica === "euclidiana" ? cuadras : recta} />
                    <path className="kn-via" d={metrica === "euclidiana" ? recta : cuadras} />
                  </g>
                )
              })}
              {REGISTROS.map((r, i) => {
                const esVecino = activos.some((v) => v.r === r)
                return (
                  <g key={i} transform={`translate(${sx(r.lon)} ${sy(r.lat)})`}>
                    <title>{`${r.zona}: ${r.alerta} · PM2.5 ${r.pm25} · incidentes ${r.incidentes}`}</title>
                    {esVecino ? <circle r="11" className="kn-halo" /> : null}
                    <Marca alerta={r.alerta} r={esVecino ? 6 : 4.5} />
                  </g>
                )
              })}
              <g transform={`translate(${px} ${py})`} className="kn-nuevo">
                <circle r="11" fill={COLOR[prediccion]} />
                <text y="4.5">?</text>
              </g>
            </svg>
          </div>
          <div className="pl-leyenda">
            {ALERTAS.map((a) => (
              <span key={a}>
                <svg width="12" height="12" viewBox="-7 -8 14 15">
                  <Marca alerta={a} />
                </svg>{" "}
                {a}
              </span>
            ))}
            <span>Línea llena: métrica activa · punteada: la otra</span>
          </div>
          <p className="pl-lectura">Haz clic o arrastra para ubicar el punto nuevo. Plano esquemático con datos simulados, no es cartografía oficial.</p>
        </div>

        <div className="pl-card">
          <div className="pl-tabs">
            {(Object.keys(NOMBRE) as Metrica[]).map((m) => (
              <button key={m} type="button" aria-selected={m === metrica} onClick={() => setMetrica(m)}>
                {NOMBRE[m]}
              </button>
            ))}
          </div>
          <label>
            <span>
              K vecinos = <b>{k}</b>
            </span>
            <input type="range" min={1} max={15} value={k} onChange={(e) => setK(+e.target.value)} />
          </label>
          {deslizador("Latitud", "lat", latMin, latMax, 0.001, 4)}
          {deslizador("Longitud", "lon", lonMin, lonMax, 0.001, 4)}
          {deslizador("PM2.5 (µg/m³)", "pm25", 10, 55, 1)}
          {deslizador("Incidentes viales al mes", "incidentes", 0, 45, 1)}
          <label className="kn-check">
            <input type="checkbox" checked={conVariables} onChange={(e) => setConVariables(e.target.checked)} /> Usar las variables urbanas en la distancia
          </label>
          <label className="kn-check">
            <input type="checkbox" checked={frontera} onChange={(e) => setFrontera(e.target.checked)} /> Mostrar frontera de decisión
          </label>
          <p className="kn-prediccion" style={{ borderColor: COLOR[prediccion] }} aria-live="polite">
            Nivel de alerta predicho: <b>{prediccion}</b>
          </p>
        </div>
      </div>

      <div className="pl-par pl-ajustes pl-arriba">
        {(Object.keys(NOMBRE) as Metrica[]).map((m) => (
          <div key={m} className={"pl-card" + (m === metrica ? " kn-activa" : "")}>
            <h2>
              {NOMBRE[m]} → {predecir(porMetrica[m])}
            </h2>
            <table className="pl-tabla">
              <thead>
                <tr>
                  <th>Vecino</th>
                  <th>Alerta</th>
                  <th>Distancia</th>
                </tr>
              </thead>
              <tbody>
                {porMetrica[m].map(({ r, d }, i) => (
                  <tr key={i}>
                    <td>
                      {i + 1}. {r.zona}
                    </td>
                    <td>{r.alerta}</td>
                    <td>{d.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
      <p className="pl-lectura">
        En Medellín un dron cruza el Valle de Aburrá en línea recta (Euclidiana); un domiciliario recorre cuadras (Manhattan). La posición se mide en km; PM2.5 e
        incidentes se dividen por 10 para que ninguna variable domine la distancia solo por su escala. En empate gana la clase del vecino más cercano.
      </p>
    </section>
  )
}
