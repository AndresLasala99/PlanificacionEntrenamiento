import { useEffect } from "react"
import { IconoCerrar } from "../comun/Iconos.jsx"

// Panel que sube desde abajo (cómodo con el pulgar en celular / tablet).
const HojaInferior = ({ titulo, onCerrar, children }) => {
  useEffect(() => {
    const alTeclear = (e) => e.key === "Escape" && onCerrar()
    document.addEventListener("keydown", alTeclear)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", alTeclear)
      document.body.style.overflow = ""
    }
  }, [onCerrar])

  return (
    <div className="hoja" role="dialog" aria-modal="true" aria-label={titulo}>
      <div className="hoja__fondo" onClick={onCerrar} />
      <div className="hoja__panel">
        <div className="hoja__agarre" />
        <header className="hoja__cabecera">
          <h2>{titulo}</h2>
          <button type="button" className="boton-icono" onClick={onCerrar} aria-label="Cerrar">
            <IconoCerrar size={22} />
          </button>
        </header>
        <div className="hoja__cuerpo">{children}</div>
      </div>
    </div>
  )
}

export default HojaInferior
