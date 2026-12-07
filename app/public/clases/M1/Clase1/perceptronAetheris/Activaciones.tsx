import * as React from "react"
import katex from "katex"
import "katex/dist/katex.min.css"
import Codigo, { useBorrador } from "./Codigo"
import Plano, { ZS } from "./Plano"
import PlanoZoom, { VISTA_INICIAL } from "./PlanoZoom"
import Simulacion from "./Simulacion"
import Siren from "./Siren"
import Entrenamiento from "./Entrenamiento"
import Deteccion from "./Deteccion"
import { evaluarActivacion } from "./python"

const AZUL = "#3987e5"
const NARANJA = "#d95926"

const ESCALON = `def escalon_unitario(z):
    return np.where(z >= 0.0, 1.0, 0.0)
`
const RELU = `def relu(z):
    # escribe aquí tu código y borra "pass"
    pass
`
const SIGMOIDE = `def sigmoide(z):
    # escribe aquí tu código y borra "pass"
    pass
`
const LIBRE = `def mi_activacion(z):
    return np.tanh(z) + 0.2 * np.sin(3 * z)
`

type Estado = { ys?: (number | null)[]; error?: string; ocupado?: boolean }

/** Ejecuta la función escrita sobre los valores pedidos. */
function useEjecutar() {
  const [estado, setEstado] = React.useState<Estado>({})
  const turno = React.useRef(0)
  const ejecutar = async (codigo: string, zs: number[] = ZS) => {
    const mio = ++turno.current
    setEstado({ ocupado: true })
    try {
      const ys = await evaluarActivacion(codigo, zs)
      if (mio === turno.current) setEstado({ ys })
    } catch (e) {
      if (mio === turno.current) setEstado({ error: (e as Error).message })
    }
  }
  const olvidar = () => {
    turno.current++
    setEstado({})
  }
  return { ...estado, ejecutar, olvidar }
}

const Error_ = ({ texto }: { texto?: string }) =>
  texto ? (
    <pre className="pl-aviso is-no pl-error" role="alert">
      {texto}
    </pre>
  ) : null

function Escalon() {
  const [codigo, setCodigo] = useBorrador("escalon", ESCALON)
  const py = useEjecutar()
  const curvas = [{ nombre: "Escalón unitario", color: AZUL, ys: ZS.map((z) => (z >= 0 ? 1 : 0)) }]
  if (py.ys) curvas.push({ nombre: "Tu código", color: NARANJA, ys: py.ys.slice(), punteada: true } as (typeof curvas)[number])

  return (
    <section>
      <h2 className="pl-seccion">1. Escalón unitario</h2>
      <p className="pl-sub">Se activa (1) cuando z ≥ 0 y se apaga (0) en caso contrario.</p>
      <div className="pl-par">
        <div className="pl-card">
          <Plano curvas={curvas} />
        </div>
        <div className="pl-card">
          <h2>Código en Python</h2>
          <Codigo etiqueta="Código del escalón unitario" valor={codigo} onChange={(v) => (setCodigo(v), py.olvidar())} onEjecutar={() => py.ejecutar(codigo)} />
          <button type="button" className="pl-primario" disabled={py.ocupado} onClick={() => py.ejecutar(codigo)}>
            {py.ocupado ? "Ejecutando…" : "Ejecutar y graficar"}
          </button>
          <Error_ texto={py.error} />
        </div>
      </div>
    </section>
  )
}

type EjercicioProps = {
  clave: string
  numero: number
  nombre: string
  descripcion: string
  plantilla: string
  funcion: (z: number) => number
  /** valores lejanos que se comprueban además de los de la gráfica */
  extremo: number
  /** fórmula en LaTeX: si existe, aparece el botón de pista */
  pista?: string
}

