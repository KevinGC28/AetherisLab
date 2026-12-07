import * as React from "react"
import Codigo, { useBorrador } from "../../Clase1/perceptronAetheris/Codigo"
import { revisarPython, type Revision } from "../../Clase1/perceptronAetheris/python"
import { PREFIJO, REVISOR, SEGMENTOS, SUFIJO, TIPS } from "./revision"
import { VisualDistancia, VisualVecinos, VisualVoto } from "./Visuales"

const PARTES = [
  { titulo: "Distancia Euclidiana", idea: "El vuelo del dron: cuánto separa a dos puntos en línea recta.", visual: <VisualDistancia metrica="euclidiana" />, python: "zip(a, b) recorre las dos listas a la vez · sum(...) suma · ** 2 eleva · sqrt() saca la raíz." },
  { titulo: "Distancia Manhattan", idea: "El recorrido por cuadras: solo avanzas en horizontal o vertical.", visual: <VisualDistancia metrica="manhattan" />, python: "zip(a, b) · sum(...) · abs() quita el signo." },
  { titulo: "Los K vecinos más cercanos", idea: "Medir contra todos, ordenar y quedarse con los primeros.", visual: <VisualVecinos />, python: "for fila in datos · fila[4] es la alerta · a_vector(*fila[:4]) convierte el resto · lista.append(...) · sorted(lista) · lista[:k]." },
  { titulo: "La votación", idea: "Los vecinos deciden por mayoría.", visual: <VisualVoto />, python: "Un diccionario sirve de contador: conteo.get(alerta, 0) + 1 · max(conteo.values()) da el mayor." },
]

/** Una consulta a la vez: tips que se vuelven más concretos si el problema se repite. */
function useRevision() {
  const [res, setRes] = React.useState<Revision | null>(null)
  const [ocupado, setOcupado] = React.useState(false)
  const [tips, setTips] = React.useState<string[]>([])
  const intentos = React.useRef<Record<string, number>>({})
  const turno = React.useRef(0)

  const olvidar = () => {
    turno.current++
    setRes(null)
    setTips([])
    setOcupado(false)
  }

  /** `indice` limita la revisión a una función; sin él se revisa todo. */
  const ejecutar = async (programa: string, indice?: number, desfase = 0) => {
    olvidar()
    const mio = turno.current
    setOcupado(true)
    try {
      const r = await revisarPython(REVISOR, programa)
      if (mio !== turno.current) return
      // los números de línea se cuentan desde el recuadro del estudiante
      if (r.error && desfase) r.error = r.error.replace(/(Línea |line )(\d+)/g, (_, t, n) => t + Math.max(1, n - desfase))
      if (indice !== undefined) r.pruebas = r.pruebas.slice(indice, indice + 1)
      setRes(r)
      const clave = r.error ? "sintaxis" : r.pruebas.find(([, t]) => t)?.[1]
      if (clave) {
        const n = (intentos.current[clave] = (intentos.current[clave] ?? 0) + 1)
        setTips(
          clave.startsWith("excepcion:")
            ? ["Tu función lanzó un error al probarla: " + clave.slice(10), ...(n > 1 ? ["Revisa qué recibe la función y qué debe devolver."] : [])]
            : TIPS[clave].slice(0, n),
        )
      }
    } catch (e) {
      if (mio === turno.current) setRes({ salida: "", error: (e as Error).message, pruebas: [] })
    }
    if (mio === turno.current) setOcupado(false)
  }
  const bien = res !== null && !res.error && res.pruebas.length > 0 && res.pruebas.every(([, t]) => !t)
  return { res, ocupado, tips, bien, ejecutar, olvidar }
}

