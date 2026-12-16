import { DIAS_CORTOS, diasDeGrillaMensual, hoyISO, mismoMes, numeroDia } from "../../utils/fechas.js"
import { etiquetaCorta } from "./reglasDia.js"

const VistaMensual = ({ referencia, eventosPorFecha, onElegirDia }) => {
  const dias = diasDeGrillaMensual(referencia)
  const hoy = hoyISO()

  return (
    <div className="mes">
      <div className="mes__cabecera">
        {DIAS_CORTOS.map((d) => <span key={d}>{d}</span>)}
      </div>
      <div className="mes__grilla">
        {dias.map((dia) => {
          const eventos = eventosPorFecha[dia] || []
          const clases = ["mes__dia"]
          if (!mismoMes(dia, referencia)) clases.push("mes__dia--fuera")
          if (dia === hoy) clases.push("mes__dia--hoy")
          if (eventos.some((e) => e.tipo === "partido")) clases.push("mes__dia--partido")
          if (eventos.some((e) => e.tipo === "libre")) clases.push("mes__dia--libre")
          return (
            <button key={dia} type="button" className={clases.join(" ")} onClick={() => onElegirDia(dia)}
              aria-label={`Día ${numeroDia(dia)}, ${eventos.length} actividades`}>
              <span className="mes__numero">{numeroDia(dia)}</span>
              <span className="mes__eventos">
                {eventos.map((e) => (
                  <span key={e._id} className={`mini mini--${e.tipo}`}>{etiquetaCorta(e)}</span>
                ))}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default VistaMensual
