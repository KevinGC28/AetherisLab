import * as React from "react"
import { probarCodigo } from "./python"
import { CODIGO_ORIGINAL, ID_SESION } from "./sesionCodigo"

type Props = {
  codigo: string | null
  onGuardar: (codigo: string | null) => void
  onCerrar: () => void
}

export default function Editor({ codigo, onGuardar, onCerrar }: Props) {
  const [texto, setTexto] = React.useState(codigo ?? CODIGO_ORIGINAL)
  const [estado, setEstado] = React.useState<{ probando?: boolean; error?: string }>({})
  const numeros = React.useRef<HTMLPreElement>(null)
  const vivo = React.useRef(true)
  React.useEffect(() => {
    vivo.current = true
    return () => void (vivo.current = false)
  }, [])

  const guardar = async () => {
    // sin cambios respecto al original no hace falta Python
    if (texto === CODIGO_ORIGINAL) return onGuardar(null)
    setEstado({ probando: true })
    try {
      await probarCodigo(texto)
      if (vivo.current) onGuardar(texto)
    } catch (e) {
      if (vivo.current) setEstado({ error: (e as Error).message })
    }
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault()
      document.execCommand("insertText", false, "    ") // conserva el deshacer
    }
    if (e.key === "s" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      guardar()
    }
  }

  return (
    <div className="pl-editor" role="dialog" aria-label="Editar perceptrón">
      <header>
        <div>
          <h2>Editar perceptrón</h2>
          <p className="pl-lectura">
            Python + NumPy. Tus cambios son temporales y solo tuyos (sesión <code>{ID_SESION}</code>): se pierden al cerrar la pestaña.
          </p>
        </div>
        <button type="button" onClick={onCerrar}>
          Volver
        </button>
      </header>
      <div className="pl-codigo">
        <pre ref={numeros} aria-hidden="true">
          {texto.split("\n").map((_, i) => i + 1).join("\n")}
        </pre>
        <textarea
          autoFocus
          aria-label="Código de la clase PerceptronVectorizado"
          spellCheck={false}
          wrap="off"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value)
            setEstado({})
          }}
          onKeyDown={onKeyDown}
          onScroll={(e) => (numeros.current!.scrollTop = e.currentTarget.scrollTop)}
        />
      </div>
      {estado.error ? (
        <pre className="pl-aviso is-no pl-error" role="alert">
          {estado.error}
        </pre>
      ) : null}
      <footer>
        <p className="pl-lectura">
          Conserva <code>PerceptronVectorizado</code>, <code>fit</code>, <code>predict</code>, <code>weights</code> y <code>bias</code>. La primera vez se descarga
          Python (unos segundos).
        </p>
        <button
          type="button"
          onClick={() => {
            setTexto(CODIGO_ORIGINAL)
            setEstado({})
            onGuardar(null)
          }}
        >
          Restaurar original
        </button>
        <button type="button" className="pl-primario" onClick={guardar} disabled={estado.probando}>
          {estado.probando ? "Probando…" : "Guardar y usar"}
        </button>
      </footer>
    </div>
  )
}
