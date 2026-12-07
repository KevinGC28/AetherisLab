/* KNN de Medellín + columnas de ruido + PCA, calculado de verdad en el navegador.
   Datos SIMULADOS: 8 columnas reales (ubicación y variables urbanas) con la alerta como etiqueta. */
import { LIMITES, ZONAS, votar, type Alerta } from "../../Clase3/knnMedellin/datos"

export const N_TRAIN = 150
export const N_TEST = 120
export const MAX_RUIDO = 5000
export const COLUMNAS = ["latitud", "longitud", "PM2.5", "PM10", "NO₂", "incidentes", "comparendos", "flujo vehicular"]
const BLOQUE = 50

function generador(semilla: number) {
  let s = semilla
  const uniforme = () => (s = (s * 16807) % 2147483647) / 2147483647
  const normal = () => Math.sqrt(-2 * Math.log(uniforme())) * Math.cos(2 * Math.PI * uniforme())
  return { uniforme, normal }
}

export type Ciudad = { lat: number; lon: number; reales: number[]; alerta: Alerta }

/** aire y tráfico (según la zona) generan las variables y la etiqueta */
function fila(lat: number, lon: number, pm: number, inc: number, normal: () => number) {
  const aire = pm + 4 * normal()
  const trafico = inc + 4 * normal()
  const puntaje = aire / 40 + trafico / 30
  const alerta: Alerta = puntaje >= 1.75 ? "Rojo" : puntaje >= 1.15 ? "Amarillo" : "Verde"
  return {
    lat,
    lon,
    alerta,
    reales: [lat, lon, aire + 2 * normal(), 1.6 * aire + 5 * normal(), 0.9 * aire + 4 * normal(), trafico + 2 * normal(), 2.2 * trafico + 6 * normal(), 30 * trafico + 80 * normal()],
  }
}

/** valores típicos de un lugar: promedio de las zonas, pesado por cercanía */
function entorno(lat: number, lon: number) {
  let [pm, inc, total] = [0, 0, 0]
  for (const [, zlat, zlon, zpm, zinc] of ZONAS) {
    const w = 1 / ((lat - zlat) ** 2 + (lon - zlon) ** 2 + 1e-6) ** 2
    pm += w * zpm
    inc += w * zinc
    total += w
  }
  return [pm / total, inc / total]
}

function crearCiudad(n: number, semilla: number) {
  const r = generador(semilla)
  return Array.from({ length: n }, (_, i): Ciudad => {
    const [, lat, lon, pm, inc] = ZONAS[i % ZONAS.length]
    return fila(lat + 0.007 * r.normal(), lon + 0.007 * r.normal(), pm, inc, r.normal)
  })
}

export const TRAIN = crearCiudad(N_TRAIN, 11)
export const TEST = crearCiudad(N_TEST, 977)

// todas las columnas reales se estandarizan con la media y desviación del entrenamiento
const MEDIA = COLUMNAS.map((_, j) => TRAIN.reduce((s, c) => s + c.reales[j], 0) / N_TRAIN)
const DESV = COLUMNAS.map((_, j) => Math.sqrt(TRAIN.reduce((s, c) => s + (c.reales[j] - MEDIA[j]) ** 2, 0) / N_TRAIN))
const z = (v: number[]) => v.map((x, j) => (x - MEDIA[j]) / DESV[j])

export type Punto = { lat: number; lon: number }
/** el punto de consulta toma las variables típicas del lugar donde se suelta */
export const consulta = ({ lat, lon }: Punto) => {
  const [pm, inc] = entorno(lat, lon)
  return fila(lat, lon, pm, inc, () => 0)
}
export const LIM = LIMITES

/* ---- Ruido ----
   Filas: 0..149 entrenamiento, 150..269 prueba, 270 consulta. Como la distancia al cuadrado es una suma por
   columnas, se guardan sumas parciales cada 50 columnas y así cualquier cantidad se obtiene al instante. */
const FILAS = N_TRAIN + N_TEST + 1
const CONSULTA = FILAS - 1
const RUIDO = (() => {
  const r = generador(31415)
  return Array.from({ length: FILAS }, () => Float32Array.from({ length: MAX_RUIDO }, r.normal))
})()

// pares (fila, entrenamiento): cada fila i contra las primeras min(i, 150) filas
const inicio: number[] = []
let totalPares = 0
for (let i = 0; i < FILAS; i++) {
  inicio.push(totalPares)
  totalPares += Math.min(i, N_TRAIN)
}
const BLOQUES = MAX_RUIDO / BLOQUE
let parciales: Float32Array[] | null = null

