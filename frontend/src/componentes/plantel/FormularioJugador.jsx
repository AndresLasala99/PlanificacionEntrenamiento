import { useState } from "react"
import { useForm } from "react-hook-form"
import { useDispatch } from "react-redux"
import { useNavigate } from "react-router"
import { toast } from "react-toastify"
import Segmentado from "../comun/Segmentado.jsx"
import { actualizarJugador, crearJugador, eliminarJugador } from "../../features/plantel/plantel.slice.js"
import { ESTADOS, PIERNAS, POSICIONES } from "./datosPlantel.js"

const FormularioJugador = ({ jugador, onListo }) => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const editando = Boolean(jugador)
  const [borrando, setBorrando] = useState(false)
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      dorsal: jugador?.dorsal ?? "",
      nombre: jugador?.nombre ?? "",
      apellido: jugador?.apellido ?? "",
      posicion: jugador?.posicion ?? "",
      piernaHabil: jugador?.piernaHabil ?? "Derecha",
      fechaNacimiento: jugador?.fechaNacimiento ?? "",
      estado: jugador?.estado ?? "disponible",
    },
  })

  const guardar = async (v) => {
    const datos = { ...v, dorsal: Number(v.dorsal), nombre: v.nombre.trim(), apellido: v.apellido.trim(), fechaNacimiento: v.fechaNacimiento || null }
    const r = await dispatch(editando ? actualizarJugador({ id: jugador._id, cambios: datos }) : crearJugador(datos))
    if (r.error) return toast.error(r.payload)
    toast.success(editando ? "Datos guardados" : "Jugador agregado")
    onListo(r.payload)
  }

  const borrar = async () => {
    const r = await dispatch(eliminarJugador(jugador._id))
    if (r.error) return toast.error(r.payload)
    toast.success("Jugador eliminado")
    navigate("/plantel")
  }

  return (
    <form className="formulario" onSubmit={handleSubmit(guardar)} noValidate>
      <div className="fila">
        <label className="campo campo--dorsal">
          <span className="campo__etiqueta">Dorsal</span>
          <input type="number" inputMode="numeric" min="1" max="99" aria-invalid={Boolean(errors.dorsal)}
            {...register("dorsal", { required: "Poné el dorsal", min: { value: 1, message: "1 a 99" }, max: { value: 99, message: "1 a 99" } })} />
        </label>
        <label className="campo campo--ancho">
          <span className="campo__etiqueta">Nombre</span>
          <input type="text" maxLength={60} aria-invalid={Boolean(errors.nombre)}
            {...register("nombre", { validate: (v) => v.trim().length > 0 || "Poné el nombre" })} />
        </label>
      </div>
      {(errors.dorsal || errors.nombre) && <span className="campo__error">{errors.dorsal?.message || errors.nombre?.message}</span>}
      <label className="campo">
        <span className="campo__etiqueta">Apellido</span>
        <input type="text" maxLength={60} {...register("apellido")} />
      </label>
      <div className="fila">
        <label className="campo campo--ancho">
          <span className="campo__etiqueta">Posición</span>
          <select className="selector" {...register("posicion")}>
            <option value="">Sin definir</option>
            {POSICIONES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </label>
        <label className="campo campo--ancho">
          <span className="campo__etiqueta">Nacimiento</span>
          <input type="date" {...register("fechaNacimiento")} />
        </label>
      </div>
      <div className="campo">
        <span className="campo__etiqueta">Pierna hábil</span>
        <Segmentado nombre="Pierna hábil" valor={watch("piernaHabil")} onCambiar={(v) => setValue("piernaHabil", v)}
          opciones={PIERNAS.map((p) => ({ valor: p, nombre: p }))} />
      </div>
      <div className="campo">
        <span className="campo__etiqueta">Estado</span>
        <Segmentado nombre="Estado" valor={watch("estado")} onCambiar={(v) => setValue("estado", v)}
          opciones={ESTADOS.map((e) => ({ ...e, clase: `estado-opcion--${e.valor}` }))} />
      </div>
      <div className="formulario__acciones">
        {editando && !borrando && (
          <button type="button" className="boton boton--peligro-suave" onClick={() => setBorrando(true)}>Eliminar</button>
        )}
        {borrando ? (
          <>
            <button type="button" className="boton boton--secundario" onClick={() => setBorrando(false)}>No</button>
            <button type="button" className="boton boton--peligro" onClick={borrar}>Sí, eliminar</button>
          </>
        ) : (
          <>
            <button type="button" className="boton boton--secundario" onClick={() => onListo()}>Cancelar</button>
            <button type="submit" className="boton boton--primario" disabled={isSubmitting}>{isSubmitting ? "Guardando…" : "Guardar"}</button>
          </>
        )}
      </div>
    </form>
  )
}

export default FormularioJugador
