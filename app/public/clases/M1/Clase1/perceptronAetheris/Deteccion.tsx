import * as React from "react"

/* Detección de bordes: imagen → filtro 3×3 (z) → ReLU(z − θ) → regiones detectadas. */
const W = 160
const H = 100

/* ---- Escenas en escala de grises (0 = negro, 1 = blanco) ---- */
type Forma = (x: number, y: number) => boolean
const rect = (x0: number, y0: number, w: number, h: number): Forma => (x, y) => x >= x0 && x < x0 + w && y >= y0 && y < y0 + h
const disco = (cx: number, cy: number, r: number): Forma => (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r
const trazo = (ax: number, ay: number, bx: number, by: number, r: number): Forma => (x, y) => {
  const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)))
  return (x - ax - t * (bx - ax)) ** 2 + (y - ay - t * (by - ay)) ** 2 <= r * r
}
/** peatón de altura h con los pies en (x, y) */
const peaton = (x: number, y: number, h: number): Forma[] => [
  disco(x, y - h * 0.88, h * 0.11),
  trazo(x, y - h * 0.68, x, y - h * 0.42, h * 0.11),
  trazo(x, y - h * 0.42, x - h * 0.16, y, h * 0.05),
  trazo(x, y - h * 0.42, x + h * 0.16, y, h * 0.05),
  trazo(x, y - h * 0.68, x - h * 0.2, y - h * 0.42, h * 0.04),
  trazo(x, y - h * 0.68, x + h * 0.2, y - h * 0.42, h * 0.04),
]

const ESCENAS: Record<string, [Forma[], number][]> = {
  Peatones: [
    [[rect(0, 74, W, 26)], 0.66], // calle
    [[rect(8, 86, 22, 4), rect(52, 86, 22, 4), rect(96, 86, 22, 4), rect(138, 86, 22, 4)], 0.76], // líneas tenues
    [peaton(34, 82, 54), 0.1],
    [peaton(86, 80, 40), 0.98],
    [peaton(128, 78, 46), 0.45], // poco contraste: se pierde con umbral alto
  ],
  Figuras: [
    [[rect(14, 20, 38, 38)], 0.12],
    [[disco(90, 38, 21)], 0.98],
    [[trazo(128, 70, 146, 26, 5)], 0.2],
    [[rect(48, 70, 52, 18)], 0.55], // poco contraste
  ],
}

function dibujar(escena: string) {
  let semilla = 11
  const img = new Float64Array(W * H)
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let v = 0.72
      for (const [formas, tono] of ESCENAS[escena]) if (formas.some((f) => f(x, y))) v = tono
      semilla = (semilla * 16807) % 2147483647
      img[y * W + x] = v + (semilla / 2147483647 - 0.5) * 0.06 // ruido de cámara
    }
  return img
}

/* ---- Filtros 3×3 ---- */
const VERTICAL = [-1, 0, 1, -2, 0, 2, -1, 0, 1]
const HORIZONTAL = [-1, -2, -1, 0, 0, 0, 1, 2, 1]
const opuesto = (k: number[]) => k.map((v) => -v)

const FILTROS: Record<string, { kernels: number[][]; texto: string }> = {
  "Vertical oscuro→claro": { kernels: [VERTICAL], texto: "Busca bordes donde, de izquierda a derecha, se pasa de oscuro a claro." },
  "Vertical claro→oscuro": { kernels: [opuesto(VERTICAL)], texto: "Busca el cambio contrario: de claro a oscuro." },
  Horizontal: { kernels: [HORIZONTAL], texto: "Busca bordes donde, de arriba abajo, se pasa de oscuro a claro." },
  "Los 4 filtros": {
    kernels: [VERTICAL, opuesto(VERTICAL), HORIZONTAL, opuesto(HORIZONTAL)],
    texto: "Combina las cuatro direcciones, como los canales de una red convolucional: se ve el contorno completo.",
  },
}

/** z por píxel (aprox. en [-1, 1]); con varios filtros se toma la respuesta mayor */
function filtrar(img: Float64Array, kernels: number[][]) {
  const z = new Float64Array(W * H)
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      let mejor = -Infinity
      for (const k of kernels) {
        let s = 0
        for (let j = 0; j < 9; j++) s += k[j] * img[(y + Math.floor(j / 3) - 1) * W + x + (j % 3) - 1]
        mejor = Math.max(mejor, s / 4)
      }
      z[y * W + x] = mejor
    }
  return z
}

/** cajas alrededor de los píxeles activos cercanos entre sí */
function regiones(a: Float64Array) {
  const visto = new Uint8Array(W * H)
  const cajas: [number, number, number, number][] = []
  for (let i = 0; i < W * H; i++) {
    if (!a[i] || visto[i]) continue
    let [x0, y0, x1, y1, n] = [W, H, 0, 0, 0]
    const pila = [i]
    visto[i] = 1
    while (pila.length) {
      const p = pila.pop()!
      const x = p % W
      const y = Math.floor(p / W)
      ;[x0, y0, x1, y1, n] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y), n + 1]
      for (let dy = -5; dy <= 5; dy++)
        for (let dx = -5; dx <= 5; dx++) {
          const q = p + dy * W + dx
          if (x + dx >= 0 && x + dx < W && q >= 0 && q < W * H && a[q] && !visto[q]) {
            visto[q] = 1
            pila.push(q)
          }
        }
    }
    if (n >= 8) cajas.push([x0, y0, x1, y1]) // descarta motas de ruido
  }
  return cajas
}

/* ---- Lienzos ---- */
type Pixel = (i: number) => [number, number, number]