function preparar() {
  if (parciales) return parciales
  parciales = Array.from({ length: BLOQUES + 1 }, () => new Float32Array(totalPares))
  for (let i = 1; i < FILAS; i++)
    for (let j = 0; j < Math.min(i, N_TRAIN); j++) {
      const a = RUIDO[i]
      const b = RUIDO[j]
      let s = 0
      for (let c = 0, k = 1; k <= BLOQUES; k++) {
        for (const fin = k * BLOQUE; c < fin; c++) s += (a[c] - b[c]) * (a[c] - b[c])
        parciales[k][inicio[i] + j] = s
      }
    }
  return parciales
}

const REALES = [...TRAIN, ...TEST].map((c) => z(c.reales))
const cuadrado = (a: number[], b: number[]) => a.reduce((s, v, k) => s + (v - b[k]) ** 2, 0)
const BASE = REALES.map((a, i) => Float64Array.from({ length: Math.min(i, N_TRAIN) }, (_, j) => cuadrado(a, REALES[j])))

/** distancias² de la fila i a las primeras min(i,150) filas, con `d` columnas de ruido de intensidad `escala` */
function distancias2(i: number, d: number, escala: number, base: ArrayLike<number> = BASE[i]) {
  const k = Math.floor(d / BLOQUE)
  const sumas = preparar()[k]
  const n = Math.min(i, N_TRAIN)
  const out = new Float64Array(n)
  for (let j = 0; j < n; j++) {
    let ruido = sumas[inicio[i] + j]
    for (let c = k * BLOQUE; c < d; c++) ruido += (RUIDO[i][c] - RUIDO[j][c]) ** 2
    out[j] = base[j] + escala * escala * ruido
  }
  return out
}

/** dos columnas del dataset contaminado: las dos primeras de ruido si las hay */
export const dosColumnas = (i: number, d: number, escala: number): [number, number] =>
  d >= 2 ? [escala * RUIDO[i][0], escala * RUIDO[i][1]] : [TRAIN[i].reales[2], TRAIN[i].reales[5]]

export function vecinos(d2: ArrayLike<number>, k: number) {
  return Array.from({ length: N_TRAIN }, (_, j) => j)
    .sort((a, b) => d2[a] - d2[b])
    .slice(0, k)
}
const predecir = (d2: ArrayLike<number>, k: number) => votar(vecinos(d2, k).map((j) => TRAIN[j].alerta))

export function distanciasConsulta(p: Punto, d: number, escala: number) {
  const q = z(consulta(p).reales)
  return distancias2(CONSULTA, d, escala, REALES.slice(0, N_TRAIN).map((r) => cuadrado(q, r))).map(Math.sqrt)
}

/** Precisión sobre los 120 puntos de prueba y distancias (mínima, media, máxima) promediadas entre ellos. */
export function evaluar(d: number, escala: number, k: number) {
  let [aciertos, min, media, max] = [0, 0, 0, 0]
  TEST.forEach((t, i) => {
    const d2 = distancias2(N_TRAIN + i, d, escala)
    if (predecir(d2, k) === t.alerta) aciertos++
    const dist = d2.map(Math.sqrt)
    min += Math.min(...dist) / N_TEST
    max += Math.max(...dist) / N_TEST
    media += dist.reduce((s, v) => s + v, 0) / N_TRAIN / N_TEST
  })
  return { precision: aciertos / N_TEST, min, media, max }
}

/** precisión de responder siempre la clase más común: el "no aprendí nada" */
export const AZAR = (() => {
  const n = new Map<Alerta, number>()
  TRAIN.forEach((c) => n.set(c.alerta, (n.get(c.alerta) ?? 0) + 1))
  const comun = [...n].sort((a, b) => b[1] - a[1])[0][0]
  return TEST.filter((c) => c.alerta === comun).length / N_TEST
})()

/* ---- PCA ----
   Con más columnas que filas se diagonaliza la matriz de Gram (150×150), que sale de las distancias:
   es el mismo PCA que sobre la matriz de covarianza, pero mucho más barato. */
