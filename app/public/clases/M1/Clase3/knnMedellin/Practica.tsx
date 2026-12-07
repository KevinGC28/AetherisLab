import * as React from "react"
import katex from "katex"
import "katex/dist/katex.min.css"
import { distancia, votar, type Alerta, type Metrica } from "./datos"

const Formula = ({ tex }: { tex: string }) => <div dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, { displayMode: true }) }} />
const leer = (t: string) => Number(t.trim().replace(",", ".").replace("−", "-"))
const igual = (t: string, v: number) => t.trim() !== "" && Math.abs(leer(t) - v) <= 0.051

function Pistas({ lista }: { lista: string[] }) {
  const [n, setN] = React.useState(0)
  return (
    <>
      <button type="button" onClick={() => setN(n + 1)} disabled={n === lista.length}>
        Pedir pista ({n}/{lista.length})
      </button>
      {lista.slice(0, n).map((p) => (
        <p key={p} className="pl-aviso">
          {p}
        </p>
      ))}
    </>
  )
}

/* Una distancia entre dos puntos, paso a paso. */
function Distancia({ metrica, a, b }: { metrica: Metrica; a: [number, number]; b: [number, number] }) {
  const dx = a[0] - b[0]
  const dy = a[1] - b[1]
  const euc = metrica === "euclidiana"
  const pasos: [string, number][] = euc
    ? [
        ["x₁ − x₂", dx],
        ["y₁ − y₂", dy],
        ["Suma de los cuadrados", dx * dx + dy * dy],
        ["Distancia Euclidiana", Math.hypot(dx, dy)],
      ]
    : [
        ["|x₁ − x₂|", Math.abs(dx)],
        ["|y₁ − y₂|", Math.abs(dy)],
        ["Distancia Manhattan", Math.abs(dx) + Math.abs(dy)],
      ]
  const [resp, setResp] = React.useState<string[]>(pasos.map(() => ""))
  const bien = pasos.map(([, v], i) => igual(resp[i], v))

  return (
    <div className="pl-card">
      <h2>{euc ? "A · Distancia Euclidiana" : "B · Distancia Manhattan"}</h2>
      <Formula tex={euc ? String.raw`d=\sqrt{(x_1-x_2)^2+(y_1-y_2)^2}` : String.raw`d=|x_1-x_2|+|y_1-y_2|`} />
      <p className="pl-datos">
        Punto 1 = ({a.join(", ")}) · Punto 2 = ({b.join(", ")})
      </p>
      {pasos.map(([nombre], i) => (
        <label key={nombre} className="kn-paso">
          <span>{nombre}</span>
          <input value={resp[i]} disabled={i > 0 && !bien[i - 1]} onChange={(e) => setResp(resp.map((r, k) => (k === i ? e.target.value : r)))} />
          <b aria-live="polite">{resp[i].trim() === "" ? "" : bien[i] ? "✓" : "✗"}</b>
        </label>
      ))}
      {bien.every(Boolean) ? <p className="pl-aviso is-ok">¡Correcto!</p> : null}
      <Pistas
        lista={
          euc
            ? ["Resta en el orden de la fórmula: primero el punto 1, luego el 2.", "Un número negativo al cuadrado es positivo.", "El último paso es la raíz cuadrada de la suma."]
            : ["El valor absoluto quita el signo.", "Es la cantidad de cuadras en horizontal más las cuadras en vertical."]
        }
      />
    </div>
  )
}

/* Vecinos y votación. */
const CONSULTA = [0, 0]
const PUNTOS: [string, number, number, Alerta][] = [
  ["A", 1, 1, "Verde"],
  ["B", 3, 3, "Rojo"],
  ["C", 0, 5, "Verde"],
  ["D", -3, -3, "Rojo"],
  ["E", 6, 0, "Rojo"],
]
const KS = [1, 2, 3, 5]

