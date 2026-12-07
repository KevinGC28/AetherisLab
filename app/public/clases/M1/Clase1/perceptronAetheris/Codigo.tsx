import * as React from "react"

/* Editor de Python pequeño. El borrador se guarda en la pestaña del navegador. */
export function useBorrador(clave: string, inicial: string) {
  const [texto, setTexto] = React.useState(() => sessionStorage.getItem("aetheris:act:" + clave) ?? inicial)
  React.useEffect(() => sessionStorage.setItem("aetheris:act:" + clave, texto), [clave, texto])
  return [texto, setTexto] as const
}

export default function Codigo({ valor, onChange, onEjecutar, etiqueta }: { valor: string; onChange: (v: string) => void; onEjecutar: () => void; etiqueta: string }) {
  return (
    <textarea
      className="pl-mini"
      aria-label={etiqueta}
      spellCheck={false}
      wrap="off"
      rows={Math.max(6, valor.split("\n").length + 1)}
      value={valor}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Tab" && !e.shiftKey) {
          e.preventDefault()
          document.execCommand("insertText", false, "    ")
        }
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
          e.preventDefault()
          onEjecutar()
        }
      }}
    />
  )
}
