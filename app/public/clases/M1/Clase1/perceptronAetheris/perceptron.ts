/* Núcleo matemático: perceptrón de Rosenblatt en lote (mismo algoritmo que app.py). */

export const LADO = 8
export const N_PIXELES = LADO * LADO

export type Modelo = { weights: number[]; bias: number; lossHistory: number[]; biasHistory: number[]; normHistory: number[]; propio?: boolean }
export type Muestra = { x: number[]; y: 0 | 1 }

/** z = x · w + b */
export const puntaje = (x: number[], m: Modelo) => x.reduce((s, v, j) => s + v * m.weights[j], m.bias)

/** Función escalón de Heaviside. */
export const escalon = (z: number) => (z >= 0 ? 1 : 0)

/** Δw = η · Xᵀ(y − ŷ) / N,  Δb = η · promedio(y − ŷ). Se detiene si el error llega a cero. */
export function entrenar(datos: Muestra[], lr: number, epochs: number): Modelo {
  const m: Modelo = { weights: new Array(N_PIXELES).fill(0), bias: 0, lossHistory: [], biasHistory: [], normHistory: [] }
  const n = datos.length
  for (let e = 0; e < epochs; e++) {
    const errores = datos.map((d) => d.y - escalon(puntaje(d.x, m)))
    m.weights = m.weights.map((w, j) => w + lr * (datos.reduce((s, d, i) => s + d.x[j] * errores[i], 0) / n))
    m.bias += lr * (errores.reduce((s, v) => s + v, 0) / n)
    const mse = errores.reduce((s, v) => s + v * v, 0) / n
    m.lossHistory.push(mse)
    m.biasHistory.push(m.bias)
    m.normHistory.push(Math.hypot(...m.weights))
    if (mse === 0) break
  }
  return m
}

/** Lienzo cuadrado en blanco y negro -> vector de 64 valores en [0, 1] (promedio por bloque). */
export function canvasAVector(ctx: CanvasRenderingContext2D, size: number): number[] {
  const { data } = ctx.getImageData(0, 0, size, size)
  const bloque = size / LADO
  const suma = new Array(N_PIXELES).fill(0)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) suma[Math.floor(y / bloque) * LADO + Math.floor(x / bloque)] += data[(y * size + x) * 4]
  return suma.map((s) => Math.round(s / (bloque * bloque)) / 255)
}
