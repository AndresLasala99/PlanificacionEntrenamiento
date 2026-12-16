import { useEffect, useMemo, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link, useNavigate } from "react-router"
import { toast } from "react-toastify"
import Encabezado from "../../componentes/layout/Encabezado.jsx"
import { IconoSesiones } from "../../componentes/comun/Iconos.jsx"
import { nombreTurno } from "../../componentes/calendario/reglasDia.js"
import { cargarEventos } from "../../features/eventos/eventos.slice.js"
import { cargarSesiones, crearSesion } from "../../features/sesiones/sesiones.slice.js"
import { fechaLarga, hoyISO, sumarDias } from "../../utils/fechas.js"

const SesionesPage = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const hoy = hoyISO()
  const desde = sumarDias(hoy, -7)
  const hasta = sumarDias(hoy, 21)
  const eventos = useSelector((s) => s.eventos.porId)
  const { lista: sesiones, cargando } = useSelector((s) => s.sesiones)
  const [creando, setCreando] = useState(null)
  const [verAnteriores, setVerAnteriores] = useState(false)

  useEffect(() => {
    dispatch(cargarEventos({ desde, hasta }))
    dispatch(cargarSesiones({ desde, hasta }))
  }, [dispatch, desde, hasta])

  // Un renglón por entrenamiento del calendario (y por sesión suelta si borraron el entrenamiento)
  const items = useMemo(() => {
    const mapa = new Map()
    for (const e of Object.values(eventos)) {
      if (e.tipo === "entrenamiento" && e.fecha >= desde && e.fecha <= hasta) mapa.set(`${e.fecha}|${e.turno}`, { fecha: e.fecha, turno: e.turno, evento: e })
    }
    for (const s of sesiones) {
      const clave = `${s.fecha}|${s.turno}`
      mapa.set(clave, { ...(mapa.get(clave) ?? { fecha: s.fecha, turno: s.turno }), sesion: s })
    }
    return [...mapa.values()].sort((a, b) => a.fecha.localeCompare(b.fecha) || a.turno.localeCompare(b.turno))
  }, [eventos, sesiones, desde, hasta])

  const abrir = async (item) => {
    if (item.sesion) return navigate(`/sesiones/${item.sesion._id}`)
    setCreando(`${item.fecha}|${item.turno}`)
    const r = await dispatch(crearSesion({ fecha: item.fecha, turno: item.turno, titulo: item.evento?.titulo ?? "" }))
    setCreando(null)
    if (r.error) return toast.error(r.payload)
    navigate(`/sesiones/${r.payload._id}`)
  }

  const proximos = items.filter((i) => i.fecha >= hoy)
  const anteriores = items.filter((i) => i.fecha < hoy).reverse()

  const Renglon = ({ item }) => {
    const s = item.sesion
    const cargandoEste = creando === `${item.fecha}|${item.turno}`
    return (
      <li>
        <button type="button" className={`renglon-sesion${s ? "" : " renglon-sesion--pendiente"}`} onClick={() => abrir(item)} disabled={Boolean(creando)}>
          <span className="renglon-sesion__fecha">
            <span>{fechaLarga(item.fecha).split(" ")[0].slice(0, 3)}</span>
            <b>{Number(item.fecha.slice(8))}</b>
          </span>
          <span className="renglon-sesion__info">
            <strong>{s?.titulo || item.evento?.titulo || "Entrenamiento"}</strong>
            <span>{[nombreTurno(item.turno), item.evento?.hora].filter(Boolean).join(" · ")}{item.fecha === hoy && " · Hoy"}</span>
            {s && s.ejercicios.length > 0 && <span className="renglon-sesion__ejercicios">{s.ejercicios.join(" · ")}</span>}
          </span>
          <span className="renglon-sesion__estado">
            {cargandoEste ? "Creando…" : s ? <><b>{s.duracion}'</b><small>{s.bloques} bloques</small></> : <span className="etiqueta-pendiente">Armar</span>}
          </span>
        </button>
      </li>
    )
  }

  return (
    <>
      <Encabezado titulo="Sesiones" subtitulo="Entrenamientos" />
      {!cargando && items.length === 0 ? (
        <section className="vacio">
          <div className="proximamente__icono"><IconoSesiones size={40} /></div>
          <h2>No hay entrenamientos cargados</h2>
          <p>Cargá los entrenamientos en el calendario y acá vas a poder armar cada sesión.</p>
          <Link to="/calendario" className="boton boton--primario boton--enlace">Ir al calendario</Link>
        </section>
      ) : (
        <>
          <h2 className="linea__titulo">Próximos</h2>
          {proximos.length ? <ul className="lista-sesiones">{proximos.map((i) => <Renglon key={`${i.fecha}${i.turno}`} item={i} />)}</ul>
            : <p className="panel__vacio">No hay entrenamientos en las próximas 3 semanas.</p>}
          {anteriores.length > 0 && (
            <>
              <button type="button" className="boton boton--chico ver-anteriores" onClick={() => setVerAnteriores((v) => !v)}>
                {verAnteriores ? "Ocultar anteriores" : `Ver la última semana (${anteriores.length})`}
              </button>
              {verAnteriores && <ul className="lista-sesiones">{anteriores.map((i) => <Renglon key={`${i.fecha}${i.turno}`} item={i} />)}</ul>}
            </>
          )}
        </>
      )}
    </>
  )
}

export default SesionesPage
