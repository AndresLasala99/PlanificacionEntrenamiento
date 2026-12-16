import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate, useParams } from "react-router"
import { toast } from "react-toastify"
import PantallaCompleta from "../../componentes/comun/PantallaCompleta.jsx"
import CamposEjercicio from "../../componentes/cancha/CamposEjercicio.jsx"
import { diagramaVacio } from "../../componentes/cancha/elementos.js"
import { actualizarEjercicio, cargarEjercicios, crearEjercicio, eliminarEjercicio } from "../../features/ejercicios/ejercicios.slice.js"

export const ejercicioVacio = () => ({
  nombre: "", categoria: "tactico", duracion: 15, jugadores: "", espacio: "", objetivos: "", descripcion: "", diagrama: diagramaVacio(),
})

export const limpiarEjercicio = (v) => ({
  nombre: v.nombre.trim(), categoria: v.categoria || "tactico", duracion: Number(v.duracion) || 0,
  jugadores: v.jugadores.trim(), espacio: v.espacio.trim(), objetivos: v.objetivos.trim(), descripcion: v.descripcion.trim(),
  diagrama: v.diagrama,
})

const EjercicioPage = () => {
  const { id } = useParams()
  const nuevo = id === "nuevo"
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { lista, cargada } = useSelector((s) => s.ejercicios)
  const existente = lista.find((e) => e._id === id)
  const [valor, setValor] = useState(null)
  const [errores, setErrores] = useState({})
  const [guardando, setGuardando] = useState(false)
  const [borrando, setBorrando] = useState(false)

  useEffect(() => { if (!nuevo && !cargada) dispatch(cargarEjercicios()) }, [dispatch, nuevo, cargada])
  useEffect(() => {
    if (valor) return
    if (nuevo) setValor(ejercicioVacio())
    else if (existente) setValor({ ...ejercicioVacio(), ...existente })
  }, [nuevo, existente, valor])

  const volver = () => navigate("/ejercicios")

  const guardar = async () => {
    if (!valor.nombre.trim()) return setErrores({ nombre: "Poné un nombre para encontrarlo después" })
    setGuardando(true)
    const datos = limpiarEjercicio(valor)
    const r = await dispatch(nuevo ? crearEjercicio(datos) : actualizarEjercicio({ id, cambios: datos }))
    setGuardando(false)
    if (r.error) return toast.error(r.payload)
    toast.success("Ejercicio guardado")
    volver()
  }

  const borrar = async () => {
    const r = await dispatch(eliminarEjercicio(id))
    if (r.error) return toast.error(r.payload)
    toast.success("Ejercicio eliminado")
    volver()
  }

  if (!valor) {
    return cargada && !nuevo
      ? <section className="vacio"><h2>No se encontró el ejercicio</h2><button type="button" className="boton boton--secundario" onClick={volver}>Volver</button></section>
      : <p className="cargando-texto">Cargando…</p>
  }

  return (
    <PantallaCompleta titulo={nuevo ? "Nuevo ejercicio" : "Editar ejercicio"} onCancelar={volver} onGuardar={guardar} guardando={guardando}>
      <CamposEjercicio valor={valor} onCambiar={(v) => { setValor(v); setErrores({}) }} errores={errores} />
      {!nuevo && (
        <div className="formulario__acciones formulario__acciones--separado">
          {borrando ? (
            <>
              <span className="texto-confirmar">¿Eliminar de la biblioteca? Las sesiones que ya lo usan no cambian.</span>
              <button type="button" className="boton boton--secundario" onClick={() => setBorrando(false)}>No</button>
              <button type="button" className="boton boton--peligro" onClick={borrar}>Sí, eliminar</button>
            </>
          ) : (
            <button type="button" className="boton boton--peligro-suave" onClick={() => setBorrando(true)}>Eliminar ejercicio</button>
          )}
        </div>
      )}
    </PantallaCompleta>
  )
}

export default EjercicioPage
