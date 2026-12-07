/* Clases con contenido. Para añadir otra:
   1. Copia sus .md a src/content/M<módulo>/Clase<n>/ (respetando subcarpetas como apendices/).
   2. Copia interactivos/ y assets/ a public/clases/M<módulo>/Clase<n>/.
   3. Añade aquí una entrada con la clave "M<módulo>-C<n>" y el orden del menú (como el nav de mkdocs.yml). */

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
}

const md = import.meta.glob("/src/content/**/*.md", { query: "?raw", import: "default", eager: true }) as Record<string, string>

function pagesOf(dir: string) {
  const prefix = "/src/content/" + dir + "/"
  const out: Record<string, string> = {}
  for (const [path, text] of Object.entries(md)) if (path.startsWith(prefix)) out[path.slice(prefix.length)] = text
  return out
}

export const CLASSES: Record<string, ClassDef> = {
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