function clase(m: Metrica, k: number) {
  const orden = PUNTOS.map((p) => [distancia(CONSULTA, [p[1], p[2]], m), p[3]] as const).sort((x, y) => x[0] - y[0])
  return votar(orden.slice(0, k).map((x) => x[1]))
}

function Vecinos() {
  const [metrica, setMetrica] = React.useState<Metrica>("euclidiana")
  const [dist, setDist] = React.useState<Record<string, string>>({})
  const [votos, setVotos] = React.useState<Record<string, Alerta>>({})
  const clave = (n: string | number) => metrica + n
  const listas = PUNTOS.every(([n, x, y]) => igual(dist[clave(n)] ?? "", distancia(CONSULTA, [x, y], metrica)))
  const todo = KS.every((k) => votos[clave(k)] === clase(metrica, k))

  return (
    <div className="pl-card">
      <h2>C · ¿Quiénes son los vecinos?</h2>
      <p>El punto nuevo está en (0, 0). Calcula su distancia a cada punto (2 decimales) y luego vota para distintos valores de K.</p>
      <div className="pl-tabs">
        {(["euclidiana", "manhattan"] as Metrica[]).map((m) => (
          <button key={m} type="button" aria-selected={m === metrica} onClick={() => setMetrica(m)}>
            {m === "euclidiana" ? "Euclidiana" : "Manhattan"}
          </button>
        ))}
      </div>
      <table className="pl-tabla">
        <thead>
          <tr>
            <th>Punto</th>
            <th>(x, y)</th>
            <th>Alerta</th>
            <th>Tu distancia</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {PUNTOS.map(([n, x, y, a]) => {
            const v = dist[clave(n)] ?? ""
            return (
              <tr key={n}>
                <td>{n}</td>
                <td>
                  ({x}, {y})
                </td>
                <td>{a}</td>
                <td>
                  <input className="kn-corto" aria-label={"Distancia al punto " + n} value={v} onChange={(e) => setDist({ ...dist, [clave(n)]: e.target.value })} />
                </td>
                <td>{v.trim() === "" ? "" : igual(v, distancia(CONSULTA, [x, y], metrica)) ? "✓" : "✗"}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {listas ? (
        <>
          <p>
            <b>Ahora vota.</b> En caso de empate gana la clase del vecino más cercano.
          </p>
          {KS.map((k) => (
            <div key={k} className="kn-voto">
              <span>K = {k}</span>
              {(["Verde", "Rojo"] as Alerta[]).map((a) => (
                <button key={a} type="button" aria-pressed={votos[clave(k)] === a} onClick={() => setVotos({ ...votos, [clave(k)]: a })}>
                  {a}
                </button>
              ))}
              <b>{votos[clave(k)] ? (votos[clave(k)] === clase(metrica, k) ? "✓" : "✗ ordena de nuevo y cuenta") : ""}</b>
            </div>
          ))}
          {todo ? <p className="pl-aviso is-ok">¡Bien! Ahora cambia de métrica y compara qué pasa con K = 3.</p> : null}
        </>
      ) : (
        <p className="pl-lectura">La votación se activa cuando las cinco distancias estén bien.</p>
      )}
      <Pistas
        key={metrica}
        lista={["Como el punto nuevo es (0, 0), las diferencias son las propias coordenadas.", "Ordena de menor a mayor y quédate con los K primeros.", "Con K = 2 puede haber un voto para cada clase: mira cuál de los dos está más cerca."]}
      />
    </div>
  )
}

export default function Practica() {
  return (
    <section id="knn-calcula">
      <h2 className="pl-seccion">2. Haz las cuentas</h2>
      <p className="pl-sub">Con coordenadas sencillas, antes de programar.</p>
      <div className="pl-par pl-arriba">
        <Distancia metrica="euclidiana" a={[1, 2]} b={[4, 6]} />
        <Distancia metrica="manhattan" a={[2, 1]} b={[7, 13]} />
      </div>
      <div className="pl-ajustes">
        <Vecinos />
      </div>
    </section>
  )
}
