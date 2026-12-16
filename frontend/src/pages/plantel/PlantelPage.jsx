import { useEffect, useMemo, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link, useNavigate } from "react-router"
import { toast } from "react-toastify"
import Encabezado from "../../componentes/layout/Encabezado.jsx"
import HojaInferior from "../../componentes/calendario/HojaInferior.jsx"
import FormularioJugador from "../../componentes/plantel/FormularioJugador.jsx"
import { IconoMas, IconoPlantel } from "../../componentes/comun/Iconos.jsx"
import { cargarPlantel } from "../../features/plantel/plantel.slice.js"
import { edad, ESTADOS, LINEAS, nombreCompleto, nombreEstado, textoPierna } from "../../componentes/plantel/datosPlantel.js"

const PlantelPage = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { lista, cargada, cargando, error } = useSelector((s) => s.plantel)
  const [filtro, setFiltro] = useState("todos")
  const [creando, setCreando] = useState(false)

  useEffect(() => { dispatch(cargarPlantel()) }, [dispatch])
  useEffect(() => { if (error) toast.error(error, { toastId: "error-plantel" }) }, [error])

  const cuenta = useMemo(() => Object.fromEntries(ESTADOS.map((e) => [e.valor, lista.filter((j) => j.estado === e.valor).length])), [lista])
  const visibles = filtro === "todos" ? lista : lista.filter((j) => j.estado === filtro)

  return (
    <>
      <Encabezado titulo="Plantel" subtitulo="Primera división">
        <Link to="/plantel/importar" className="boton boton--chico boton--enlace">Importar</Link>
      </Encabezado>

      {cargada && lista.length === 0 ? (
        <section className="vacio">
          <div className="proximamente__icono"><IconoPlantel size={40} /></div>
          <h2>Todavía no hay jugadores</h2>
          <p>Importalos desde la plantilla de Excel o agregalos de a uno.</p>
          <div className="fila fila--centrada">
            <button type="button" className="boton boton--secundario" onClick={() => setCreando(true)}>Agregar jugador</button>
            <Link to="/plantel/importar" className="boton boton--primario boton--enlace">Importar Excel</Link>
          </div>
        </section>
      ) : (
        <>
          <div className="filtros" role="radiogroup" aria-label="Filtrar por estado">
            <button type="button" role="radio" aria-checked={filtro === "todos"} className={`filtro${filtro === "todos" ? " filtro--activo" : ""}`} onClick={() => setFiltro("todos")}>
              Todos <b>{lista.length}</b>
            </button>
            {ESTADOS.map((e) => (
              <button key={e.valor} type="button" role="radio" aria-checked={filtro === e.valor}
                className={`filtro filtro--${e.valor}${filtro === e.valor ? " filtro--activo" : ""}`} onClick={() => setFiltro(e.valor)}>
                <span className={`punto-estado punto-estado--${e.valor}`} /> {e.nombre} <b>{cuenta[e.valor]}</b>
              </button>
            ))}
          </div>

          {cargando && !cargada && <p className="cargando-texto">Cargando…</p>}

          {LINEAS.map((linea) => {
            const jugadores = visibles.filter((j) => linea.posiciones.includes(j.posicion ?? ""))
            if (!jugadores.length) return null
            return (
              <section key={linea.nombre} className="linea">
                <h2 className="linea__titulo">{linea.nombre} <span>{jugadores.length}</span></h2>
                <ul className="jugadores">
                  {jugadores.map((j) => (
                    <li key={j._id}>
                      <button type="button" className="jugador" onClick={() => navigate(`/plantel/${j._id}`)}>
                        <span className="jugador__dorsal">{j.dorsal}</span>
                        <span className="jugador__info">
                          <span className="jugador__nombre">{nombreCompleto(j)}</span>
                          <span className="jugador__detalle">
                            {[j.posicion, edad(j.fechaNacimiento) !== null && `${edad(j.fechaNacimiento)} años`, textoPierna(j.piernaHabil)].filter(Boolean).join(" · ")}
                          </span>
                          {j.lesionActiva && <span className="jugador__lesion">{j.lesionActiva.nombre}</span>}
                        </span>
                        <span className="jugador__lado">
                          <span className={`estado estado--${j.estado}`}>{nombreEstado(j.estado)}</span>
                          <span className="jugador__minutos">{j.minutosTotales.toLocaleString("es-UY")}' · {j.partidos} PJ</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
          {cargada && visibles.length === 0 && <p className="cargando-texto">No hay jugadores con ese estado.</p>}
        </>
      )}

      <div className="espacio-fab" />
      <button type="button" className="boton-flotante" onClick={() => setCreando(true)} aria-label="Agregar jugador">
        <IconoMas size={26} />
      </button>

      {creando && (
        <HojaInferior titulo="Nuevo jugador" onCerrar={() => setCreando(false)}>
          <FormularioJugador onListo={() => setCreando(false)} />
        </HojaInferior>
      )}
    </>
  )
}

export default PlantelPage