function jacobi(a: Float64Array[]) {
  const n = a.length
  const v = a.map((_, i) => Float64Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)))
  const traza = a.reduce((s, f, i) => s + Math.abs(f[i]), 0)
  for (let barrido = 0; barrido < 12; barrido++)
    for (let p = 0; p < n - 1; p++)
      for (let q = p + 1; q < n; q++) {
        const apq = a[p][q]
        if (Math.abs(apq) < 1e-9 * traza) continue
        const theta = (a[q][q] - a[p][p]) / (2 * apq)
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1))
        const c = 1 / Math.sqrt(t * t + 1)
        const s = t * c
        for (let k = 0; k < n; k++) {
          const x = a[k][p]
          const y = a[k][q]
          a[k][p] = c * x - s * y
          a[k][q] = s * x + c * y
        }
        for (let k = 0; k < n; k++) {
          const x = a[p][k]
          const y = a[q][k]
          a[p][k] = c * x - s * y
          a[q][k] = s * x + c * y
          const vx = v[k][p]
          const vy = v[k][q]
          v[k][p] = c * vx - s * vy
          v[k][q] = s * vx + c * vy
        }
      }
  const orden = a.map((f, i) => i).sort((i, j) => a[j][j] - a[i][i])
  return { valores: orden.map((i) => Math.max(0, a[i][i])), vectores: orden.map((i) => v.map((f) => f[i])) }
}

export const MAX_COMPONENTES = 60
const cache = new Map<string, ReturnType<typeof calcularPca>>()

function calcularPca(d: number, escala: number) {
  const D = Array.from({ length: N_TRAIN }, () => new Float64Array(N_TRAIN))
  for (let i = 1; i < N_TRAIN; i++) distancias2(i, d, escala).forEach((v, j) => (D[i][j] = D[j][i] = v))
  const medias = D.map((f) => f.reduce((s, v) => s + v, 0) / N_TRAIN)
  const general = medias.reduce((s, v) => s + v, 0) / N_TRAIN
  const { valores, vectores } = jacobi(D.map((f, i) => f.map((v, j) => -0.5 * (v - medias[i] - medias[j] + general))))
  const total = valores.reduce((s, v) => s + v, 0)
  const n = MAX_COMPONENTES

  const train = Array.from({ length: N_TRAIN }, (_, i) => Float64Array.from({ length: n }, (_, c) => vectores[c][i] * Math.sqrt(valores[c])))
  const test = TEST.map((_, t) => {
    const d2 = distancias2(N_TRAIN + t, d, escala)
    const media = d2.reduce((s, v) => s + v, 0) / N_TRAIN
    const k = d2.map((v, j) => -0.5 * (v - media - medias[j] + general))
    return Float64Array.from({ length: n }, (_, c) => (valores[c] > 1e-9 ? k.reduce((s, v, j) => s + v * vectores[c][j], 0) / Math.sqrt(valores[c]) : 0))
  })
  return { train, test, varianza: valores.slice(0, n).map((v) => v / total) }
}

export function pca(d: number, escala: number) {
  const clave = d + "|" + escala
  let r = cache.get(clave)
  if (!r) cache.set(clave, (r = calcularPca(d, escala)))
  return r
}

export function precisionPca(d: number, escala: number, k: number, n: number) {
  const { train, test } = pca(d, escala)
  let aciertos = 0
  test.forEach((t, i) => {
    const d2 = train.map((f) => {
      let s = 0
      for (let c = 0; c < n; c++) s += (f[c] - t[c]) ** 2
      return s
    })
    if (predecir(d2, k) === TEST[i].alerta) aciertos++
  })
  return aciertos / N_TEST
}

/** qué tanto se parece cada componente a la señal real de la ciudad (aire + tráfico), de 0 a 1 */
export function senal(d: number, escala: number, n: number) {
  const { train } = pca(d, escala)
  const ciudad = TRAIN.map((c) => c.reales[2] / 40 + c.reales[5] / 30)
  const corr = (a: number[], b: number[]) => {
    const ma = a.reduce((s, v) => s + v, 0) / a.length
    const mb = b.reduce((s, v) => s + v, 0) / b.length
    const num = a.reduce((s, v, i) => s + (v - ma) * (b[i] - mb), 0)
    const den = Math.sqrt(a.reduce((s, v) => s + (v - ma) ** 2, 0) * b.reduce((s, v) => s + (v - mb) ** 2, 0))
    return den > 0 ? num / den : 0
  }
  return Array.from({ length: n }, (_, c) => Math.abs(corr(train.map((f) => f[c]), ciudad)))
}
