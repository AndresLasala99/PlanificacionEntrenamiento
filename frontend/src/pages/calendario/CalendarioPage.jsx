import { useEffect, useMemo, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { toast } from "react-toastify"
import Encabezado from "../../componentes/layout/Encabezado.jsx"
import VistaMensual from "../../componentes/calendario/VistaMensual.jsx"
import VistaSemanal from "../../componentes/calendario/VistaSemanal.jsx"
import PanelDia from "../../componentes/calendario/PanelDia.jsx"
import { IconoDerecha, IconoIzquierda } from "../../componentes/comun/Iconos.jsx"
import { agruparPorFecha, cargarEventos } from "../../features/eventos/eventos.slice.js"
import {
  diasDeGrillaMensual, diasDeSemana, hoyISO, sumarDias, sumarMeses, tituloMes, tituloSemana,
} from "../../utils/fechas.js"

const CalendarioPage = () => {
  const dispatch = useDispatch()
  const { porId, cargando, error } = useSelector((s) => s.eventos)
  const eventosPorFecha = useMemo(() => agruparPorFecha(porId), [porId])

  const [vista, setVista] = useState(() => localStorage.getItem("vistaCalendario") || "mes")
  const [referencia, setReferencia] = useState(hoyISO)
  const [panel, setPanel] = useState(null) // { fecha, modoInicial }

  // Rango visible -> se piden los eventos de ese rango
  const [desde, hasta] = useMemo(() => {
    const dias = vista === "mes" ? diasDeGrillaMensual(referencia) : diasDeSemana(referencia)
    return [dias[0], dias[dias.length - 1]]
  }, [vista, referencia])

  useEffect(() => {
    dispatch(cargarEventos({ desde, hasta }))
  }, [dispatch, desde, hasta])

  useEffect(() => {
    if (error) toast.error(error, { toastId: "error-calendario" })
  }, [error])

  const cambiarVista = (v) => {
    setVista(v)
    localStorage.setItem("vistaCalendario", v)
  }
  const mover = (paso) =>
    setReferencia((r) => (vista === "mes" ? sumarMeses(r, paso) : sumarDias(r, 7 * paso)))

  // Deslizar el dedo para cambiar de mes / semana
  const toqueInicial = useRef(null)
  const alEmpezarToque = (e) => { toqueInicial.current = e.touches[0] }
  const alTerminarToque = (e) => {
    const inicio = toqueInicial.current
    if (!inicio || panel) return
    const fin = e.changedTouches[0]
    const dx = fin.clientX - inicio.clientX
    const dy = fin.clientY - inicio.clientY
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) mover(dx < 0 ? 1 : -1)
    toqueInicial.current = null
  }

  return (
    <>
      <Encabezado titulo="Calendario" subtitulo="Primera división">
        <div className="segmentado segmentado--compacto" role="radiogroup" aria-label="Vista">
          {[["mes", "Mes"], ["semana", "Semana"]].map(([v, n]) => (
            <button key={v} type="button" role="radio" aria-checked={vista === v}
              className={`segmentado__opcion${vista === v ? " segmentado__opcion--activa" : ""}`}
              onClick={() => cambiarVista(v)}>{n}</button>
          ))}
        </div>
      </Encabezado>

      <div className="navegador">
        <button type="button" className="boton-icono" onClick={() => mover(-1)} aria-label="Anterior">
          <IconoIzquierda />
        </button>
        <h2 className="navegador__titulo">
          {vista === "mes" ? tituloMes(referencia) : tituloSemana(referencia)}
          {cargando && <span className="navegador__cargando" aria-label="Cargando" />}
        </h2>
        <button type="button" className="boton-icono" onClick={() => mover(1)} aria-label="Siguiente">
          <IconoDerecha />
        </button>
        <button type="button" className="boton boton--chico" onClick={() => setReferencia(hoyISO())}>Hoy</button>
      </div>

      <section onTouchStart={alEmpezarToque} onTouchEnd={alTerminarToque}>
        {vista === "mes" ? (
          <VistaMensual referencia={referencia} eventosPorFecha={eventosPorFecha}
            onElegirDia={(fecha) => setPanel({ fecha })} />
        ) : (
          <VistaSemanal referencia={referencia} eventosPorFecha={eventosPorFecha}
            onElegirDia={(fecha) => setPanel({ fecha })}
            onEditarEvento={(fecha, evento) => setPanel({ fecha, modoInicial: { pantalla: "editar", evento } })} />
        )}
      </section>

      <ul className="leyenda" aria-label="Referencias">
        <li><span className="punto punto--entrenamiento" /> Entrenamiento</li>
        <li><span className="punto punto--partido" /> Partido</li>
        <li><span className="punto punto--libre" /> Libre</li>
      </ul>

      {panel && (
        <PanelDia fecha={panel.fecha} eventos={eventosPorFecha[panel.fecha] || []}
          modoInicial={panel.modoInicial} onCerrar={() => setPanel(null)} />
      )}
    </>
  )
}

export default CalendarioPage
