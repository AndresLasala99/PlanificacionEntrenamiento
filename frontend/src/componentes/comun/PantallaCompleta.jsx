import { useEffect } from "react"

// Pantalla que tapa todo (para editar un ejercicio o un bloque con espacio de sobra).
const PantallaCompleta = ({ titulo, onCancelar, onGuardar, guardando, textoGuardar = "Guardar", children }) => {
  useEffect(() => {
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = "" }
  }, [])
  return (
    <div className="pantalla" role="dialog" aria-modal="true" aria-label={titulo}>
      <header className="pantalla__barra">
        <button type="button" className="boton boton--chico" onClick={onCancelar}>Cancelar</button>
        <h2>{titulo}</h2>
        {onGuardar ? (
          <button type="button" className="boton boton--chico boton--primario" onClick={onGuardar} disabled={guardando}>
            {guardando ? "Guardando…" : textoGuardar}
          </button>
        ) : <span />}
      </header>
      <div className="pantalla__cuerpo">{children}</div>
    </div>
  )
}

export default PantallaCompleta
