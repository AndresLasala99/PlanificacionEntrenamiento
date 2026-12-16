import { DIAS_LARGOS, diasDeSemana, hoyISO, numeroDia } from "../../utils/fechas.js"
import ChipEvento from "./ChipEvento.jsx"
import { IconoMas } from "../comun/Iconos.jsx"

const VistaSemanal = ({ referencia, eventosPorFecha, onElegirDia, onEditarEvento }) => {
  const hoy = hoyISO()
  return (
    <ol className="semana">
      {diasDeSemana(referencia).map((dia, i) => {
        const eventos = eventosPorFecha[dia] || []
        return (
          <li key={dia} className={`semana__dia${dia === hoy ? " semana__dia--hoy" : ""}`}>
            <button type="button" className="semana__fecha" onClick={() => onElegirDia(dia)}>
              <span className="semana__nombre">{DIAS_LARGOS[i].slice(0, 3)}</span>
              <span className="semana__numero">{numeroDia(dia)}</span>
            </button>
            <div className="semana__eventos">
              {eventos.map((e) => (
                <ChipEvento key={e._id} evento={e} onClick={() => onEditarEvento(dia, e)} />
              ))}
              {eventos.length === 0 && (
                <button type="button" className="semana__vacio" onClick={() => onElegirDia(dia)}>
                  <IconoMas size={16} /> Agregar
                </button>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export default VistaSemanal
