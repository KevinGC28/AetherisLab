/* Red 2 → 6 → 6 → 1 (ReLU en las capas ocultas, sigmoide al final) entrenada con descenso por gradiente.
   Todo es puro: el azar sale de la semilla guardada en el estado. */
export const CAPAS = [2, 6, 6, 1]
export const OCULTAS = 12

type Capa = { w: number[][]; b: number[] }
export type Punto = { x: [number, number]; y: 0 | 1 }
export type Registro = { activas: number[]; apagadas: boolean[]; perdida: number; acierto: number }
export type Estado = { capas: Capa[]; semilla: number; epoca: number; mascara: boolean[][]; historial: Registro[] }
export type Ajustes = { sesgo: number; dropout: number; eta: number }

const siguiente = (s: number) => (s * 16807) % 2147483647
const uniforme = (s: number) => s / 2147483647

/** puntos dentro de un círculo (clase 1) y fuera de él (clase 0) */
export const DATOS: Punto[] = (() => {
  let s = 5
  return Array.from({ length: 120 }, () => {
    const a = uniforme((s = siguiente(s))) * 2 - 1
    const b = uniforme((s = siguiente(s))) * 2 - 1
    return { x: [a, b] as [number, number], y: a * a + b * b < 0.45 ? 1 : 0 }
  })
})()

const SIN_APAGAR = () => [new Array(6).fill(false), new Array(6).fill(false)] as boolean[][]

export function crear(semilla = 42): Estado {
  let s = semilla
  const azar = () => uniforme((s = siguiente(s))) * 2 - 1
  const capas = CAPAS.slice(1).map((n, l) => ({
    w: Array.from({ length: n }, () => Array.from({ length: CAPAS[l] }, () => azar() * Math.sqrt(6 / CAPAS[l]))),
    b: Array.from({ length: n }, () => azar() * 0.5),
  }))
  return { capas, semilla: s, epoca: 0, mascara: SIN_APAGAR(), historial: [] }
}

/** Devuelve las activaciones de cada capa. `escala` compensa las neuronas apagadas por dropout. */
export function adelante(capas: Capa[], x: number[], sesgo: number, mascara?: boolean[][], escala = 1) {
  const a: number[][] = [x]
  capas.forEach((capa, l) => {
    const salida = l === capas.length - 1
    a.push(
      capa.w.map((pesos, i) => {
        const z = pesos.reduce((s, w, j) => s + w * a[l][j], capa.b[i] + (salida ? 0 : sesgo))
        if (salida) return 1 / (1 + Math.exp(-z))
        return mascara?.[l][i] ? 0 : Math.max(0, z) * escala
      }),
    )
  })
  return a
}

export function entrenarEpoca(e: Estado, { sesgo, dropout, eta }: Ajustes): Estado {
  // se sortea qué neuronas descansan en esta época
  let s = e.semilla
  const mascara = [0, 1].map(() => Array.from({ length: 6 }, () => uniforme((s = siguiente(s))) < dropout))
  const escala = 1 / (1 - dropout)

  const grad = e.capas.map((c) => ({ w: c.w.map((f) => f.map(() => 0)), b: c.b.map(() => 0) }))
  for (const { x, y } of DATOS) {
    const a = adelante(e.capas, x, sesgo, mascara, escala)
    let delta = [a[3][0] - y] // entropía cruzada + sigmoide
    for (let l = 2; l >= 0; l--) {
      delta.forEach((d, i) => {
        grad[l].b[i] += d
        a[l].forEach((v, j) => (grad[l].w[i][j] += d * v))
      })
      if (l > 0) delta = a[l].map((v, j) => (v > 0 ? escala * delta.reduce((t, d, i) => t + d * e.capas[l].w[i][j], 0) : 0))
    }
  }
  const paso = eta / DATOS.length
  const capas = e.capas.map((c, l) => ({
    w: c.w.map((f, i) => f.map((w, j) => w - paso * grad[l].w[i][j])),
    b: c.b.map((b, i) => b - paso * grad[l].b[i]),
  }))

  const registro = { ...medir(capas, sesgo), apagadas: mascara.flat() }
  return { capas, semilla: s, epoca: e.epoca + 1, mascara, historial: [...e.historial.slice(-79), registro] }
}

/** Sin dropout: fracción de datos que activa cada neurona oculta, pérdida y acierto. */
export function medir(capas: Capa[], sesgo: number) {
  const activas = new Array(OCULTAS).fill(0)
  let perdida = 0
  let acierto = 0
  for (const { x, y } of DATOS) {
    const a = adelante(capas, x, sesgo)
    ;[...a[1], ...a[2]].forEach((v, i) => (activas[i] += v > 0 ? 1 / DATOS.length : 0))
    const p = Math.min(1 - 1e-9, Math.max(1e-9, a[3][0]))
    perdida -= (y ? Math.log(p) : Math.log(1 - p)) / DATOS.length
    acierto += Number(p >= 0.5) === y ? 1 / DATOS.length : 0
  }
  return { activas, perdida, acierto }
}
