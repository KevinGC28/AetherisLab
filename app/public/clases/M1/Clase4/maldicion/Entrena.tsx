import * as React from "react"
import { evaluar, precisionPca } from "./nucleo"

const azar = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))
const elegir = <T,>(l: T[]) => l[azar(0, l.length - 1)]

/** barras horizontales con etiqueta y valor */
export function Barras({ filas }: { filas: [string, number, string?][] }) {
  const max = Math.max(...filas.map((f) => Math.abs(f[1])), 1e-9)
  return (
    <div className="md-filas">
      {filas.map(([t, v, color], i) => (
        <div key={i} className="md-fila">
          <span>{t}</span>
          <i style={{ width: `${(Math.abs(v) / max) * 100}%`, background: color }} />
          <b>{+v.toFixed(2)}</b>
        </div>
      ))}
    </div>
  )
}

/* ================= Cálculos sin fin ================= */
type Ejercicio = { enunciado: string; respuesta: number; unidad: string; barras: [string, number, string?][]; pista: string; pasos: string }

const GENERADORES: Record<string, () => Ejercicio> = {
  "Distancia con ruido": () => {
    const real = [azar(1, 4), azar(1, 4)]
    const basura = Array.from({ length: azar(2, 5) }, () => azar(1, 6))
    const suma = [...real, ...basura].reduce((s, v) => s + v * v, 0)
    return {
      enunciado: `Dos puntos difieren en ${real.join(" y ")} en las columnas de la ciudad, y en ${basura.join(", ")} en las columnas basura. ¿Cuál es su distancia Euclidiana? (2 decimales)`,
      respuesta: Math.sqrt(suma),
      unidad: "",
      barras: [...real.map((v, i): [string, number, string] => [`Ciudad ${i + 1}: ${v}²`, v * v, "#3987e5"]), ...basura.map((v, i): [string, number, string] => [`Basura ${i + 1}: ${v}²`, v * v, "#d95926"])],
      pista: "Eleva cada diferencia al cuadrado, súmalas todas y saca la raíz.",
      pasos: `√${suma} = ${Math.sqrt(suma).toFixed(2)}. El ruido aporta ${basura.reduce((s, v) => s + v * v, 0)} de ${suma}.`,
    }
  },
  "Brecha de distancias": () => {
    const min = elegir([2, 4, 5, 10, 20, 25])
    const max = min + elegir([1, 2, 5, 10, 20])
    return {
      enunciado: `El vecino más cercano está a ${min} y el más lejano a ${max}. ¿Cuánto vale la brecha (lejano − cercano) / cercano, en %?`,
      respuesta: ((max - min) / min) * 100,
      unidad: "%",
      barras: [
        ["Más cercano", min, "#1f9d55"],
        ["Más lejano", max, "#d9434e"],
      ],
      pista: "Resta, divide entre el más cercano y multiplica por 100.",
      pasos: `(${max} − ${min}) / ${min} × 100 = ${(((max - min) / min) * 100).toFixed(1)} %`,
    }
  },
  "Varianza explicada": () => {
    const valores = Array.from({ length: 5 }, () => azar(1, 30)).sort((a, b) => b - a)
    const n = azar(1, 3)
    const total = valores.reduce((s, v) => s + v, 0)
    const parte = valores.slice(0, n).reduce((s, v) => s + v, 0)
    return {
      enunciado: `PCA entrega estos valores propios: ${valores.join(", ")}. ¿Qué % de la varianza conservan las ${n} primeras componentes?`,
      respuesta: (parte / total) * 100,
      unidad: "%",
      barras: valores.map((v, i) => [`CP${i + 1}`, v, i < n ? "#3987e5" : "#8a8a93"]),
      pista: "Suma las componentes que conservas y divide entre la suma de todas.",
      pasos: `${parte} / ${total} × 100 = ${((parte / total) * 100).toFixed(1)} %`,
    }
  },
  "Cuánto pesa el ruido": () => {
    const d = elegir([10, 50, 100, 500, 1000, 5000])
    const s = elegir([0.5, 1, 2])
    return {
      enunciado: `Cada columna basura tiene desviación ${s}. En promedio, la distancia² que aportan D columnas es 2 · D · σ². ¿Cuánto aportan ${d} columnas?`,
      respuesta: 2 * d * s * s,
      unidad: "",
      barras: [
        ["8 columnas reales", 16, "#3987e5"],
        [`${d} columnas basura`, 2 * d * s * s, "#d95926"],
      ],
      pista: "Primero eleva σ al cuadrado.",
      pasos: `2 × ${d} × ${s}² = ${2 * d * s * s}. Las 8 columnas reales aportan en promedio 2 × 8 × 1 = 16.`,
    }
  },
}

