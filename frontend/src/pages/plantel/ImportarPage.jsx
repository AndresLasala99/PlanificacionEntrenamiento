import { useState } from "react"
import { useDispatch } from "react-redux"
import { Link, useNavigate } from "react-router"
import { toast } from "react-toastify"
import { IconoIzquierda } from "../../componentes/comun/Iconos.jsx"
import { importarPlantel } from "../../features/plantel/plantel.slice.js"
import { leerPlantilla } from "../../utils/importarExcel.js"

const ImportarPage = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [archivo, setArchivo] = useState(null)
  const [leido, setLeido] = useState(null)
  const [leyendo, setLeyendo] = useState(false)
  const [importando, setImportando] = useState(false)
  const [resultado, setResultado] = useState(null)

  const elegir = async (e) => {
    const f = e.target.files?.[0]
    e.target.value = ""
    if (!f) return
    setArchivo(f.name); setLeido(null); setResultado(null); setLeyendo(true)
    try {
      setLeido(await leerPlantilla(f))
    } catch (err) {
      toast.error(err.message || "No se pudo leer el archivo.")
      setArchivo(null)
    }
    setLeyendo(false)
  }

  const confirmar = async () => {
    setImportando(true)
    const { jugadores, minutos, lesiones } = leido
    const r = await dispatch(importarPlantel({ jugadores, minutos, lesiones }))
    setImportando(false)
    if (r.error) return toast.error(r.payload)
    setResultado(r.payload)
    setLeido(null)
  }

  const vacio = leido && !leido.jugadores.length && !leido.minutos.length && !leido.lesiones.length

  return (
    <>
      <div className="volver">
        <Link to="/plantel" className="boton-icono" aria-label="Volver al plantel"><IconoIzquierda /></Link>
        <span>Plantel</span>
      </div>
      <header className="encabezado"><h1 className="encabezado__titulo">Importar desde Excel</h1></header>

      <ol className="pasos">
        <li>
          <strong>Descargá la plantilla</strong>
          <span>Tiene tres hojas: Jugadores, Minutos y Lesiones, con listas desplegables y una fila de ejemplo.</span>
          <a className="boton boton--contorno boton--enlace" href={`${import.meta.env.BASE_URL}plantilla-plantel.xlsx`} download>Descargar plantilla</a>
        </li>
        <li>
          <strong>Completala en Excel</strong>
          <span>El dorsal identifica a cada jugador. Si importás de nuevo se actualiza lo que ya estaba, no se duplica.</span>
        </li>
        <li>
          <strong>Elegí el archivo</strong>
          <label className="boton boton--primario boton--enlace selector-archivo">
            {leyendo ? "Leyendo…" : archivo ? "Elegir otro archivo" : "Elegir archivo .xlsx"}
            <input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={elegir} />
          </label>
          {archivo && <span className="pasos__archivo">{archivo}</span>}
        </li>
      </ol>

      {leido && (
        <section className="bloque">
          <h2 className="bloque__titulo">Esto es lo que se va a importar</h2>
          <div className="resumen">
            <div className="resumen__dato"><span className="resumen__valor">{leido.jugadores.length}</span><span className="resumen__rotulo">jugadores</span></div>
            <div className="resumen__dato"><span className="resumen__valor">{leido.minutos.length}</span><span className="resumen__rotulo">filas de minutos</span></div>
            <div className="resumen__dato"><span className="resumen__valor">{leido.lesiones.length}</span><span className="resumen__rotulo">lesiones</span></div>
          </div>
          {leido.errores.length > 0 && (
            <div className="errores-importacion">
              <strong>{leido.errores.length === 1 ? "1 fila tiene un problema y no se va a importar:" : `${leido.errores.length} filas tienen problemas y no se van a importar:`}</strong>
              <ul>
                {leido.errores.slice(0, 30).map((e, i) => <li key={i}>{e.hoja}, fila {e.fila}: {e.mensaje}</li>)}
              </ul>
              {leido.errores.length > 30 && <span>y {leido.errores.length - 30} más.</span>}
            </div>
          )}
          {vacio ? (
            <p className="panel__vacio">No hay filas para importar. ¿Completaste la plantilla?</p>
          ) : (
            <button type="button" className="boton boton--primario boton--ancho" disabled={importando} onClick={confirmar}>
              {importando ? "Importando…" : "Importar"}
            </button>
          )}
        </section>
      )}

      {resultado && (
        <section className="bloque bloque--exito">
          <h2 className="bloque__titulo">Listo, se importó el plantel</h2>
          <ul className="lista-simple">
            <li>{resultado.jugadoresNuevos} jugadores nuevos y {resultado.jugadoresActualizados} actualizados</li>
            <li>{resultado.minutos} filas de minutos</li>
            <li>{resultado.lesiones} lesiones</li>
            {resultado.avisos.map((a) => <li key={a} className="aviso">{a}</li>)}
          </ul>
          <button type="button" className="boton boton--primario boton--ancho" onClick={() => navigate("/plantel")}>Ver el plantel</button>
        </section>
      )}
    </>
  )
}

export default ImportarPage
