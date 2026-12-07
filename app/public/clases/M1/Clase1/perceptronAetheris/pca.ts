/* PCA a 2 componentes por iteración de potencias. Solo se usa para visualizar; el perceptrón no lo conoce. */

export const punto = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0)

export function pca2(X: number[][]) {
  const d = X[0].length
  const media = Array.from({ length: d }, (_, j) => X.reduce((s, x) => s + x[j], 0) / X.length)
  const C = X.map((x) => x.map((v, j) => v - media[j]))
  const total = C.reduce((s, f) => s + punto(f, f), 0)
  const ejes: number[][] = []
  const varianza: number[] = []

  for (let k = 0; k < 2; k++) {
    // quita lo que ya explican los ejes anteriores y normaliza; null si no queda nada
    const limpiar = (v: number[]) => {
      for (const e of ejes) {
        const p = punto(v, e)
        v = v.map((a, j) => a - p * e[j])
      }
      const n = Math.sqrt(punto(v, v))
      return n > 1e-9 ? v.map((a) => a / n) : null
    }
    let v = limpiar(Array.from({ length: d }, (_, j) => Math.sin((j + 1) * (k + 1.7))))
    for (let it = 0; v && it < 150; it++) {
      const proy = C.map((f) => punto(f, v!))
      v = limpiar(Array.from({ length: d }, (_, j) => C.reduce((s, f, i) => s + f[j] * proy[i], 0)))
    }
    const eje = v ?? new Array(d).fill(0)
    ejes.push(eje)
    varianza.push(total > 0 ? C.reduce((s, f) => s + punto(f, eje) ** 2, 0) / total : 0)
  }

  const proyectar = (x: number[]) => {
    const c = x.map((v, j) => v - media[j])
    return [punto(c, ejes[0]), punto(c, ejes[1])] as [number, number]
  }
  return { media, ejes, varianza, proyectar }
}
