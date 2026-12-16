import { IconoPelota, IconoSilbato, IconoDescanso } from "../comun/Iconos.jsx"
import { nombreTurno } from "./reglasDia.js"

const ICONOS = { partido: IconoPelota, entrenamiento: IconoSilbato, libre: IconoDescanso }

// Tarjeta de un evento con su detalle (vista semanal y panel del día).
const ChipEvento = ({ evento, onClick }) => {
  const Icono = ICONOS[evento.tipo]
  let titulo, detalle
  if (evento.tipo === "partido") {
    titulo = `${evento.partido.condicion === "local" ? "vs" : "@"} ${evento.partido.rival}`
    detalle = [evento.partido.condicion === "local" ? "Local" : "Visitante", evento.partido.torneo, evento.hora].filter(Boolean).join(" · ")
  } else if (evento.tipo === "entrenamiento") {
    titulo = evento.titulo || "Entrenamiento"
    detalle = [nombreTurno(evento.turno), evento.hora].filter(Boolean).join(" · ")
  } else {
    titulo = "Día libre"
    detalle = ""
  }

  const Contenedor = onClick ? "button" : "div"
  return (
    <Contenedor type={onClick ? "button" : undefined} className={`chip chip--${evento.tipo}`} onClick={onClick}>
      <span className="chip__icono"><Icono size={18} /></span>
      <span className="chip__texto">
        <span className="chip__titulo">{titulo}</span>
        {detalle && <span className="chip__detalle">{detalle}</span>}
        {evento.notas && <span className="chip__notas">{evento.notas}</span>}
      </span>
    </Contenedor>
  )
}

export default ChipEvento
