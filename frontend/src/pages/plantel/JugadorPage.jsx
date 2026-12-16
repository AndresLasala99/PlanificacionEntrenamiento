import { useEffect, useMemo, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link, useParams } from "react-router"
import { toast } from "react-toastify"
import HojaInferior from "../../componentes/calendario/HojaInferior.jsx"
import Segmentado from "../../componentes/comun/Segmentado.jsx"
import FormularioJugador from "../../componentes/plantel/FormularioJugador.jsx"
import FormularioLesion from "../../componentes/plantel/FormularioLesion.jsx"
import { IconoIzquierda, IconoMas } from "../../componentes/comun/Iconos.jsx"
import { actualizarJugador, cargarJugador } from "../../features/plantel/plantel.slice.js"
import { edad, ESTADOS, fechaCorta, nombreCompleto, textoPierna } from "../../componentes/plantel/datosPlantel.js"
import { hoyISO } from "../../utils/fechas.js"

const JugadorPage = () => {
  const { id } = useParams()
  const dispatch = useDispatch()
  const jugador = useSelector((s) => s.plantel.detalle[id])
  const [hoja, setHoja] = useState(null) // { tipo: "datos" } | { tipo: "lesion", lesion? }
  const [noExiste, setNoExiste] = useState(false)

  useEffect(() => {
    dispatch(cargarJugador(id)).then((r) => r.error && setNoExiste(true))
  }, [dispatch, id])

  const porTorneo = useMemo(() => {
    if (!jugador) return []
    const mapa = {}
    for (const m of jugador.minutos) {
      const t = (mapa[m.torneo || "Sin torneo"] ||= { torneo: m.torneo || "Sin torneo", partidos: 0, minutos: 0, titular: 0 })
      t.partidos++; t.minutos += m.minutos; if (m.titular) t.titular++
    }
    return Object.values(mapa).sort((a, b) => b.minutos - a.minutos)
  }, [jugador])

  if (noExiste) return <section className="vacio"><h2>No se encontró el jugador</h2><Link to="/plantel">Volver al plantel</Link></section>
  if (!jugador) return <p className="cargando-texto">Cargando…</p>

  const cambiarEstado = async (estado) => {
    const r = await dispatch(actualizarJugador({ id, cambios: { estado } }))
    if (r.error) toast.error(r.payload)
  }

  const totalMin = jugador.minutos.reduce((s, m) => s + m.minutos, 0)
  const titular = jugador.minutos.filter((m) => m.titular).length
  const maxTorneo = Math.max(1, ...porTorneo.map((t) => t.minutos))
  const hoy = hoyISO()
  const activa = jugador.lesiones.find((l) => !l.altaReal && l.inicio <= hoy)
  const años = edad(jugador.fechaNacimiento)

  return (
    <>
      <div className="volver">
        <Link to="/plantel" className="boton-icono" aria-label="Volver al plantel"><IconoIzquierda /></Link>
        <span>Plantel</span>
      </div>

      <section className="ficha">
        <span className="ficha__dorsal">{jugador.dorsal}</span>
        <div className="ficha__datos">
          <h1>{nombreCompleto(jugador)}</h1>
          <p>{[jugador.posicion || "Sin posición", años !== null && `${años} años`, textoPierna(jugador.piernaHabil)].filter(Boolean).join(" · ")}</p>
        </div>
        <button type="button" className="boton boton--chico" onClick={() => setHoja({ tipo: "datos" })}>Editar</button>
      </section>

      <Segmentado nombre="Estado" className="ficha__estado" valor={jugador.estado} onCambiar={cambiarEstado}
        opciones={ESTADOS.map((e) => ({ ...e, clase: `estado-opcion--${e.valor}` }))} />

      {activa && (
        <button type="button" className="alerta-lesion" onClick={() => setHoja({ tipo: "lesion", lesion: activa })}>
          <strong>Lesionado: {activa.nombre}</strong>
          <span>Desde {fechaCorta(activa.inicio)}{activa.altaEstimada && ` · alta estimada ${fechaCorta(activa.altaEstimada)}`}</span>
          <span className="alerta-lesion__accion">Tocá para darle el alta</span>
        </button>
      )}

      <section className="bloque">
        <h2 className="bloque__titulo">Minutos</h2>
        <div className="resumen">
          <div className="resumen__dato"><span className="resumen__valor">{totalMin.toLocaleString("es-UY")}<small>'</small></span><span className="resumen__rotulo">minutos</span></div>
          <div className="resumen__dato"><span className="resumen__valor">{jugador.minutos.length}</span><span className="resumen__rotulo">partidos</span></div>
          <div className="resumen__dato"><span className="resumen__valor">{titular}</span><span className="resumen__rotulo">de titular</span></div>
        </div>

        {porTorneo.length > 1 && (
          <ul className="barras-torneo">
            {porTorneo.map((t) => (
              <li key={t.torneo}>
                <span className="barras-torneo__nombre">{t.torneo}</span>
                <span className="barras-torneo__pista"><span style={{ width: `${(t.minutos / maxTorneo) * 100}%` }} /></span>
                <span className="barras-torneo__valor">{t.minutos.toLocaleString("es-UY")}' · {t.partidos} PJ</span>
              </li>
            ))}
          </ul>
        )}

        {jugador.minutos.length === 0 ? (
          <p className="panel__vacio">Sin minutos cargados. Se importan desde la plantilla de Excel.</p>
        ) : (
          <table className="tabla">
            <thead><tr><th>Fecha</th><th>Rival</th><th>Torneo</th><th className="num">Min</th></tr></thead>
            <tbody>
              {jugador.minutos.map((m) => (
                <tr key={m._id}>
                  <td>{fechaCorta(m.fecha)}</td>
                  <td>{m.rival}</td>
                  <td className="tabla__suave">{m.torneo}</td>
                  <td className="num"><b>{m.minutos}'</b> <span className={`etiqueta-t${m.titular ? " etiqueta-t--titular" : ""}`}>{m.titular ? "T" : "S"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="bloque">
        <div className="bloque__cabecera">
          <h2 className="bloque__titulo">Lesiones</h2>
          <button type="button" className="boton boton--chico" onClick={() => setHoja({ tipo: "lesion" })}><IconoMas size={16} /> Cargar</button>
        </div>
        {jugador.lesiones.length === 0 ? (
          <p className="panel__vacio">Sin lesiones registradas.</p>
        ) : (
          <ul className="lesiones">
            {jugador.lesiones.map((l) => {
              const dias = l.altaReal ? Math.round((new Date(l.altaReal) - new Date(l.inicio)) / 86400000) : null
              return (
                <li key={l._id}>
                  <button type="button" className={`lesion${!l.altaReal ? " lesion--activa" : ""}`} onClick={() => setHoja({ tipo: "lesion", lesion: l })}>
                    <span className="lesion__nombre">{l.nombre}</span>
                    <span className="lesion__fechas">
                      {fechaCorta(l.inicio)} → {l.altaReal ? fechaCorta(l.altaReal) : "sigue"}
                      {l.altaEstimada && ` · estimada ${fechaCorta(l.altaEstimada)}`}
                      {dias !== null && ` · ${dias} días`}
                    </span>
                    {l.notas && <span className="lesion__notas">{l.notas}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {hoja?.tipo === "datos" && (
        <HojaInferior titulo="Editar jugador" onCerrar={() => setHoja(null)}>
          <FormularioJugador jugador={jugador} onListo={() => setHoja(null)} />
        </HojaInferior>
      )}
      {hoja?.tipo === "lesion" && (
        <HojaInferior titulo={hoja.lesion ? "Editar lesión" : "Nueva lesión"} onCerrar={() => setHoja(null)}>
          <FormularioLesion jugadorId={id} lesion={hoja.lesion} onListo={() => setHoja(null)} />
        </HojaInferior>
      )}
    </>
  )
}

export default JugadorPage