export function Calculos() {
  const [tipo, setTipo] = React.useState(Object.keys(GENERADORES)[0])
  const [ej, setEj] = React.useState(() => GENERADORES[Object.keys(GENERADORES)[0]]())
  const [texto, setTexto] = React.useState("")
  const [intentos, setIntentos] = React.useState(0)
  const [bien, setBien] = React.useState(false)
  const [marcador, setMarcador] = React.useState({ aciertos: 0, racha: 0 })

  const nuevo = (t = tipo) => {
    setTipo(t)
    setEj(GENERADORES[t]())
    setTexto("")
    setIntentos(0)
    setBien(false)
  }
  const comprobar = (e: React.FormEvent) => {
    e.preventDefault()
    if (bien || texto.trim() === "") return
    const v = Number(texto.trim().replace(",", ".").replace("%", ""))
    if (Math.abs(v - ej.respuesta) <= Math.max(0.06, ej.respuesta * 0.002)) {
      setBien(true)
      setMarcador((m) => ({ aciertos: m.aciertos + 1, racha: intentos ? 1 : m.racha + 1 }))
    } else {
      setIntentos(intentos + 1)
      setMarcador((m) => ({ ...m, racha: 0 }))
    }
  }

  return (
    <div className="pl-card">
      <div className="pl-tabs md-envuelve">
        {Object.keys(GENERADORES).map((t) => (
          <button key={t} type="button" aria-selected={t === tipo} onClick={() => nuevo(t)}>
            {t}
          </button>
        ))}
      </div>
      <p>{ej.enunciado}</p>
      <div className="pl-par pl-arriba">
        <form onSubmit={comprobar}>
          <input aria-label="Tu respuesta" placeholder={"Tu respuesta " + ej.unidad} value={texto} onChange={(e) => setTexto(e.target.value)} />
          <div className="pl-controles">
            <button type="submit" className="pl-primario">
              Comprobar
            </button>
            <button type="button" onClick={() => nuevo()}>
              Otro ejercicio →
            </button>
          </div>
          <div aria-live="polite">
            {bien ? <p className="pl-aviso is-ok">¡Correcto!</p> : null}
            {!bien && intentos === 1 ? <p className="pl-aviso is-warn">Casi. Pista: {ej.pista}</p> : null}
            {!bien && intentos > 1 ? <p className="pl-aviso is-warn">Pista: {ej.pista}</p> : null}
            {bien || intentos >= 3 ? <p className="pl-datos">{ej.pasos}</p> : null}
          </div>
          <p className="pl-lectura">
            Aciertos: {marcador.aciertos} · racha sin fallos: {marcador.racha}
          </p>
        </form>
        <Barras filas={ej.barras} />
      </div>
    </div>
  )
}

/* ================= Adivina antes de ver ================= */
const reto = () => ({ d: elegir([0, 10, 100, 500, 1000, 2500, 5000]), s: elegir([0.3, 0.5, 0.75, 1]) })

export function Adivina() {
  const [caso, setCaso] = React.useState(reto)
  const [apuesta, setApuesta] = React.useState(75)
  const [mejora, setMejora] = React.useState<boolean | null>(null)
  const [res, setRes] = React.useState<{ antes: number; despues: number; puntos: number } | null>(null)
  const [total, setTotal] = React.useState({ puntos: 0, rondas: 0 })

  const revelar = () => {
    const antes = Math.round(evaluar(caso.d, caso.s, 7).precision * 100)
    const despues = Math.round(precisionPca(caso.d, caso.s, 7, 5) * 100)
    const puntos = Math.max(0, 50 - 2 * Math.abs(apuesta - antes)) + (mejora === despues - antes >= 5 ? 50 : 0)
    setRes({ antes, despues, puntos })
    setTotal((t) => ({ puntos: t.puntos + puntos, rondas: t.rondas + 1 }))
  }

  return (
    <div className="pl-card">
      <p className="pl-datos">
        Caso: {caso.d.toLocaleString("es-CO")} columnas basura · intensidad {caso.s} · K = 7 · PCA con 5 componentes
      </p>
      <label>
        <span>
          ¿Qué precisión tendrá el KNN sin comprimir? <b>{apuesta} %</b>
        </span>
        <input type="range" min={30} max={100} value={apuesta} disabled={res !== null} onChange={(e) => setApuesta(+e.target.value)} />
      </label>
      <div className="pl-controles">
        <span>¿PCA la mejorará en 5 puntos o más?</span>
        <div className="pl-tabs">
          {[true, false].map((v) => (
            <button key={String(v)} type="button" aria-selected={mejora === v} disabled={res !== null} onClick={() => setMejora(v)}>
              {v ? "Sí" : "No"}
            </button>
          ))}
        </div>
      </div>
      {res ? (
        <>
          <Barras
            filas={[
              ["Tu apuesta", apuesta, "#9085e9"],
              ["Sin comprimir", res.antes, "#d95926"],
              ["Con PCA", res.despues, "#3987e5"],
            ]}
          />
          <p className={"pl-aviso" + (res.puntos >= 70 ? " is-ok" : " is-warn")}>
            Ganaste {res.puntos} de 100 puntos. PCA {res.despues - res.antes >= 5 ? "sí" : "no"} mejoró lo suficiente (diferencia: {res.despues - res.antes} puntos porcentuales).
          </p>
          <button
            type="button"
            className="pl-primario"
            onClick={() => {
              setCaso(reto())
              setMejora(null)
              setRes(null)
            }}
          >
            Siguiente ronda →
          </button>
        </>
      ) : (
        <button type="button" className="pl-primario" disabled={mejora === null} onClick={revelar}>
          Revelar
        </button>
      )}
      <p className="pl-lectura">
        Marcador: {total.puntos} puntos en {total.rondas} rondas.
      </p>
    </div>
  )
}

