/* Convierte el Markdown de MkDocs Material (el formato de /docs) a HTML para el visor de clases.
   Cubre lo que usan las clases: fórmulas ($…$ y $$…$$, con los colores de MathJax), admoniciones
   (!!! y ???), pestañas (===), HTML con markdown="1", tarjetas en cuadrícula e íconos :material-…:. */
import katex from "katex"
import { Marked } from "marked"

export type TocItem = { id: string; level: number; html: string }
export type Rendered = { html: string; toc: TocItem[] }

/* Colores con nombre que usa el contenido, con los mismos valores que les da MathJax en la web de docs. */
const NAMED_COLORS: Record<string, string> = {
  CornflowerBlue: "#41B0E4",
  SeaGreen: "#3FBC9D",
  Orchid: "#AF72B0",
  WildStrawberry: "#EE2967",
}

/* Macros definidas en docs/assets/javascripts/mathjax.js */
const MACROS = {
  "\\fwd": "{\\color{#0ea5e9}{#1}}",
  "\\prm": "{\\color{#10b981}{#1}}",
  "\\bwd": "{\\color{#f43f5e}{#1}}",
  "\\acc": "{\\color{#a855f7}{#1}}",
  "\\loss": "\\mathcal{L}",
  "\\ReLU": "\\operatorname{ReLU}",
}

/* Íconos de Material/Octicons usados en las tarjetas: se sustituyen por glifos sencillos. */
const ICONS: Record<string, string> = {
  "material-math-integral": "∫",
  "material-code-braces": "{ }",
  "material-lightbulb-on-outline": "✦",
  "material-book-open-page-variant": "❡",
  "material-chart-bell-curve-cumulative": "∿",
  "material-sigma": "Σ",
  "material-sine-wave": "∼",
  "material-city-variant-outline": "▥",
  "octicons-arrow-right-24": "→",
}

function texToHtml(tex: string, display: boolean) {
  const src = tex.replace(/\\(textcolor|color)\{([A-Za-z]+)\}/g, (m, cmd: string, name: string) =>
    NAMED_COLORS[name] ? "\\" + cmd + "{" + NAMED_COLORS[name] + "}" : m,
  )
  return katex.renderToString(src, { displayMode: display, throwOnError: false, strict: "ignore", macros: { ...MACROS } })
}

const slugify = (s: string) =>
  s
    .replace(/<[^>]+>/g, "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")

const dedent = (lines: string[], n: number) => lines.map((l) => (l.slice(0, n).trim() === "" ? l.slice(n) : l.trimStart()))

