import { useState } from "react"
import { useForm } from "react-hook-form"
import { useDispatch } from "react-redux"
import { toast } from "react-toastify"
import { actualizarLesion, agregarLesion, eliminarLesion } from "../../features/plantel/plantel.slice.js"
import { hoyISO } from "../../utils/fechas.js"

const FormularioLesion = ({ jugadorId, lesion, onListo }) => {
  const dispatch = useDispatch()
  const editando = Boolean(lesion)
  const [borrando, setBorrando] = useState(false)
  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      nombre: lesion?.nombre ?? "",
      inicio: lesion?.inicio ?? hoyISO(),
      altaEstimada: lesion?.altaEstimada ?? "",
      altaReal: lesion?.altaReal ?? "",
      notas: lesion?.notas ?? "",
    },
  })

  const guardar = async (v) => {
    const datos = { ...v, nombre: v.nombre.trim(), altaEstimada: v.altaEstimada || null, altaReal: v.altaReal || null }
    const r = await dispatch(editando
      ? actualizarLesion({ id: jugadorId, lesionId: lesion._id, cambios: datos })
      : agregarLesion({ id: jugadorId, lesion: datos }))
    if (r.error) return toast.error(r.payload)
    toast.success(editando ? "Lesión actualizada" : "Lesión cargada")
    onListo()
  }

  const borrar = async () => {
    const r = await dispatch(eliminarLesion({ id: jugadorId, lesionId: lesion._id }))
    if (r.error) return toast.error(r.payload)
    toast.success("Lesión eliminada")
    onListo()
  }

  const despuesDelInicio = (v) => !v || v >= getValues("inicio") || "No puede ser antes del inicio"

  return (
    <form className="formulario" onSubmit={handleSubmit(guardar)} noValidate>
      <label className="campo">
        <span className="campo__etiqueta">Lesión</span>
        <input type="text" maxLength={80} placeholder="Ej: Desgarro isquiotibial grado 1" autoFocus={!editando}
          aria-invalid={Boolean(errors.nombre)} {...register("nombre", { validate: (v) => v.trim().length > 0 || "Poné el nombre de la lesión" })} />
        {errors.nombre && <span className="campo__error">{errors.nombre.message}</span>}
      </label>
      <div className="fila">
        <label className="campo campo--ancho">
          <span className="campo__etiqueta">Inicio</span>
          <input type="date" {...register("inicio", { required: true })} />
        </label>
        <label className="campo campo--ancho">
          <span className="campo__etiqueta">Alta estimada</span>
          <input type="date" {...register("altaEstimada", { validate: despuesDelInicio })} />
        </label>
      </div>
      <label className="campo">
        <span className="campo__etiqueta">Alta real (dejalo vacío si sigue lesionado)</span>
        <input type="date" {...register("altaReal", { validate: despuesDelInicio })} />
        {(errors.altaReal || errors.altaEstimada) && <span className="campo__error">{(errors.altaReal || errors.altaEstimada).message}</span>}
      </label>
      <label className="campo">
        <span className="campo__etiqueta">Notas</span>
        <textarea rows={2} maxLength={300} {...register("notas")} />
      </label>
      {!editando && <p className="panel__ayuda">Al cargar una lesión sin alta, el jugador pasa a Baja. Al darle el alta vuelve a Disponible.</p>}
      <div className="formulario__acciones">
        {editando && !borrando && <button type="button" className="boton boton--peligro-suave" onClick={() => setBorrando(true)}>Eliminar</button>}
        {borrando ? (
          <>
            <button type="button" className="boton boton--secundario" onClick={() => setBorrando(false)}>No</button>
            <button type="button" className="boton boton--peligro" onClick={borrar}>Sí, eliminar</button>
          </>
        ) : (
          <>
            <button type="button" className="boton boton--secundario" onClick={onListo}>Cancelar</button>
            <button type="submit" className="boton boton--primario" disabled={isSubmitting}>{isSubmitting ? "Guardando…" : "Guardar"}</button>
          </>
        )}
      </div>
    </form>
  )
}

export default FormularioLesion
