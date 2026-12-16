import { useState } from "react"
import HojaInferior from "./HojaInferior.jsx"
import ChipEvento from "./ChipEvento.jsx"
import FormularioEvento from "./FormularioEvento.jsx"
import { opcionesDelDia } from "./reglasDia.js"
import { fechaLarga } from "../../utils/fechas.js"
import { IconoPelota, IconoSilbato, IconoDescanso } from "../comun/Iconos.jsx"

// Lo que se abre al tocar un día: qué hay cargado y botones para agregar.
// modo: { pantalla: "lista" } | { pantalla: "nuevo", tipo } | { pantalla: "editar", evento }
const PanelDia = ({ fecha, eventos, modoInicial, onCerrar }) => {
  const [modo, setModo] = useState(modoInicial ?? { pantalla: "lista" })
  const opciones = opcionesDelDia(eventos)
  const volver = () => setModo({ pantalla: "lista" })

  let subtitulo = null
  if (modo.pantalla === "nuevo") subtitulo = "Agregar"
  if (modo.pantalla === "editar") subtitulo = "Editar"

  return (
    <HojaInferior titulo={fechaLarga(fecha)} onCerrar={onCerrar}>
      {subtitulo && <p className="hoja__subtitulo">{subtitulo}</p>}

      {modo.pantalla === "lista" && (
        <>
          {eventos.length > 0 ? (
            <div className="panel__eventos">
              {eventos.map((e) => (
                <ChipEvento key={e._id} evento={e} onClick={() => setModo({ pantalla: "editar", evento: e })} />
              ))}
              <p className="panel__ayuda">Tocá una actividad para editarla.</p>
            </div>
          ) : (
            <p className="panel__vacio">No hay nada cargado este día.</p>
          )}

          <div className="panel__agregar">
            <button type="button" className="agregar agregar--entrenamiento" disabled={!opciones.entrenamiento}
              onClick={() => setModo({ pantalla: "nuevo", tipo: "entrenamiento" })}>
              <IconoSilbato size={26} />
              <span>Entrenamiento</span>
              {eventos.some((e) => e.tipo === "entrenamiento") && opciones.entrenamiento && <small>Doble turno</small>}
            </button>
            <button type="button" className="agregar agregar--partido" disabled={!opciones.partido}
              onClick={() => setModo({ pantalla: "nuevo", tipo: "partido" })}>
              <IconoPelota size={26} />
              <span>Partido</span>
            </button>
            <button type="button" className="agregar agregar--libre" disabled={!opciones.libre}
              onClick={() => setModo({ pantalla: "nuevo", tipo: "libre" })}>
              <IconoDescanso size={26} />
              <span>Día libre</span>
            </button>
          </div>
        </>
      )}

      {modo.pantalla !== "lista" && (
        <FormularioEvento
          key={modo.evento?._id ?? modo.tipo}
          fecha={fecha}
          eventosDelDia={eventos}
          evento={modo.evento}
          tipoInicial={modo.tipo}
          onListo={onCerrar}
          onCancelar={modoInicial ? onCerrar : volver}
        />
      )}
    </HojaInferior>
  )
}

export default PanelDia