export function renderMkdocs(markdown: string, assetBase: string): Rendered {
  const math: string[] = []
  const blocks: string[] = []
  const toc: TocItem[] = []
  const used = new Set<string>()

  const marked = new Marked({ gfm: true })
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens)
        let id = slugify(inner.replace(/MKMATH\d+END/g, "")) || "seccion"
        while (used.has(id)) id += "-1"
        used.add(id)
        if (depth === 2 || depth === 3) toc.push({ id, level: depth, html: inner })
        return "<h" + depth + ' id="' + id + '">' + inner + "</h" + depth + ">\n"
      },
    },
  })

  // 1. Proteger las fórmulas (fuera de código) para que Markdown no toque _, *, \\ ni |
  let text = markdown.replace(/(`[^`\n]*`)|\$\$([\s\S]+?)\$\$|\$([^\s$](?:[^$\n]*?[^\s\\$])?)\$/g, (m, code, disp, inl) => {
    if (code) return m
    math.push(disp !== undefined ? texToHtml(disp.trim(), true) : texToHtml(inl, false))
    return "MKMATH" + (math.length - 1) + "END"
  })

  // 2. Íconos
  text = text.replace(/:((?:material|octicons)-[a-z0-9-]+):/g, (m, name: string) =>
    ICONS[name] ? '<span class="mk-icon" aria-hidden="true">' + ICONS[name] + "</span>" : m,
  )

  // 3. Admoniciones y pestañas (recursivo sobre su contenido sangrado)
  const ADM = /^(!!!|\?\?\?\+?)\s+([\w-]+)(?:\s+"([^"]*)")?\s*$/
  const TAB = /^===(\+?)\s+"([^"]*)"\s*$/
  const takeBody = (lines: string[], from: number) => {
    let j = from
    while (j < lines.length && (lines[j].trim() === "" || /^ {4}/.test(lines[j]))) j++
    let end = j
    while (end > from && lines[end - 1].trim() === "") end--
    return { body: dedent(lines.slice(from, end), 4).join("\n"), next: end }
  }
  const renderPart = (md: string): string => marked.parse(processBlocks(md), { async: false }) as string
  function processBlocks(md: string): string {
    const lines = md.split("\n")
    const out: string[] = []
    for (let i = 0; i < lines.length; ) {
      const a = ADM.exec(lines[i])
      if (a) {
        const { body, next } = takeBody(lines, i + 1)
        const kind = a[2].toLowerCase()
        const title = a[3] ?? kind.charAt(0).toUpperCase() + kind.slice(1)
        const titleHtml = marked.parseInline(title, { async: false }) as string
        const inner = renderPart(body)
        const html =
          a[1] === "!!!"
            ? '<div class="mk-adm mk-adm-' + kind + '"><p class="mk-adm-title">' + titleHtml + "</p>" + inner + "</div>"
            : "<details class=\"mk-adm mk-adm-" + kind + '"' + (a[1] === "???+" ? " open" : "") + "><summary class=\"mk-adm-title\">" + titleHtml + "</summary>" + inner + "</details>"
        blocks.push(html)
        out.push("", "MKBLOCK" + (blocks.length - 1) + "END", "")
        i = next
        continue
      }
      if (TAB.test(lines[i])) {
        const tabs: { label: string; html: string }[] = []
        while (i < lines.length) {
          const t = TAB.exec(lines[i])
          if (!t) break
          const { body, next } = takeBody(lines, i + 1)
          tabs.push({ label: marked.parseInline(t[2], { async: false }) as string, html: renderPart(body) })
          i = next
          while (i < lines.length && lines[i].trim() === "" && TAB.test(lines[i + 1] ?? "")) i++
        }
        blocks.push(
          '<div class="mk-tabs"><div class="mk-tabs-labels" role="tablist">' +
            tabs.map((t, k) => '<button type="button" role="tab" class="mk-tab' + (k === 0 ? " is-active" : "") + '" data-tab="' + k + '">' + t.label + "</button>").join("") +
            "</div>" +
            tabs.map((t, k) => '<div class="mk-tab-panel' + (k === 0 ? " is-active" : "") + '" role="tabpanel">' + t.html + "</div>").join("") +
            "</div>",
        )
        out.push("", "MKBLOCK" + (blocks.length - 1) + "END", "")
        continue
      }
      out.push(lines[i])
      i++
    }
    return out.join("\n")
  }

  let html = renderPart(text)

  // 4. Volver a poner bloques y fórmulas
  const restoreBlocks = (s: string): string =>
    s.replace(/(?:<p>)?MKBLOCK(\d+)END(?:<\/p>)?/g, (_m, k: string) => restoreBlocks(blocks[Number(k)]))
  const restoreMath = (s: string) => s.replace(/MKMATH(\d+)END/g, (_m, k: string) => math[Number(k)])
  html = restoreMath(restoreBlocks(html))

  // 5. Rutas de interactivos, figuras y videos -> carpeta pública de la clase
  html = html.replace(/(src|href)="(?:\.\.\/)*(interactivos|assets)\//g, (_m, attr: string, dir: string) => attr + '="' + assetBase + "/" + dir + "/")
  // enlaces externos en pestaña nueva
  html = html.replace(/<a href="(https?:[^"]*)"/g, '<a href="$1" target="_blank" rel="noopener noreferrer"')
  // atributos propios de MkDocs que no sirven en el navegador
  html = html.replace(/\s(?:markdown|mardown)="[^"]*"|\smarkdown(?=[\s>])/g, "")

  // el contenido de admoniciones y pestañas se procesa antes que la página: ordenar el índice por posición
  const at = (t: TocItem) => html.indexOf(' id="' + t.id + '"')
  toc.sort((x, y) => at(x) - at(y))
  return { html, toc: toc.map((t) => ({ ...t, html: restoreMath(t.html) })) }
}
