import * as React from "react"
import PointBustTemplate from "@/components/ui/point-bust-template"
import FrostedFolderLookbook, { type FolderSheet } from "../components/modulesComponent"
import { CLASSES, classKey } from "./classes/registry"
import { BotonTema } from "./tema"

// el visor (con KaTeX y Markdown) se carga solo cuando se abre una clase
const ClassViewer = React.lazy(() => import("./classes/ClassViewer"))

// Imágenes de cada clase: public/images/M<módulo>/Clase<n>.(jpg|png|webp…).
// Vite lista los archivos que existen; si falta alguno se usa una imagen provisional.
const LOCAL = new Set(
  Object.keys(import.meta.glob("/public/images/*/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP}")).map((p) => p.replace(/^\/public/, "")),
)
const PROVISIONAL = "https://kedhar-components.pages.dev/frosted-folder-lookbook/look-"

function imagenDe(modulo: number, clase: number) {
  const base = "/images/M" + modulo + "/Clase" + clase + "."
  for (const p of LOCAL) if (p.startsWith(base)) return p
  return PROVISIONAL + (((clase - 1) % 4) + 1) + ".webp"
}

// Zoom por imagen. Clave "M<módulo>-C<clase>":
//   zoom:  1 = normal, 1.3 = 30 % más cerca, 2 = el doble.
//   focus: [x, y] en % desde arriba a la izquierda; el punto que queda a la vista y hacia el que se acerca.
//          [50, 50] = centro (por defecto), [50, 0] = arriba, [0, 50] = izquierda, [100, 100] = abajo a la derecha.
// Ejemplo: "M1-C2": { zoom: 1.4, focus: [50, 30] },
const ZOOM: Record<string, Pick<FolderSheet, "zoom" | "focus">> = {
  "M1-C1": { zoom: 1.6 },                    // Módulo 1, Clase 1: 50 % más cerca, al centro
  "M1-C2": { zoom: 1.3},   // se acerca a la parte de arriba
  "M1-C3": { zoom: 1.3},
  "M1-C4": { zoom: 1.1}
}

// Las clases con contenido (src/classes/registry.ts) se abren al hacer clic en su tarjeta.
const clases = (modulo: number, subtitulos: string[]) =>
  (abrir: (modulo: number, clase: number) => void): FolderSheet[] =>
    subtitulos.map((detail, i) => ({
      image: imagenDe(modulo, i + 1),
      title: "Clase " + (i + 1),
      detail,
      ...ZOOM["M" + modulo + "-C" + (i + 1)],
      onClick: CLASSES[classKey(modulo, i + 1)] ? () => abrir(modulo, i + 1) : undefined,
    }))

const MODULO_1 = clases(1, [
  "El Perceptrón",
  "Naive Bayes",
  "Geometría KNN",
  "Maldición Dimensional",
  "Máquinas SVM",
  "Aproximación Universal",
  "Redes Neuronales",
])

const MODULO_2 = clases(2, [
  "Autograd Profundo",
  "CNNs AlexNet",
  "ResNet YOLO",
  "Word2Vec",
  "Seq2Seq RNN",
  "Atención LSTM",
  "Transformers",
])

/* La clase abierta vive en la URL: #/M2/C1/sesion-1a-teoria.md (así funcionan Atrás y recargar) */
type Abierta = { key: string; page: string } | null
function leerHash(): Abierta {
  const m = /^#\/M(\d+)\/C(\d+)(?:\/(.+))?$/.exec(window.location.hash)
  if (!m) return null
  const key = classKey(Number(m[1]), Number(m[2]))
  return CLASSES[key] ? { key, page: m[3] ? decodeURIComponent(m[3]) : "index.md" } : null
}

export default function PointBustTemplateDemo() {
  const [abierta, setAbierta] = React.useState<Abierta>(leerHash)
  React.useEffect(() => {
    const onHash = () => setAbierta(leerHash())
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [])

  const irA = React.useCallback((modulo: number, clase: number, page = "index.md") => {
    window.location.hash = "/M" + modulo + "/C" + clase + "/" + page
  }, [])
  const cerrar = React.useCallback(() => {
    history.pushState(null, "", window.location.pathname + window.location.search)
    setAbierta(null)
  }, [])

  const modulo1 = React.useMemo(() => MODULO_1(irA), [irA])
  const modulo2 = React.useMemo(() => MODULO_2(irA), [irA])
  const def = abierta ? CLASSES[abierta.key] : null

  return (
    <>
      <BotonTema className="tema-inicio" />
      <PointBustTemplate />
      {/* pure black behind the folders: drop the tinted glow around them */}
      <style>{".modules .ffl-glow{display:none}"}</style>
      <section className="modules" style={{ display: "flex", width: "100%", background: "var(--sitio-fondo)" }}>
        <div style={{ flex: "1 1 0", minWidth: 0 }}>
          <FrostedFolderLookbook title="Modulo 1" background="var(--sitio-fondo)" sheets={modulo1} />
        </div>
        <div style={{ flex: "1 1 0", minWidth: 0 }}>
          <FrostedFolderLookbook title="Modulo 2" background="var(--sitio-fondo)" sheets={modulo2} />
        </div>
      </section>
      {def && abierta ? (
        <React.Suspense fallback={null}>
          {def.app ? (
            <def.app onClose={cerrar} />
          ) : (
            <ClassViewer def={def} page={abierta.page} onNavigate={(page) => irA(def.module, def.number, page)} onClose={cerrar} />
          )}
        </React.Suspense>
      ) : null}
    </>
  )
}
