/* Ejecuta la clase del estudiante con Pyodide dentro de un Web Worker.
   Si el código se queda en un bucle, se mata el worker sin congelar la página. */
import { N_PIXELES, type Modelo, type Muestra } from "./perceptron"

const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.28.3/full/"

const PUENTE = `
import json
import numpy as np

_clase = None
_modelo = None

def definir(codigo):
    global _clase, _modelo
    espacio = {"__name__": "estudiante"}
    exec(compile(codigo, "<perceptron>", "exec"), espacio)
    if "PerceptronVectorizado" not in espacio:
        raise NameError("El código debe definir la clase PerceptronVectorizado")
    _clase, _modelo = espacio["PerceptronVectorizado"], None

def entrenar(datos):
    global _modelo
    d = json.loads(datos)
    X, y = np.array(d["X"], float), np.array(d["y"], float)
    m = _clase(n_features=X.shape[1], lr=d["lr"], epochs=d["epochs"])
    m.fit(X, y)
    w = np.asarray(m.weights, float)
    b = float(m.bias)
    if w.shape != (X.shape[1],):
        raise ValueError(f"weights debe tener forma ({X.shape[1]},) y tiene {w.shape}")
    if not (np.isfinite(w).all() and np.isfinite(b)):
        raise ValueError("weights o bias contienen NaN o infinito")

    def historia(nombre, defecto):
        h = [float(v) for v in getattr(m, nombre, [])][-2000:]
        return h if h and np.isfinite(h).all() else [float(defecto)]

    error = np.mean((y - np.asarray(m.predict(X), float)) ** 2)
    _modelo = m
    return json.dumps({
        "weights": w.tolist(), "bias": b,
        "lossHistory": historia("loss_history", error),
        "biasHistory": historia("bias_history", b),
        "normHistory": historia("norm_history", np.linalg.norm(w)),
    })

def activacion(datos):
    d = json.loads(datos)
    espacio = {"np": np, "__name__": "estudiante"}
    exec(compile(d["codigo"], "<perceptron>", "exec"), espacio)
    propias = [v for v in espacio.values() if getattr(getattr(v, "__code__", None), "co_filename", "") == "<perceptron>"]
    if not propias:
        raise NameError("Define una función, por ejemplo: def relu(z):")
    f, z = propias[-1], np.array(d["zs"], float)
    with np.errstate(all="ignore"):
        try:
            y = f(z.copy())
        except (TypeError, ValueError):
            y = np.vectorize(f, otypes=[float])(z)  # funciones escritas para un solo número
        if y is None:
            raise ValueError("La función no devuelve nada: ¿falta el return?")
        y = np.broadcast_to(np.asarray(y, float), z.shape)
    return json.dumps([float(v) if np.isfinite(v) else None for v in y])

def programa(codigo):
    import io, contextlib, traceback
    consola, espacio, error, pruebas = io.StringIO(), {"__name__": "__main__"}, None, []
    try:
        with contextlib.redirect_stdout(consola):
            exec(compile(codigo, "<and>", "exec"), espacio)
    except Exception as e:
        lineas = [f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == "<and>"]
        if isinstance(e, SyntaxError):
            lineas = [e.lineno]
        donde = f"Línea {lineas[-1]}: " if lineas else ""
        error = f"{donde}{type(e).__name__}: {e}. ¿Queda algún TODO sin completar?"

    def prueba(nombre, f):
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                ok = bool(f())
        except Exception:
            ok = False
        pruebas.append([nombre, ok])

    AND = [([0, 0], 0), ([0, 1], 0), ([1, 0], 0), ([1, 1], 1)]

    def activacion():
        f = espacio["funcion_activacion"]
        return [f(-1), f(-0.01), f(0), f(2)] == [0, 0, 1, 1]

    def suma():
        # con pesos conocidos debe comportarse como AND y como OR
        antes = espacio["w"], espacio["b"]
        try:
            for b, esperado in ((-1.5, [0, 0, 0, 1]), (-0.5, [0, 1, 1, 1])):
                espacio["w"], espacio["b"] = [1.0, 1.0], b
                if [espacio["predecir"](x) for x, _ in AND] != esperado:
                    return False
            return True
        finally:
            espacio["w"], espacio["b"] = antes

    def regla():
        lr, w, b = espacio["lr"], [0.0, 0.0], 0.0
        for _ in range(espacio["epoch"]):
            fallos = 0
            for x, y in AND:
                e = y - (1 if w[0] * x[0] + w[1] * x[1] + b >= 0 else 0)
                if e:
                    fallos += 1
                    w = [w[0] + lr * e * x[0], w[1] + lr * e * x[1]]
                    b += lr * e
            if not fallos:
                break
        return np.allclose(espacio["w"], w) and np.isclose(espacio["b"], b)

    if error is None:
        prueba("La función de activación es un escalón", activacion)
        prueba("predecir usa la suma ponderada con w y b", suma)
        prueba("Los pesos siguen la regla de aprendizaje", regla)
        prueba("El perceptrón acierta las 4 filas de AND", lambda: all(espacio["predecir"](x) == y for x, y in AND))
    return json.dumps({"salida": consola.getvalue()[-5000:], "error": error, "pruebas": pruebas})

def revision(datos):
    d = json.loads(datos)
    espacio = {}
    exec(d["revisor"], espacio)
    return json.dumps(espacio["revisar"](d["codigo"]))

def predecir(datos):
    if _modelo is None:
        raise RuntimeError("Vuelve a entrenar el modelo")
    X = np.array(json.loads(datos), float)
    p = np.asarray(_modelo.predict(X), float).reshape(-1)
    if p.shape != (X.shape[0],):
        raise ValueError("predict debe devolver un valor por muestra")
    return json.dumps([1 if v >= 0.5 else 0 for v in p])
`

