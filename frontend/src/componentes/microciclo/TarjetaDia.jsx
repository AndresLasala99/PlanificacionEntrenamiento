import { fechaLarga } from "../../utils/fechas.js"
import { nombreTurno } from "../calendario/reglasDia.js"
import { nivelCarga, nombreTipoDia } from "./tiposDia.js"

const TarjetaDia = ({ dia, onClick }) => {
  const esPartido = dia.etiqueta === "MD"
  const partido = dia.eventos.find((e) => e.tipo === "partido")
  const entrenamientos = dia.eventos.filter((e) => e.tipo === "entrenamiento")
  const valores = dia.plan ?? dia.sugerencia
  const esLibre = dia.esLibre || valores?.tipoDia === "libre"

  return (
    <button type="button" className={`dia${esPartido ? " dia--partido" : ""}${!dia.plan && dia.sugerencia ? " dia--sin-plan" : ""}`}
      onClick={onClick} disabled={esPartido}>
      <span className={`dia__md${esPartido ? " dia__md--partido" : ""}`}>{dia.etiqueta}</span>
      <span className="dia__cuerpo">
        <span className="dia__fecha">{fechaLarga(dia.fecha)}</span>

        {esPartido && partido && (
          <span className="dia__titulo">
            {partido.partido.condicion === "local" ? "vs" : "@"} {partido.partido.rival}
            {partido.hora && <span className="dia__detalle"> · {partido.hora}</span>}
          </span>
        )}

        {!esPartido && esLibre && <span className="dia__titulo">Día libre</span>}

        {!esPartido && !esLibre && valores && (
          <>
            <span className="dia__titulo">
              {nombreTipoDia(valores.tipoDia)}
              {!dia.plan && <span className="etiqueta-sugerido">Sugerido</span>}
            </span>
            <span className="dia__metricas">
              <span className="medidor" aria-label={`Carga ${valores.carga} de 10`}>
                <span className="medidor__relleno" style={{ width: `${valores.carga * 10}%` }} />
              </span>
              <span className="dia__detalle">
                {valores.carga}/10 {nivelCarga(valores.carga).toLowerCase()}
                {valores.duracion > 0 && ` · ${valores.duracion}'`}
              </span>
            </span>
            {valores.objetivos && <span className="dia__objetivos">{valores.objetivos}</span>}
          </>
        )}

        {!esPartido && !dia.esLibre && (
          <span className="dia__turnos">
            {entrenamientos.length === 0
              ? <span className="dia__aviso">Sin entrenamiento en el calendario</span>
              : entrenamientos.map((e) => (
                <span key={e._id} className="turno">
                  {nombreTurno(e.turno)}{e.hora && ` ${e.hora}`}{e.titulo && ` · ${e.titulo}`}
                </span>
              ))}
          </span>
        )}
      </span>
    </button>
  )
}

export default TarjetaDia
