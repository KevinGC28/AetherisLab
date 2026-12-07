/* Datos SIMULADOS para la clase: ubicaciones aproximadas de barrios de Medellín y valores inventados
   al estilo de MEData / SIATA. No sirven para sacar conclusiones sobre la ciudad. */

export const ALERTAS = ["Verde", "Amarillo", "Rojo"] as const
export type Alerta = (typeof ALERTAS)[number]
export type Registro = { lat: number; lon: number; pm25: number; incidentes: number; alerta: Alerta; zona: string }
export type Metrica = "euclidiana" | "manhattan"

export const LIMITES = { latMin: 6.185, latMax: 6.32, lonMin: -75.63, lonMax: -75.53 }

// nombre, lat, lon, PM2.5 típico (µg/m³), incidentes viales al mes típicos
export const ZONAS: [string, number, number, number, number][] = [
  ["Popular", 6.299, -75.545, 22, 8],
  ["Doce de Octubre", 6.304, -75.58, 20, 9],
  ["Castilla", 6.29, -75.571, 34, 24],
  ["Aranjuez", 6.281, -75.556, 29, 18],
  ["Robledo", 6.277, -75.595, 21, 14],
  ["La Candelaria", 6.248, -75.569, 46, 36],
  ["Villa Hermosa", 6.257, -75.545, 23, 11],
  ["Laureles", 6.245, -75.592, 28, 20],
  ["San Javier", 6.255, -75.615, 16, 6],
  ["Buenos Aires", 6.234, -75.552, 24, 13],
  ["Belén", 6.229, -75.601, 19, 15],
  ["Guayabal", 6.214, -75.585, 42, 28],
  ["El Poblado", 6.206, -75.564, 27, 22],
]

const nivel = (pm25: number, inc: number): Alerta => {
  const puntaje = pm25 / 40 + inc / 30
  return puntaje >= 1.75 ? "Rojo" : puntaje >= 1.15 ? "Amarillo" : "Verde"
}

export const REGISTROS: Registro[] = (() => {
  let s = 2024
  const azar = (amplitud: number) => {
    s = (s * 16807) % 2147483647
    return (s / 2147483647 - 0.5) * 2 * amplitud
  }
  return ZONAS.flatMap(([zona, lat, lon, pm, inc]) =>
    Array.from({ length: 4 }, () => {
      const pm25 = Math.round(pm + azar(8))
      const incidentes = Math.max(0, Math.round(inc + azar(7)))
      return { zona, lat: lat + azar(0.008), lon: lon + azar(0.008), pm25, incidentes, alerta: nivel(pm25, incidentes) }
    }),
  )
})()

const KM_POR_GRADO = 110.6

/** Todo a una escala comparable: posición en km; PM2.5 e incidentes divididos por 10. */
export const aVector = (p: { lat: number; lon: number; pm25: number; incidentes: number }, conVariables: boolean) => [
  (p.lon - LIMITES.lonMin) * KM_POR_GRADO,
  (p.lat - LIMITES.latMin) * KM_POR_GRADO,
  ...(conVariables ? [p.pm25 / 10, p.incidentes / 10] : []),
]

export const distancia = (a: number[], b: number[], m: Metrica) =>
  m === "manhattan" ? a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) : Math.hypot(...a.map((v, i) => v - b[i]))

/** Mayoría; si hay empate gana la clase del vecino más cercano entre las empatadas. */
export function votar(ordenados: Alerta[]): Alerta {
  const votos = new Map<Alerta, number>()
  ordenados.forEach((a) => votos.set(a, (votos.get(a) ?? 0) + 1))
  const max = Math.max(...votos.values())
  return ordenados.find((a) => votos.get(a) === max)!
}