/* ================= Quiz ================= */
// la primera opción es la correcta; se muestran rotadas
const PREGUNTAS: [string, string[], string][] = [
  ["Al añadir muchas columnas de ruido, la brecha relativa entre el vecino más lejano y el más cercano…", ["tiende a cero", "crece sin límite", "no cambia"], "Todas las distancias crecen, pero su diferencia relativa se encoge."],
  ["¿Por qué KNN sufre tanto con el ruido?", ["Porque decide solo con distancias, y todas las columnas cuentan", "Porque necesita aprender un peso por columna", "Porque solo funciona con dos columnas"], "KNN no sabe qué columnas son útiles: las suma todas."],
  ["¿PCA usa las etiquetas (Verde, Amarillo, Rojo) para elegir las componentes?", ["No, solo mira cómo varían las columnas", "Sí, busca las que mejor separan las clases", "Solo si hay ruido"], "PCA es no supervisado."],
  ["¿Sobre qué datos se calculan la media y las componentes de PCA?", ["Solo sobre los de entrenamiento", "Sobre entrenamiento y prueba juntos", "Solo sobre los de prueba"], "Usar los de prueba filtraría información y la evaluación sería optimista."],
  ["Si usas demasiadas componentes…", ["vuelves a meter ruido en las distancias", "la precisión siempre sube", "PCA deja de funcionar"], "Las componentes tardías suelen ser casi puro ruido."],
  ["Conservar más varianza, ¿garantiza más precisión?", ["No: la varianza puede venir del ruido", "Sí, siempre", "Sí, si K es grande"], "Varianza no es lo mismo que información útil para la etiqueta."],
  ["Si sabes que unas columnas no tienen relación con la ciudad, lo mejor es…", ["quitarlas antes de entrenar", "aplicar PCA y dejarlas", "subir K hasta compensar"], "Seleccionar variables con criterio es la defensa más directa."],
  ["Para cubrir el espacio con la misma densidad al subir las dimensiones, los datos necesarios…", ["crecen de forma exponencial", "crecen igual que las columnas", "no cambian"], "10 puntos por eje son 100 en 2D y 10.000 millones en 10D."],
]

export function Quiz() {
  const [resp, setResp] = React.useState<(number | null)[]>(PREGUNTAS.map(() => null))
  const aciertos = resp.filter((r) => r === 0).length
  const contestadas = resp.filter((r) => r !== null).length
  return (
    <div className="pl-card">
      <p className="pl-datos">
        {contestadas}/{PREGUNTAS.length} contestadas · {aciertos} correctas
      </p>
      <progress max={PREGUNTAS.length} value={aciertos} />
      {PREGUNTAS.map(([pregunta, opciones, porque], i) => (
        <fieldset key={pregunta} className="md-pregunta">
          <legend>
            {i + 1}. {pregunta}
          </legend>
          {opciones.map((_, k) => {
            const o = (k + i) % opciones.length
            return (
              <button
                key={o}
                type="button"
                disabled={resp[i] !== null}
                className={resp[i] === null ? "" : o === 0 ? "is-bien" : resp[i] === o ? "is-mal" : ""}
                onClick={() => setResp(resp.map((r, j) => (j === i ? o : r)))}
              >
                {opciones[o]}
              </button>
            )
          })}
          {resp[i] !== null ? (
            <p className="pl-lectura">
              {resp[i] === 0 ? "✓ " : "✗ "}
              {porque}
            </p>
          ) : null}
        </fieldset>
      ))}
      <button type="button" onClick={() => setResp(PREGUNTAS.map(() => null))}>
        Repetir el quiz
      </button>
    </div>
  )
}