const WORKER = `
let py
async function iniciar() {
  importScripts(${JSON.stringify(PYODIDE + "pyodide.js")})
  py = await loadPyodide({ indexURL: ${JSON.stringify(PYODIDE)} })
  await py.loadPackage("numpy")
  py.runPython(${JSON.stringify(PUENTE)})
}
onmessage = async ({ data: { fn, arg } }) => {
  try {
    if (fn === "iniciar") { await iniciar(); postMessage({}) }
    else {
      const f = py.globals.get(fn)
      try { postMessage({ valor: f(arg) }) } finally { f.destroy() }
    }
  } catch (e) {
    postMessage({ error: String(e.message || e) })
  }
}
`

let worker: Worker | null = null
let codigoCargado: string | null = null
let cola: Promise<unknown> = Promise.resolve()

function matar() {
  worker?.terminate()
  worker = null
  codigoCargado = null
}

function pedir(fn: string, arg: string | undefined, ms: number) {
  return new Promise<string>((ok, mal) => {
    const w = worker!
    const fallar = (mensaje: string) => {
      clearTimeout(reloj)
      matar()
      mal(new Error(mensaje))
    }
    const reloj = setTimeout(
      () => fallar(fn === "iniciar" ? "No se pudo descargar Python. Revisa tu conexión." : "El código tardó demasiado (¿un bucle infinito?)."),
      ms,
    )
    w.onerror = () => fallar("No se pudo cargar Python. Revisa tu conexión.")
    w.onmessage = ({ data }) => {
      clearTimeout(reloj)
      if (data.error === undefined) return ok(data.valor)
      if (fn === "iniciar") matar()
      // del traceback solo interesa la parte del código del estudiante
      const texto: string = data.error
      const i = texto.indexOf('File "<perceptron>"')
      mal(new Error(i >= 0 ? texto.slice(i).trim() : texto.trim().split("\n").slice(-3).join("\n")))
    }
    w.postMessage({ fn, arg })
  })
}

async function arrancar() {
  if (!worker) {
    worker = new Worker(URL.createObjectURL(new Blob([WORKER], { type: "text/javascript" })))
    await pedir("iniciar", undefined, 180_000) // la primera descarga puede ser lenta
  }
}

async function conCodigo(codigo: string) {
  await arrancar()
  if (codigoCargado !== codigo) {
    codigoCargado = null
    await pedir("definir", codigo, 10_000)
    codigoCargado = codigo
  }
}

// las peticiones van de una en una
function enCola<T>(tarea: () => Promise<T>): Promise<T> {
  const r = cola.then(tarea, tarea)
  cola = r.catch(() => {})
  return r
}

async function ajustar(codigo: string, datos: Muestra[], lr: number, epochs: number): Promise<Modelo> {
  await conCodigo(codigo)
  const salida = await pedir("entrenar", JSON.stringify({ X: datos.map((d) => d.x), y: datos.map((d) => d.y), lr, epochs }), 15_000)
  return { ...JSON.parse(salida), propio: true }
}

export const entrenarPython = (codigo: string, datos: Muestra[], lr: number, epochs: number) => enCola(() => ajustar(codigo, datos, lr, epochs))

/** Al guardar: la clase debe compilar, entrenar y predecir con un ejemplo mínimo. */
export const probarCodigo = (codigo: string) =>
  enCola(async () => {
    const a = new Array(N_PIXELES).fill(0)
    const b = new Array(N_PIXELES).fill(1)
    await ajustar(codigo, [{ x: a, y: 0 }, { x: b, y: 1 }], 0.1, 10)
    await pedir("predecir", JSON.stringify([a, b]), 5_000)
  })

/** Evalúa la última función definida en el código sobre la lista de valores z. */
export const evaluarActivacion = (codigo: string, zs: number[]) =>
  enCola(async () => {
    await arrancar()
    return JSON.parse(await pedir("activacion", JSON.stringify({ codigo, zs }), 8_000)) as (number | null)[]
  })

export type Resultado = { salida: string; error: string | null; pruebas: [string, boolean][] }

/** Ejecuta un programa completo, captura lo que imprime y comprueba el perceptrón AND. */
export const ejecutarPrograma = (codigo: string) =>
  enCola(async () => {
    await arrancar()
    return JSON.parse(await pedir("programa", codigo, 8_000)) as Resultado
  })

export type Revision = { salida: string; error: string | null; pruebas: [string, string | null][] }

/** Ejecuta el código del estudiante con el revisor (Python) de una clase. */
export const revisarPython = (revisor: string, codigo: string) =>
  enCola(async () => {
    await arrancar()
    return JSON.parse(await pedir("revision", JSON.stringify({ revisor, codigo }), 8_000)) as Revision
  })

export const predecirPython = (X: number[][]) =>
  enCola(async () => {
    if (!worker) throw new Error("Vuelve a entrenar el modelo.")
    return JSON.parse(await pedir("predecir", JSON.stringify(X), 5_000)) as number[]
  })
