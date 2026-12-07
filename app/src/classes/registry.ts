/* Clases con contenido. Para añadir otra:
   1. Copia sus .md a src/content/M<módulo>/Clase<n>/ (respetando subcarpetas como apendices/).
   2. Copia interactivos/ y assets/ a public/clases/M<módulo>/Clase<n>/.
   3. Añade aquí una entrada con la clave "M<módulo>-C<n>" y el orden del menú (como el nav de mkdocs.yml). */

import * as React from "react"

export type NavItem = { label: string; page?: string; children?: NavItem[] }
export type ClassDef = {
  module: number
  number: number
  title: string
  /** carpeta pública con interactivos/ y assets/ */
  assetBase: string
  /** páginas: ruta relativa a la clase ("index.md", "apendices/x.md") -> Markdown */
  pages: Record<string, string>
  nav: NavItem[]
  /** clase interactiva: si existe, se muestra en lugar del visor de Markdown */
  app?: React.ComponentType<{ onClose: () => void }>
}

const md = import.meta.glob("/src/content/**/*.md", { query: "?raw", import: "default", eager: true }) as Record<string, string>

function pagesOf(dir: string) {
  const prefix = "/src/content/" + dir + "/"
  const out: Record<string, string> = {}
  for (const [path, text] of Object.entries(md)) if (path.startsWith(prefix)) out[path.slice(prefix.length)] = text
  return out
}

export const CLASSES: Record<string, ClassDef> = {
  "M1-C1": {
    module: 1,
    number: 1,
    title: "El Perceptrón",
    assetBase: "/clases/M1/Clase1",
    pages: {},
    nav: [],
    app: React.lazy(() => import("../../public/clases/M1/Clase1/perceptronAetheris/ClaseUno")),
  },
  "M1-C3": {
    module: 1,
    number: 3,
    title: "Geometría KNN",
    assetBase: "/clases/M1/Clase3",
    pages: {},
    nav: [],
    app: React.lazy(() => import("../../public/clases/M1/Clase3/knnMedellin/ClaseTres")),
  },
  "M1-C4": {
    module: 1,
    number: 4,
    title: "Maldición Dimensional",
    assetBase: "/clases/M1/Clase4",
    pages: {},
    nav: [],
    app: React.lazy(() => import("../../public/clases/M1/Clase4/maldicion/ClaseCuatro")),
  },
  "M2-C1": {
    module: 2,
    number: 1,
    title: "Autograd Profundo",
    assetBase: "/clases/M2/Clase1",
    pages: pagesOf("M2/Clase1"),
    nav: [
      { label: "Inicio de la clase", page: "index.md" },
      { label: "Sesión 1A · Teoría y Matemática", page: "sesion-1a-teoria.md" },
      {
        label: "Apéndices (Sesión 1A)",
        children: [
          { label: "A · GD, SGD y Mini-Batch", page: "apendices/optimizacion-gd-sgd.md" },
          { label: "B · Origen de la Loss", page: "apendices/funcion-de-perdida.md" },
          { label: "C · Activaciones al Detalle", page: "apendices/funciones-de-activacion.md" },
          { label: "D · Cybenko Visual", page: "apendices/cybenko-visual.md" },
        ],
      },
      { label: "Sesión 1B · Código y Geometría", page: "sesion-1b-codigo.md" },
      { label: "Tarea de Profundización", page: "tarea.md" },
      { label: "Referencias y Lecturas", page: "referencias.md" },
    ],
  },
}

export const classKey = (module: number, number: number) => "M" + module + "-C" + number
