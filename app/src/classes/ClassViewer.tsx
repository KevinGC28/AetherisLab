import * as React from "react"
import "katex/dist/katex.min.css"
import "./class-viewer.css"
import { renderMkdocs } from "./renderMkdocs"
import type { ClassDef, NavItem } from "./registry"

type Props = {
  def: ClassDef
  page: string
  onNavigate: (page: string) => void
  onClose: () => void
}

/* Resuelve un enlace relativo de un .md respecto a la página actual: "../tarea.md#x" -> { page: "tarea.md", hash: "x" } */
function resolveLink(href: string, current: string) {
  const u = new URL(href, "https://clase.local/" + current)
  return { page: decodeURIComponent(u.pathname.slice(1)), hash: decodeURIComponent(u.hash.slice(1)) }
}

const flatPages = (items: NavItem[]): NavItem[] => items.flatMap((it) => (it.children ? flatPages(it.children) : [it]))

export default function ClassViewer({ def, page, onNavigate, onClose }: Props) {
  const current = def.pages[page] !== undefined ? page : "index.md"
  const rendered = React.useMemo(() => renderMkdocs(def.pages[current], def.assetBase), [def, current])
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const [menu, setMenu] = React.useState(false)
  const pendingHash = React.useRef("")

  // cerrar con Escape y bloquear el scroll de la página de fondo
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  // al cambiar de página: arriba (o al ancla pedida) y arrancar los videos
  React.useLayoutEffect(() => {
    const sc = scrollRef.current
    if (!sc) return
    const target = pendingHash.current ? document.getElementById(pendingHash.current) : null
    pendingHash.current = ""
    if (target) target.scrollIntoView()
    else sc.scrollTop = 0
    bodyRef.current?.querySelectorAll("video").forEach((v) => {
      v.muted = true
      v.play().catch(() => {})
    })
  }, [rendered])

  // los interactivos crecen hasta su contenido para que no queden cortados (son del mismo origen)
  React.useEffect(() => {
    const observers: ResizeObserver[] = []
    const frames = Array.from(bodyRef.current?.querySelectorAll<HTMLIFrameElement>("iframe.interactive-frame") ?? [])
    const fit = (f: HTMLIFrameElement) => {
      const doc = f.contentDocument
      if (!doc?.body) return
      const min = Number(f.getAttribute("height")) || 0
      const h = Math.max(min, Math.ceil(doc.documentElement.scrollHeight))
      if (Math.abs(f.offsetHeight - h) > 2) f.style.height = h + "px"
    }
    const onLoad = (e: Event) => {
      const f = e.currentTarget as HTMLIFrameElement
      fit(f)
      const body = f.contentDocument?.body
      if (body) {
        const ro = new ResizeObserver(() => fit(f))
        ro.observe(body)
        observers.push(ro)
      }
    }
    frames.forEach((f) => f.addEventListener("load", onLoad))
    return () => {
      frames.forEach((f) => f.removeEventListener("load", onLoad))
      observers.forEach((o) => o.disconnect())
    }
  }, [rendered])

  const go = (p: string, hash = "") => {
    setMenu(false)
    if (p === current) {
      if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" })
      else scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" })
      return
    }
    pendingHash.current = hash
    onNavigate(p)
  }

  // enlaces internos entre páginas de la clase, anclas y pestañas
  const onContentClick = (e: React.MouseEvent) => {
    const el = e.target as HTMLElement
    const tab = el.closest<HTMLButtonElement>(".mk-tab")
    if (tab) {
      const set = tab.closest(".mk-tabs")!
      const k = Number(tab.dataset.tab)
      set.querySelectorAll(":scope > .mk-tabs-labels > .mk-tab").forEach((b, i) => b.classList.toggle("is-active", i === k))
      set.querySelectorAll(":scope > .mk-tab-panel").forEach((p, i) => p.classList.toggle("is-active", i === k))
      return
    }
    const a = el.closest<HTMLAnchorElement>("a")
    if (!a) return
    const href = a.getAttribute("href") || ""
    if (/^[a-z]+:/i.test(href)) {
      a.target = "_blank"
      a.rel = "noopener noreferrer"
      return
    }
    e.preventDefault()
    if (href.startsWith("#")) {
      document.getElementById(decodeURIComponent(href.slice(1)))?.scrollIntoView({ behavior: "smooth" })
      return
    }
    const { page: p, hash } = resolveLink(href, current)
    if (def.pages[p] !== undefined) go(p, hash)
  }

  const order = flatPages(def.nav)
  const idx = order.findIndex((it) => it.page === current)
  const prev = idx > 0 ? order[idx - 1] : null
  const next = idx >= 0 && idx < order.length - 1 ? order[idx + 1] : null

  const renderNav = (items: NavItem[]) => (
    <ul>
      {items.map((it) =>
        it.children ? (
          <li key={it.label} className="cv-nav-group">
            <span>{it.label}</span>
            {renderNav(it.children)}
          </li>
        ) : (
          <li key={it.page}>
            <button type="button" className={it.page === current ? "is-active" : ""} aria-current={it.page === current ? "page" : undefined} onClick={() => go(it.page!)}>
              {it.label}
            </button>
          </li>
        ),
      )}
    </ul>
  )

  return (
    <div className="cv-root" role="dialog" aria-modal="true" aria-label={"Módulo " + def.module + " · Clase " + def.number}>
      <header className="cv-top">
        <button type="button" className="cv-menu-btn" onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-label="Menú de la clase">
          ☰
        </button>
        <div className="cv-crumb">
          <span className="cv-crumb-mod">Módulo {def.module}</span>
          <span className="cv-crumb-sep">/</span>
          <span>
            Clase {def.number} · {def.title}
          </span>
        </div>
        <button type="button" className="cv-close" onClick={onClose}>
          Cerrar <kbd>Esc</kbd>
        </button>
      </header>
      <div className="cv-scroll" ref={scrollRef}>
        <div className="cv-layout">
          <nav className={"cv-nav" + (menu ? " is-open" : "")} aria-label="Páginas de la clase">
            {renderNav(def.nav)}
          </nav>
          <main className="cv-main">
            <article className="cv-typeset" ref={bodyRef} onClick={onContentClick} dangerouslySetInnerHTML={{ __html: rendered.html }} />
            <footer className="cv-pager">
              {prev ? (
                <button type="button" onClick={() => go(prev.page!)}>
                  <small>Anterior</small>← {prev.label}
                </button>
              ) : (
                <span />
              )}
              {next ? (
                <button type="button" className="cv-next" onClick={() => go(next.page!)}>
                  <small>Siguiente</small>
                  {next.label} →
                </button>
              ) : null}
            </footer>
          </main>
          {rendered.toc.length > 1 ? (
            <aside className="cv-toc" aria-label="En esta página">
              <p>En esta página</p>
              <ul>
                {rendered.toc.map((t) => (
                  <li key={t.id} className={"cv-toc-l" + t.level}>
                    <a
                      href={"#" + t.id}
                      onClick={(e) => {
                        e.preventDefault()
                        document.getElementById(t.id)?.scrollIntoView({ behavior: "smooth" })
                      }}
                      dangerouslySetInnerHTML={{ __html: t.html }}
                    />
                  </li>
                ))}
              </ul>
            </aside>
          ) : null}
        </div>
      </div>
    </div>
  )
}