function Vista({ titulo, pixel, cajas, marca, onPixel }: { titulo: string; pixel: Pixel; cajas?: ReturnType<typeof regiones>; marca: number | null; onPixel: (i: number) => void }) {
  const ref = React.useRef<HTMLCanvasElement>(null)
  React.useEffect(() => {
    const ctx = ref.current!.getContext("2d")!
    const datos = ctx.createImageData(W, H)
    for (let i = 0; i < W * H; i++) datos.data.set([...pixel(i), 255], i * 4)
    ctx.putImageData(datos, 0, 0)
    ctx.lineWidth = 1
    ctx.strokeStyle = "#2fe07f"
    cajas?.forEach(([x0, y0, x1, y1]) => ctx.strokeRect(x0 - 0.5, y0 - 0.5, x1 - x0 + 2, y1 - y0 + 2))
    if (marca !== null) {
      ctx.strokeStyle = "#ffd23f"
      ctx.strokeRect((marca % W) - 2.5, Math.floor(marca / W) - 2.5, 6, 6)
    }
  })
  return (
    <figure className="pl-card">
      <figcaption>{titulo}</figcaption>
      <canvas
        ref={ref}
        className="pl-escena"
        width={W}
        height={H}
        aria-label={titulo}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const x = Math.max(0, Math.min(W - 1, Math.floor(((e.clientX - r.left) / r.width) * W)))
          const y = Math.max(0, Math.min(H - 1, Math.floor(((e.clientY - r.top) / r.height) * H)))
          onPixel(y * W + x)
        }}
      />
    </figure>
  )
}

const mezcla = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t)) as [number, number, number]

export default function Deteccion() {
  const [escena, setEscena] = React.useState("Peatones")
  const [filtro, setFiltro] = React.useState("Vertical oscuro→claro")
  const [umbral, setUmbral] = React.useState(0.15)
  const [marca, setMarca] = React.useState<number | null>(null)

  const img = React.useMemo(() => dibujar(escena), [escena])
  const z = React.useMemo(() => filtrar(img, FILTROS[filtro].kernels), [img, filtro])
  const a = React.useMemo(() => z.map((v) => Math.max(0, v - umbral)), [z, umbral])
  const cajas = React.useMemo(() => regiones(a), [a])
  const activas = a.reduce((s, v) => s + (v > 0 ? 1 : 0), 0)

  const gris: Pixel = (i) => {
    const g = Math.round(Math.max(0, Math.min(1, img[i])) * 255)
    return [g, g, g]
  }
  const senal: Pixel = (i) => mezcla([23, 23, 28], z[i] > 0 ? [240, 110, 120] : [90, 160, 245], Math.min(1, Math.abs(z[i]) * 1.8))
  const salida: Pixel = (i) => (a[i] > 0 ? mezcla([90, 50, 120], [250, 215, 255], Math.min(1, a[i] * 2)) : [0, 0, 0])

  const opciones = (lista: string[], valor: string, elegir: (v: string) => void) => (
    <div className="pl-tabs">
      {lista.map((o) => (
        <button key={o} type="button" aria-selected={o === valor} onClick={() => elegir(o)}>
          {o}
        </button>
      ))}
    </div>
  )

  return (
    <section>
      <h2 className="pl-seccion">8. Aplicación: detección de objetos con ReLU</h2>
      <p className="pl-sub">Un filtro recorre la imagen y calcula z en cada píxel. ReLU(z − θ) apaga (0) lo que no coincide con el borde buscado y deja pasar lo demás.</p>

      <div className="pl-card pl-ajustes">
        <div className="pl-controles">
          {opciones(Object.keys(ESCENAS), escena, setEscena)}
          {opciones(Object.keys(FILTROS), filtro, setFiltro)}
        </div>
        <p className="pl-lectura">{FILTROS[filtro].texto}</p>
        <label>
          Umbral θ = <b>{umbral.toFixed(2)}</b>
          <input type="range" min={0} max={0.8} step={0.01} value={umbral} onChange={(e) => setUmbral(+e.target.value)} />
        </label>
      </div>

      <div className="pl-par" onPointerLeave={() => setMarca(null)}>
        <Vista titulo="1 · Escena" pixel={gris} marca={marca} onPixel={setMarca} />
        <Vista titulo="2 · Señal z del filtro (rojo +, azul −)" pixel={senal} marca={marca} onPixel={setMarca} />
        <Vista titulo="3 · Después de ReLU(z − θ): negro = 0" pixel={salida} marca={marca} onPixel={setMarca} />
        <Vista titulo={`4 · Regiones detectadas: ${cajas.length}`} pixel={gris} cajas={cajas} marca={marca} onPixel={setMarca} />
      </div>

      <div className="pl-card pl-ajustes" aria-live="polite">
        <p>
          {marca === null ? (
            "Pasa el cursor sobre cualquier imagen para inspeccionar un píxel."
          ) : (
            <>
              Píxel ({marca % W}, {Math.floor(marca / W)}): z = <b>{z[marca].toFixed(2)}</b> → máx(0, {z[marca].toFixed(2)} − {umbral.toFixed(2)}) ={" "}
              <b>{a[marca].toFixed(2)}</b> · {a[marca] > 0 ? "la señal pasa" : "la señal se apaga"}
            </>
          )}
        </p>
        <p className="pl-lectura">
          Señales que pasan: {activas} de {W * H} ({((activas / (W * H)) * 100).toFixed(1)} %). Las demás quedan en 0. Las cajas solo agrupan píxeles activos
          cercanos: esto detecta bordes, no reconoce qué es cada objeto.
        </p>
      </div>
    </section>
  )
}