/* Gráfica objetivo a la izquierda; a la derecha el estudiante escribe la función y la valida. */
function Ejercicio({ clave, numero, nombre, descripcion, plantilla, funcion, extremo, pista }: EjercicioProps) {
  const [codigo, setCodigo] = useBorrador(clave, plantilla)
  const [verPista, setVerPista] = React.useState(false)
  const py = useEjecutar()
  const pruebas = React.useMemo(() => [...ZS, -extremo, -0.001, 0.001, extremo], [extremo])
  const falla = py.ys ? pruebas.findIndex((z, i) => py.ys![i] === null || Math.abs(py.ys![i]! - funcion(z)) > 1e-6) : -1
  const validar = () => py.ejecutar(codigo, pruebas)
  const corto = (v: number) => +v.toFixed(6)

  return (
    <section>
      <h2 className="pl-seccion">
        {numero}. {nombre}: ahora te toca
      </h2>
      <p className="pl-sub">{descripcion}</p>
      <div className="pl-par">
        <div className="pl-card">
          <Plano
            curvas={[
              { nombre, color: AZUL, ys: ZS.map(funcion) },
              ...(py.ys ? [{ nombre: "Tu código", color: NARANJA, ys: py.ys.slice(0, ZS.length), punteada: true }] : []),
            ]}
          />
        </div>
        <div className="pl-card">
          <div className="pl-titulo">
            <h2>Escribe la función {nombre}</h2>
            {pista ? (
              <button type="button" className="pl-bombillo" aria-expanded={verPista} aria-label="Pista" title="Pista" onClick={() => setVerPista((v) => !v)}>
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 18h6M10 22h4M15.1 14c.2-1 .6-1.7 1.4-2.5A6 6 0 1 0 6 8c0 1.5.6 2.7 1.5 3.5.8.8 1.3 1.5 1.4 2.5Z" />
                </svg>
              </button>
            ) : null}
          </div>
          {pista && verPista ? (
            <div className="pl-pista">
              <small>Pista</small>
              <div dangerouslySetInnerHTML={{ __html: katex.renderToString(pista, { displayMode: true }) }} />
            </div>
          ) : null}
          <Codigo etiqueta={"Tu código de " + nombre} valor={codigo} onChange={(v) => (setCodigo(v), py.olvidar())} onEjecutar={validar} />
          <button type="button" className="pl-primario" disabled={py.ocupado} onClick={validar}>
            {py.ocupado ? "Validando…" : "Validar"}
          </button>
          <div aria-live="polite">
            {py.ys ? (
              falla < 0 ? (
                <p className="pl-aviso is-ok">¡Correcto! Tu función es una {nombre}.</p>
              ) : (
                <p className="pl-aviso is-warn">
                  Aún no: con z = {pruebas[falla]} se esperaba {corto(funcion(pruebas[falla]))} y tu función dio{" "}
                  {py.ys[falla] === null ? "un valor no válido" : corto(py.ys[falla]!)}.
                </p>
              )
            ) : null}
          </div>
          <Error_ texto={py.error} />
        </div>
      </div>
    </section>
  )
}

function Libre() {
  const [codigo, setCodigo] = useBorrador("libre", LIBRE)
  const [ejecutado, setEjecutado] = React.useState<{ codigo: string } | null>(null)
  const [vista, setVista] = React.useState(VISTA_INICIAL)
  const [curva, setCurva] = React.useState<{ xs: number[]; ys: (number | null)[] }>({ xs: [], ys: [] })
  const [error, setError] = React.useState("")
  const [ocupado, setOcupado] = React.useState(false)
  const { x0, x1 } = vista

  // al graficar, y también al mover o acercar, se recalcula el tramo visible
  React.useEffect(() => {
    if (!ejecutado) return
    let vigente = true
    const espera = setTimeout(async () => {
      const xs = Array.from({ length: 401 }, (_, i) => x0 + ((x1 - x0) * i) / 400)
      try {
        const ys = await evaluarActivacion(ejecutado.codigo, xs)
        if (!vigente) return
        setCurva({ xs, ys })
        setError("")
      } catch (e) {
        if (!vigente) return
        setError((e as Error).message)
        setEjecutado(null)
      }
      setOcupado(false)
    }, 120)
    return () => {
      vigente = false
      clearTimeout(espera)
    }
  }, [ejecutado, x0, x1])

  const graficar = () => {
    setOcupado(true)
    setEjecutado({ codigo })
  }

  return (
    <section>
      <h2 className="pl-seccion">4. Laboratorio libre</h2>
      <p className="pl-sub">Escribe cualquier función de activación y explora su gráfica. Puedes usar NumPy como np.</p>
      <div className="pl-card pl-libre">
        <PlanoZoom xs={curva.xs} ys={curva.ys} vista={vista} onVista={setVista} />
        <Codigo etiqueta="Tu función de activación" valor={codigo} onChange={setCodigo} onEjecutar={graficar} />
        <button type="button" className="pl-primario" disabled={ocupado} onClick={graficar}>
          {ocupado ? "Ejecutando…" : "Graficar"}
        </button>
        <Error_ texto={error} />
      </div>
    </section>
  )
}

export default function Activaciones() {
  return (
    <div className="pl pl-activaciones">
      <h1>Funciones de activación</h1>
      <p className="pl-sub">Deciden cuánto de la señal de una neurona pasa a la siguiente. La primera ejecución de Python tarda unos segundos en descargarse.</p>
      <Escalon />
      <Ejercicio
        clave="relu"
        numero={2}
        nombre="ReLU"
        descripcion="Deja pasar los valores positivos y convierte los negativos en 0: f(z) = máx(0, z)."
        plantilla={RELU}
        funcion={(z) => Math.max(0, z)}
        extremo={1000}
      />
      <Ejercicio
        clave="sigmoide"
        numero={3}
        nombre="Sigmoide"
        descripcion="Comprime cualquier número al intervalo entre 0 y 1, con una curva suave en forma de S."
        plantilla={SIGMOIDE}
        funcion={(z) => 1 / (1 + Math.exp(-z))}
        extremo={100}
        pista={String.raw`\sigma(z) = \frac{1}{1 + e^{-z}}`}
      />
      <Libre />
      <Simulacion />
      <Entrenamiento />
      <Siren />
      <Deteccion />
    </div>
  )
}
