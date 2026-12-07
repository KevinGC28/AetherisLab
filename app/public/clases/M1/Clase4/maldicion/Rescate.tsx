import * as React from "react"
import { MAX_COMPONENTES, TRAIN, dosColumnas, evaluar, pca, precisionPca, senal } from "./nucleo"
import { Marca } from "./Plano"
import { useDiferido } from "./Graficas"

function Nube({ titulo, puntos }: { titulo: string; puntos: [number, number][] }) {
  const xs = puntos.map((p) => p[0])
  const ys = puntos.map((p) => p[1])
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  return (
    <div className="pl-card">
      <h2>{titulo}</h2>
      <svg className="md-nube" viewBox="0 0 320 240" role="img" aria-label={titulo}>
        {puntos.map(([x, y], i) => (
          <g key={i} transform={`translate(${10 + ((x - x0) / (x1 - x0 || 1)) * 300} ${230 - ((y - y0) / (y1 - y0 || 1)) * 220})`}>
            <Marca alerta={TRAIN[i].alerta} r={4} />
          </g>
        ))}
      </svg>
    </div>
  )
}

type Props = { ruido: number; escala: number; k: number; n: number; onN: (n: number) => void }

const RETOS: [string, string, (p: { ruido: number; n: number; antes: number; despues: number }) => boolean][] = [
  ["Rescata el modelo: con 1.000 columnas o más, consigue que PCA mejore al menos 10 puntos.", "Prueba pocas componentes (2 a 5) y mira la intensidad del ruido: si es muy alta, no hay rescate.", (p) => p.ruido >= 1000 && p.despues - p.antes >= 0.1],
  ["Quédate corto: usa 1 sola componente y observa qué se pierde.", "Mueve el deslizador de componentes hasta el extremo izquierdo.", (p) => p.n === 1],
  ["Pásate: con 1.000 columnas o más, usa 40 componentes o más.", "Fíjate en las barras: ¿las componentes nuevas se parecen a la ciudad?", (p) => p.ruido >= 1000 && p.n >= 40],
  ["Encuentra el límite: logra que ni PCA pueda salvar el modelo (menos de 65 %).", "Sube la intensidad del ruido a 1 y dale el golpe de 5.000 columnas.", (p) => p.ruido >= 1000 && p.despues < 0.65],
]

export default function Rescate({ ruido, escala, k, n, onN }: Props) {
  const [datos, ocupado] = useDiferido(
    () => ({ ...pca(ruido, escala), antes: evaluar(ruido, escala, k).precision, ruido, escala, k }),
    [ruido, escala, k],
  )
  const [logrados, setLogrados] = React.useState<boolean[]>(RETOS.map(() => false))
  const [pistas, setPistas] = React.useState<boolean[]>(RETOS.map(() => false))
  const al = datos && !ocupado
  const despues = datos ? precisionPca(datos.ruido, datos.escala, datos.k, n) : 0

  React.useEffect(() => {
    if (!al) return
    const estado = { ruido: datos.ruido, n, antes: datos.antes, despues }
    setLogrados((l) => l.map((v, i) => v || RETOS[i][2](estado)))
  }, [al, datos, n, despues])

  if (!datos) return <p className="pl-lectura">Calculando PCA…</p>
  const varianza = datos.varianza.slice(0, n).reduce((s, v) => s + v, 0)
  const parecido = senal(datos.ruido, datos.escala, Math.min(n, 20))
  const pct = (v: number) => Math.round(v * 100) + " %"

  return (
    <>
      <div className="pl-card">
        <label>
          <span>
            Componentes principales (n_components) = <b>{n}</b> · conservan el <b>{(varianza * 100).toFixed(1)} %</b> de la varianza
          </span>
          <input type="range" min={1} max={MAX_COMPONENTES} value={n} onChange={(e) => onN(+e.target.value)} />
        </label>
        <div className="pl-metricas">
          <div>
            <small>
              Con ruido sin comprimir ({(8 + datos.ruido).toLocaleString("es-CO")} columnas)
            </small>
            <strong>{pct(datos.antes)}</strong>
          </div>
          <div>
            <small>Después de PCA ({n} columnas)</small>
            <strong>{pct(despues)}</strong>
          </div>
          <div>
            <small>Diferencia</small>
            <strong style={{ color: despues >= datos.antes ? "#1f9d55" : "#d9434e" }}>
              {despues >= datos.antes ? "+" : "−"}
              {Math.abs(Math.round((despues - datos.antes) * 100))} pts
            </strong>
          </div>
        </div>
        {ocupado ? <p className="pl-lectura">Calculando PCA…</p> : null}
      </div>

      <div className="pl-par pl-ajustes pl-arriba">
        <Nube titulo={datos.ruido >= 2 ? "Antes: dos de las columnas basura" : "Antes: PM2.5 contra incidentes"} puntos={TRAIN.map((_, i) => dosColumnas(i, datos.ruido, datos.escala))} />
        <Nube titulo="Después: las dos primeras componentes" puntos={datos.train.map((f) => [f[0], f[1]])} />
      </div>

      <div className="pl-card pl-ajustes">
        <h2>¿Cuánta ciudad hay en cada componente?</h2>
        <div className="md-barras">
          {parecido.map((v, i) => (
            <div key={i} title={`Componente ${i + 1}: ${v.toFixed(2)}`}>
              <i style={{ height: `${v * 100}%` }} />
              <span>{i + 1}</span>
            </div>
          ))}
        </div>
        <p className="pl-lectura">
          Parecido (correlación) entre cada componente y la señal real de aire y tráfico. Barras altas = estructura útil; bajas = ruido. PCA solo mira la
          varianza, no la etiqueta: rescata la ciudad cuando su señal sobresale del ruido, y falla cuando el ruido es tan fuerte que la tapa. Se muestran hasta 20.
        </p>
      </div>

      <div className="pl-card pl-ajustes">
        <h2>
          Retos del rescate ({logrados.filter(Boolean).length}/{RETOS.length})
        </h2>
        {RETOS.map(([reto, pista], i) => (
          <div key={reto} className={"md-reto" + (logrados[i] ? " is-hecho" : "")}>
            <span>{logrados[i] ? "✓" : "○"}</span>
            <p>
              {reto}
              {pistas[i] ? <small> Pista: {pista}</small> : null}
            </p>
            <button type="button" className="pl-bombillo" disabled={pistas[i]} aria-label="Pista del reto" onClick={() => setPistas(pistas.map((v, j) => v || j === i))}>
              💡
            </button>
          </div>
        ))}
      </div>
    </>
  )
}
