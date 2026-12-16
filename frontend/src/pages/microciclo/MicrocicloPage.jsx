import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link, useSearchParams } from "react-router"
import { toast } from "react-toastify"
import Encabezado from "../../componentes/layout/Encabezado.jsx"
import HojaInferior from "../../componentes/calendario/HojaInferior.jsx"
import GraficoCarga from "../../componentes/microciclo/GraficoCarga.jsx"
import TarjetaDia from "../../componentes/microciclo/TarjetaDia.jsx"
import FormularioPlanDia from "../../componentes/microciclo/FormularioPlanDia.jsx"
import { formatearNumero } from "../../componentes/microciclo/tiposDia.js"
import { IconoDerecha, IconoIzquierda, IconoPelota } from "../../componentes/comun/Iconos.jsx"
import { cargarMicrociclo, guardarVariosPlanes } from "../../features/microciclo/microciclo.slice.js"
import { fechaLarga, hoyISO, sumarDias } from "../../utils/fechas.js"

const textoPartido = (p) => `${p.condicion === "local" ? "vs" : "@"} ${p.rival}`

const MicrocicloPage = () => {
  const dispatch = useDispatch()
  const [params, setParams] = useSearchParams()
  const fecha = params.get("fecha") || hoyISO()
  const { datos, cargando, error } = useSelector((s) => s.microciclo)
  const [diaAbierto, setDiaAbierto] = useState(null)
  const [aplicando, setAplicando] = useState(false)

  useEffect(() => {
    dispatch(cargarMicrociclo(fecha))
  }, [dispatch, fecha])

  useEffect(() => {
    if (error) toast.error(error, { toastId: "error-microciclo" })
  }, [error])

  const irA = (nuevaFecha) => setParams({ fecha: nuevaFecha })
  const dia = diaAbierto && datos?.dias.find((d) => d.fecha === diaAbierto)
  const sinPlan = datos?.dias.filter((d) => !d.plan && d.sugerencia) ?? []

  const aplicarSugerencias = async () => {
    setAplicando(true)
    const r = await dispatch(guardarVariosPlanes(sinPlan.map((d) => ({ fecha: d.fecha, ...d.sugerencia }))))
    setAplicando(false)
    if (r.error) return toast.error(r.payload)
    toast.success(sinPlan.length === 1 ? "1 día planificado" : `${sinPlan.length} días planificados`)
  }

  if (!datos) {
    return (
      <>
        <Encabezado titulo="Microciclo" subtitulo="Primera división" />
        {cargando && <p className="cargando-texto">Cargando…</p>}
      </>
    )
  }

  const { anterior, siguiente, dias, resumen } = datos

  return (
    <>
      <Encabezado titulo="Microciclo" subtitulo="Primera división" />

      {!siguiente ? (
        <section className="vacio">
          <div className="proximamente__icono"><IconoPelota size={40} /></div>
          <h2>No hay un próximo partido cargado</h2>
          <p>El microciclo se arma solo entre partido y partido. Cargá el próximo partido en el calendario.</p>
          <div className="fila fila--centrada">
            {anterior && (
              <button type="button" className="boton boton--secundario" onClick={() => irA(anterior.fecha)}>
                Ver microciclo anterior
              </button>
            )}
            <Link to="/calendario" className="boton boton--primario boton--enlace">Ir al calendario</Link>
          </div>
        </section>
      ) : (
        <>
          <div className="partido-objetivo">
            <button type="button" className="boton-icono" aria-label="Microciclo anterior"
              disabled={!anterior} onClick={() => anterior && irA(anterior.fecha)}>
              <IconoIzquierda />
            </button>
            <div className="partido-objetivo__centro">
              <span className="partido-objetivo__rotulo">Próximo partido{cargando && " · cargando…"}</span>
              <strong className="partido-objetivo__rival">{textoPartido(siguiente)}</strong>
              <span className="partido-objetivo__detalle">
                {[fechaLarga(siguiente.fecha), siguiente.condicion === "local" ? "Local" : "Visitante", siguiente.torneo, siguiente.hora]
                  .filter(Boolean).join(" · ")}
              </span>
              {anterior && <span className="partido-objetivo__desde">Partido anterior: {anterior.rival} ({anterior.condicion})</span>}
            </div>
            <button type="button" className="boton-icono" aria-label="Microciclo siguiente"
              onClick={() => irA(sumarDias(siguiente.fecha, 1))}>
              <IconoDerecha />
            </button>
          </div>

          <div className="resumen">
            <div className="resumen__dato">
              <span className="resumen__valor">{resumen.diasPlanificados}<small>/{resumen.diasEntrenables}</small></span>
              <span className="resumen__rotulo">días planificados</span>
            </div>
            <div className="resumen__dato">
              <span className="resumen__valor">{formatearNumero(resumen.minutos)}<small>'</small></span>
              <span className="resumen__rotulo">minutos</span>
            </div>
            <div className="resumen__dato">
              <span className="resumen__valor">{formatearNumero(resumen.cargaTotal)}</span>
              <span className="resumen__rotulo">carga total (UA)</span>
            </div>
          </div>

          <GraficoCarga dias={dias} onElegirDia={(d) => d.etiqueta !== "MD" && setDiaAbierto(d.fecha)} />

          {sinPlan.length > 0 && (
            <button type="button" className="boton boton--contorno boton--ancho" disabled={aplicando} onClick={aplicarSugerencias}>
              {aplicando ? "Guardando…" : `Usar las sugerencias en ${sinPlan.length === 1 ? "el día" : `los ${sinPlan.length} días`} sin plan`}
            </button>
          )}

          <div className="dias">
            {dias.map((d) => (
              <TarjetaDia key={d.fecha} dia={d} onClick={() => setDiaAbierto(d.fecha)} />
            ))}
          </div>

          <p className="nota">
            Los días MD se calculan con los partidos del calendario. Carga total = carga × minutos de cada día.
          </p>
        </>
      )}

      {dia && (
        <HojaInferior titulo={`${dia.etiqueta} · ${fechaLarga(dia.fecha)}`} onCerrar={() => setDiaAbierto(null)}>
          <FormularioPlanDia key={dia.fecha} dia={dia} onListo={() => setDiaAbierto(null)} />
        </HojaInferior>
      )}
    </>
  )
}

export default MicrocicloPage