function Respuesta({ r }: { r: ReturnType<typeof useRevision> }) {
  return (
    <>
      {r.res?.error ? <pre className="pl-aviso is-no pl-error">{r.res.error}</pre> : null}
      {r.tips.length > 0 ? (
        <div className="pl-pista">
          <small>Tip</small>
          {r.tips.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
      ) : null}
    </>
  )
}

function Parte({ indice, codigo, setCodigo, onEstado }: { indice: number; codigo: string; setCodigo: (v: string) => void; onEstado: (ok: boolean) => void }) {
  const parte = PARTES[indice]
  const r = useRevision()
  React.useEffect(() => onEstado(r.bien), [r.bien]) // eslint-disable-line react-hooks/exhaustive-deps
  const probar = () => r.ejecutar(PREFIJO + codigo, indice, PREFIJO.split("\n").length - 1)

  return (
    <div className="kn-parte">
      <h3>
        Función {indice + 1} de 4 · {parte.titulo} {r.bien ? <span>✓ lista</span> : null}
      </h3>
      <p className="pl-sub">{parte.idea}</p>
      <div className="pl-par pl-arriba">
        <div className="pl-card">
          <h2>Entiéndelo</h2>
          {parte.visual}
        </div>
        <div className="pl-card">
          <h2>Escríbelo</h2>
          <p className="pl-datos">{parte.python}</p>
          <Codigo
            etiqueta={"Código de " + parte.titulo}
            valor={codigo}
            onChange={(v) => {
              setCodigo(v)
              r.olvidar()
            }}
            onEjecutar={probar}
          />
          <div className="pl-controles">
            <button type="button" className="pl-primario" onClick={probar} disabled={r.ocupado}>
              {r.ocupado ? "Probando…" : "▶ Probar esta función"}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!window.confirm("¿Volver a la plantilla de esta función?")) return
                setCodigo(SEGMENTOS[indice])
                r.olvidar()
              }}
            >
              Restaurar
            </button>
          </div>
          <div aria-live="polite">{r.bien ? <p className="pl-aviso is-ok">¡Funciona! Sigue con la próxima.</p> : null}</div>
          <Respuesta r={r} />
        </div>
      </div>
    </div>
  )
}

export default function Programa() {
  const partes = [
    useBorrador("knn-1", SEGMENTOS[0]),
    useBorrador("knn-2", SEGMENTOS[1]),
    useBorrador("knn-3", SEGMENTOS[2]),
    useBorrador("knn-4", SEGMENTOS[3]),
  ]
  const [listas, setListas] = React.useState([false, false, false, false])
  const total = useRevision()
  const programa = PREFIJO + partes.map(([c]) => c.trimEnd()).join("\n\n\n") + "\n\n\n" + SUFIJO

  // si cambia cualquier función, el resultado del programa completo ya no vale
  React.useEffect(total.olvidar, [programa]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section id="knn-programa">
      <h2 className="pl-seccion">3. Programa tu clasificador, pieza por pieza</h2>
      <p className="pl-sub">
        Cuatro funciones. En cada una: primero recorre la visualización con las flechas y luego escríbela al lado. La primera prueba descarga Python y puede
        tardar cerca de un minuto.
      </p>
      {partes.map(([codigo, setCodigo], i) => (
        <Parte
          key={i}
          indice={i}
          codigo={codigo}
          setCodigo={setCodigo}
          onEstado={(ok) => setListas((l) => (l[i] === ok ? l : l.map((v, k) => (k === i ? ok : v))))}
        />
      ))}

      <div className="kn-parte">
        <h3>Tu programa completo</h3>
        <p className="pl-sub">
          Se arma solo con tus cuatro funciones. Probadas en esta visita: {listas.filter(Boolean).length} de 4.
        </p>
        <div className="pl-card">
          <pre className="pl-consola kn-programa">{programa}</pre>
          <button type="button" className="pl-primario" onClick={() => total.ejecutar(programa)} disabled={total.ocupado}>
            {total.ocupado ? "Ejecutando…" : "▶ Ejecutar programa completo"}
          </button>
        </div>
        <div className="pl-card pl-ajustes" aria-live="polite">
          <h2>Consola</h2>
          <pre className="pl-consola">{total.ocupado ? "Ejecutando…" : total.res ? total.res.salida || "(sin salida)" : "Aquí verás lo que imprima tu programa."}</pre>
          {total.res && total.res.pruebas.length > 0 ? (
            <ul className="pl-lista">
              {total.res.pruebas.map(([nombre, t]) => (
                <li key={nombre}>
                  {t ? "✗" : "✓"} {nombre}
                </li>
              ))}
            </ul>
          ) : null}
          <Respuesta r={total} />
          {total.bien ? (
            <div className="kn-fiesta">
              <p>🎉 ¡Tu KNN clasifica Medellín con las dos métricas!</p>
              <p>
                <b>Para reflexionar:</b> si fueras a despachar una ambulancia en La Candelaria o un dron de monitoreo sobre el Valle de Aburrá, ¿qué métrica
                usarías en cada caso? ¿Qué riesgo tiene decidir una alerta con K = 1, y qué se pierde con un K muy grande?
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
