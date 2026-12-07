import * as React from "react"
import Codigo, { useBorrador } from "./Codigo"
import { ejecutarPrograma, type Resultado } from "./python"

const FILAS = [
  [0, 0, 0],
  [0, 1, 0],
  [1, 0, 0],
  [1, 1, 1],
] as const

const num = (v: number) => +v.toFixed(3)

const Bombillo = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 18h6M10 22h4M15.1 14c.2-1 .6-1.7 1.4-2.5A6 6 0 1 0 6 8c0 1.5.6 2.7 1.5 3.5.8.8 1.3 1.5 1.4 2.5Z" />
  </svg>
)

/* ================= 1. La compuerta AND ================= */
function Compuerta() {
  const [x1, setX1] = React.useState(0)
  const [x2, setX2] = React.useState(0)
  const y = x1 & x2

  const interruptor = (nombre: string, v: number, cambiar: (v: number) => void) => (
    <button type="button" role="switch" aria-checked={v === 1} className="pl-interruptor" onClick={() => cambiar(1 - v)}>
      <span>{nombre}</span>
      <i />
      <b>{v}</b>
    </button>
  )

  return (
    <section>
      <h2 className="pl-seccion">1. Conoce la compuerta AND</h2>
      <p className="pl-sub">Enciende y apaga las entradas. La salida solo es 1 cuando ambas entradas son 1.</p>
      <div className="pl-par">
        <div className="pl-card">
          <div className="pl-compuerta">
            <div>
              {interruptor("x1", x1, setX1)}
              {interruptor("x2", x2, setX2)}
            </div>
            <span className="pl-and">AND</span>
            <div className={"pl-foco" + (y ? " is-on" : "")} aria-live="polite">
              <small>salida y</small>
              <strong>{y}</strong>
            </div>
          </div>
        </div>
        <div className="pl-card">
          <table className="pl-tabla">
            <thead>
              <tr>
                <th>x1</th>
                <th>x2</th>
                <th>y esperada</th>
              </tr>
            </thead>
            <tbody>
              {FILAS.map(([a, b, s]) => (
                <tr key={`${a}${b}`} className={a === x1 && b === x2 ? "is-activa" : ""} aria-current={a === x1 && b === x2 ? "true" : undefined}>
                  <td>{a}</td>
                  <td>{b}</td>
                  <td>{s}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="pl-card pl-ajustes">
        <h2>¿Cómo decide un perceptrón?</h2>
        <p>
          Cada entrada tiene un <b>peso</b> (w1, w2) que indica cuánto importa. El <b>sesgo</b> b mueve el punto a partir del cual se enciende. Se calcula la
          suma <code>w1·x1 + w2·x2 + b</code> y la <b>función escalón</b> decide: responde 1 si la suma es ≥ 0, y 0 en caso contrario.
        </p>
        <p>Aprender AND consiste en encontrar w1, w2 y b que acierten las cuatro filas.</p>
      </div>
    </section>
  )
}

/* ================= 2. A mano ================= */
function Probador() {
  const [p, setP] = React.useState({ w1: 0.5, w2: 0.5, b: 0 })
  const [resp, setResp] = React.useState<(number | null)[]>([null, null, null, null])
  const real = FILAS.map(([a, b]) => (num(p.w1 * a + p.w2 * b + p.b) >= 0 ? 1 : 0))
  const completas = resp.every((r) => r !== null)
  const bienCalculado = completas && resp.every((r, i) => r === real[i])
  const resuelveAnd = real.every((r, i) => r === FILAS[i][2])

  return (
    <div className="pl-card">
      <h2>A · Busca los pesos</h2>
      <p>Elige w1, w2 y b. Para cada fila calcula la suma en tu cuaderno y marca qué respondería el perceptrón.</p>
      <div className="pl-deslizadores">
        {(["w1", "w2", "b"] as const).map((k) => (
          <label key={k}>
            <span>
              {k} = <b>{p[k].toFixed(1)}</b>
            </span>
            <input
              type="range"
              min={-2}
              max={2}
              step={0.1}
              value={p[k]}
              onChange={(e) => {
                setP({ ...p, [k]: +e.target.value })
                setResp([null, null, null, null])
              }}
            />
          </label>
        ))}
      </div>
      <table className="pl-tabla">
        <thead>
          <tr>
            <th>(x1, x2)</th>
            <th>tu predicción</th>
            <th>¿bien calculada?</th>
          </tr>
        </thead>
        <tbody>
          {FILAS.map(([a, b], i) => (
            <tr key={i}>
              <td>
                ({a}, {b})
              </td>
              <td>
                {[0, 1].map((v) => (
                  <button key={v} type="button" className="pl-opcion" aria-pressed={resp[i] === v} onClick={() => setResp(resp.map((r, k) => (k === i ? v : r)))}>
                    {v}
                  </button>
                ))}
              </td>
              <td>{resp[i] === null ? "—" : resp[i] === real[i] ? "✓ sí" : "✗ revisa la suma"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div aria-live="polite">
        {bienCalculado ? (
          resuelveAnd ? (
            <p className="pl-aviso is-ok">¡Lo lograste! Estos pesos resuelven AND.</p>
          ) : (
            <p className="pl-aviso is-warn">Tus cuentas están bien, pero estos pesos aún no resuelven AND. ¿En qué fila difieren de la tabla? Ajusta y repite.</p>
          )
        ) : null}
      </div>
    </div>
  )
}

type Caso = { x: [number, number]; y: number; w: [number, number]; b: number }
const LR = 0.1
const CASOS: Caso[] = [
  { x: [0, 0], y: 0, w: [0, 0], b: 0 },
  { x: [1, 1], y: 1, w: [0, 0], b: -0.1 },
  { x: [1, 0], y: 0, w: [0.2, 0.1], b: -0.2 },
]

function pasosDe({ x, y, w, b }: Caso) {
  const suma = num(w[0] * x[0] + w[1] * x[1] + b)
  const pred = suma >= 0 ? 1 : 0
  const error = y - pred
  const peso = (i: 0 | 1) => ({
    pregunta: `Nuevo w${i + 1} = w${i + 1} + lr · error · x${i + 1}`,
    valor: num(w[i] + LR * error * x[i]),
    pistas: [`Parte del w${i + 1} actual y súmale lr × error × x${i + 1}. Cuida el signo del error.`, `Si x${i + 1} vale 0, ¿cuánto puede cambiar ese peso?`],
  })
  return [
    {
      pregunta: "Suma ponderada: w1·x1 + w2·x2 + b",
      valor: suma,
      pistas: ["Multiplica cada entrada por su peso antes de sumar.", "No olvides sumar el sesgo, con su signo."],
    },
    {
      pregunta: "Predicción: aplica el escalón a la suma (0 o 1)",
      valor: pred,
      pistas: ["El escalón compara la suma con 0.", "Fíjate en el caso igual a cero: la condición es ≥ 0."],
    },
    {
      pregunta: "Error = y_esperado − y_predicho",
      valor: error,
      pistas: ["Resta en ese orden: esperado menos predicho.", "El error puede ser −1, 0 o 1."],
    },
    peso(0),
    peso(1),
    {
      pregunta: "Nuevo b = b + lr · error",
      valor: num(b + LR * error),
      pistas: ["El sesgo se actualiza como un peso cuya entrada siempre vale 1.", "Suma lr × error al b actual."],
    },
  ]
}

function Guiado() {
  const [caso, setCaso] = React.useState(0)
  const [paso, setPaso] = React.useState(0)
  const [texto, setTexto] = React.useState("")
  const [mal, setMal] = React.useState(false)
  const [pistas, setPistas] = React.useState(0)
  const c = CASOS[caso]
  const pasos = pasosDe(c)
  const fin = paso === pasos.length

  const limpiar = () => {
    setTexto("")
    setMal(false)
    setPistas(0)
  }
  const comprobar = (e: React.FormEvent) => {
    e.preventDefault()
    const limpio = texto.trim().replace(",", ".").replace("−", "-")
    if (limpio !== "" && Math.abs(Number(limpio) - pasos[paso].valor) < 1e-6) {
      setPaso(paso + 1)
      limpiar()
    } else setMal(true)
  }
  const elegir = (k: number) => {
    setCaso(k)
    setPaso(0)
    limpiar()
  }

  return (
    <div className="pl-card">
      <h2>B · Un paso de aprendizaje</h2>
      <div className="pl-tabs">
        {CASOS.map((_, k) => (
          <button key={k} type="button" aria-selected={k === caso} onClick={() => elegir(k)}>
            Ejercicio {k + 1}
          </button>
        ))}
      </div>
      <p className="pl-datos">
        x = ({c.x.join(", ")}) · y esperada = {c.y} · w1 = {c.w[0]} · w2 = {c.w[1]} · b = {c.b} · lr = {LR}
      </p>
      <ol className="pl-lista">
        {pasos.slice(0, paso).map((p) => (
          <li key={p.pregunta}>
            ✓ {p.pregunta}: <b>{p.valor}</b>
          </li>
        ))}
      </ol>
      {fin ? (
        <>
          <p className="pl-aviso is-ok">¡Paso completo! Así aprende el perceptrón, un dato a la vez.</p>
          {caso < CASOS.length - 1 ? (
            <button type="button" onClick={() => elegir(caso + 1)}>
              Siguiente ejercicio →
            </button>
          ) : null}
        </>
      ) : (
        <form onSubmit={comprobar}>
          <label>
            Paso {paso + 1} de {pasos.length}: {pasos[paso].pregunta}
            <input
              inputMode="text"
              value={texto}
              placeholder="Tu resultado"
              onChange={(e) => {
                setTexto(e.target.value)
                setMal(false)
              }}
            />
          </label>
          <div className="pl-controles">
            <button type="submit" className="pl-primario">
              Comprobar
            </button>
            <button type="button" onClick={() => setPistas(Math.min(2, pistas + 1))} disabled={pistas === 2}>
              Pedir pista ({pistas}/2)
            </button>
          </div>
          <div aria-live="polite">
            {mal ? <p className="pl-aviso is-warn">Todavía no. Revisa la cuenta y vuelve a intentarlo.</p> : null}
            {pasos[paso].pistas.slice(0, pistas).map((p) => (
              <p key={p} className="pl-aviso">
                {p}
              </p>
            ))}
          </div>
        </form>
      )}
    </div>
  )
}

/* ================= 3. Código ================= */
const PLANTILLA = `# Datos de la compuerta AND: (x1, x2) -> y
datos = [
    ([0, 0], 0),
    ([0, 1], 0),
    ([1, 0], 0),
    ([1, 1], 1),
]

w = [0.0, 0.0]
b = 0.0
lr = 0.1  # tasa de aprendizaje
epoch = 10


def funcion_activacion(x):
    # TODO 1: devuelve 1 si x es mayor o igual que 0, y 0 en caso contrario
    pass


def predecir(x):
    # TODO 2: calcula la suma ponderada con w, x y b
    suma = None
    return funcion_activacion(suma)


for i in range(epoch):
    errores = 0
    for x, y_real in datos:
        y_pred = predecir(x)
        # TODO 3: calcula el error
        error = None
        if error != 0:
            errores += 1
            # TODO 4: actualiza w[0], w[1] y b
            pass
    print(f"Época {i + 1}: errores={errores}, w={w}, b={b:.2f}")
    if errores == 0:
        break

print()
print("Pruebas finales:")
for x, y_real in datos:
    print(f"Entrada {x} -> Predicción: {predecir(x)} (Esperado: {y_real})")
`

const AYUDAS = [
  "TODO 1: una sola línea con return. En Python puedes escribir: valor_si_sí if condición else valor_si_no.",
  "TODO 2: es la misma suma que hiciste a mano. En el código, x1 es x[0] y x2 es x[1].",
  "TODO 3: la misma resta del ejercicio B. Usa y_real e y_pred.",
  "TODO 4: tres líneas con +=. Cada peso usa su propia entrada; el sesgo no usa ninguna.",
]

function Programa() {
  const [codigo, setCodigo] = useBorrador("and", PLANTILLA)
  const [res, setRes] = React.useState<Resultado | null>(null)
  const [ocupado, setOcupado] = React.useState(false)
  const [ayudas, setAyudas] = React.useState(0)

  const ejecutar = async () => {
    setOcupado(true)
    setRes(null)
    try {
      setRes(await ejecutarPrograma(codigo))
    } catch (e) {
      setRes({ salida: "", error: (e as Error).message, pruebas: [] })
    }
    setOcupado(false)
  }
  const logrado = res !== null && res.pruebas.length > 0 && res.pruebas.every(([, ok]) => ok)

  return (
    <section>
      <h2 className="pl-seccion">3. Ahora prográmalo</h2>
      <p className="pl-sub">Completa los cuatro TODO y ejecuta. La primera vez, Python tarda unos segundos en descargarse.</p>
      <div className="pl-par pl-programa">
        <div className="pl-card">
          <div className="pl-titulo">
            <h2>Tu código</h2>
            <button type="button" className="pl-bombillo" title="Pista" aria-label="Pista" disabled={ayudas === AYUDAS.length} onClick={() => setAyudas(ayudas + 1)}>
              <Bombillo />
            </button>
          </div>
          {AYUDAS.slice(0, ayudas).map((a) => (
            <p key={a} className="pl-aviso is-warn">
              {a}
            </p>
          ))}
          <Codigo etiqueta="Plantilla del perceptrón AND" valor={codigo} onChange={setCodigo} onEjecutar={ejecutar} />
          <div className="pl-controles">
            <button type="button" className="pl-primario" onClick={ejecutar} disabled={ocupado}>
              {ocupado ? "Ejecutando…" : "▶ Ejecutar"}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!window.confirm("¿Borrar tu código y volver a la plantilla?")) return
                setCodigo(PLANTILLA)
                setRes(null)
              }}
            >
              Restaurar plantilla
            </button>
          </div>
        </div>
        <div className="pl-card pl-resultado" aria-live="polite">
          <h2>Consola</h2>
          <pre className="pl-consola">{ocupado ? "Ejecutando…" : res ? res.salida || "(sin salida)" : "Aquí verás lo que imprima tu programa."}</pre>
          {res?.error ? (
            <pre className="pl-aviso is-no pl-error" role="alert">
              {res.error}
            </pre>
          ) : null}
          {res && res.pruebas.length > 0 ? (
            <ul className="pl-lista">
              {res.pruebas.map(([nombre, ok]) => (
                <li key={nombre}>
                  {ok ? "✓" : "✗"} {nombre}
                </li>
              ))}
            </ul>
          ) : null}
          {logrado ? <p className="pl-aviso is-ok">¡Tu primer perceptrón funciona!</p> : null}
        </div>
      </div>
    </section>
  )
}

export default function PrimerPerceptron() {
  return (
    <div className="pl pl-activaciones">
      <h1>Tu primer perceptrón</h1>
      <p className="pl-sub">Construye la compuerta AND: primero obsérvala, luego haz las cuentas y al final prográmala.</p>
      <Compuerta />
      <section>
        <h2 className="pl-seccion">2. Haz las cuentas</h2>
        <p className="pl-sub">Antes de programar, comprueba que entiendes cada operación.</p>
        <div className="pl-par pl-arriba">
          <Probador />
          <Guiado />
        </div>
      </section>
      <Programa />
    </div>
  )
}
