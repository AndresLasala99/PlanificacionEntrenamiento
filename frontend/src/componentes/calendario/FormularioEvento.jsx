import { useState } from "react"
import { useForm } from "react-hook-form"
import { useDispatch } from "react-redux"
import { toast } from "react-toastify"
import { actualizarEvento, crearEvento, eliminarEvento } from "../../features/eventos/eventos.slice.js"
import { opcionesDelDia, TURNOS } from "./reglasDia.js"
import Segmentado from "../comun/Segmentado.jsx"

const TIPOS = [
  { valor: "entrenamiento", nombre: "Entrenamiento" },
  { valor: "partido", nombre: "Partido" },
  { valor: "libre", nombre: "Día libre" },
]

const valoresIniciales = (fecha, evento, tipoInicial, turnoSugerido) => ({
  fecha: evento?.fecha ?? fecha,
  tipo: evento?.tipo ?? tipoInicial,
  turno: evento?.turno ?? turnoSugerido ?? "manana",
  hora: evento?.hora ?? "",
  titulo: evento?.titulo ?? "",
  notas: evento?.notas ?? "",
  rival: evento?.partido?.rival ?? "",
  condicion: evento?.partido?.condicion ?? "local",
  torneo: evento?.partido?.torneo ?? "",
})

const armarEvento = (v) => {
  const base = { fecha: v.fecha, tipo: v.tipo, notas: v.notas.trim() }
  if (v.tipo === "entrenamiento") {
    return { ...base, turno: v.turno, hora: v.hora, titulo: v.titulo.trim(), partido: null }
  }
  if (v.tipo === "partido") {
    return {
      ...base, turno: null, hora: v.hora, titulo: "",
      partido: { rival: v.rival.trim(), condicion: v.condicion, torneo: v.torneo.trim() },
    }
  }
  return { ...base, turno: null, hora: "", titulo: "", partido: null }
}

const FormularioEvento = ({ fecha, eventosDelDia, evento, tipoInicial, onListo, onCancelar }) => {
  const dispatch = useDispatch()
  const editando = Boolean(evento)
  const opciones = opcionesDelDia(eventosDelDia, evento?._id)
  const [confirmandoBorrado, setConfirmandoBorrado] = useState(false)

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    defaultValues: valoresIniciales(fecha, evento, tipoInicial, opciones.turnosLibres[0]?.valor),
  })
  const tipo = watch("tipo")
  const turno = watch("turno")
  const condicion = watch("condicion")
  const fechaElegida = watch("fecha")
  const mismoDia = fechaElegida === fecha

  // Si cambia de día, la API valida las reglas de ese otro día.
  const tipos = TIPOS.map((t) => ({ ...t, deshabilitado: mismoDia && !opciones[t.valor] && t.valor !== evento?.tipo }))
  const turnos = TURNOS.map((t) => ({
    ...t,
    deshabilitado: mismoDia && !opciones.turnosLibres.some((l) => l.valor === t.valor),
  }))

  const guardar = async (valores) => {
    const datos = armarEvento(valores)
    const accion = editando ? actualizarEvento({ id: evento._id, cambios: datos }) : crearEvento(datos)
    const resultado = await dispatch(accion)
    if (resultado.error) {
      toast.error(resultado.payload)
      return
    }
    toast.success(editando ? "Cambios guardados" : "Agregado al calendario")
    onListo()
  }

  const borrar = async () => {
    const resultado = await dispatch(eliminarEvento(evento._id))
    if (resultado.error) {
      toast.error(resultado.payload)
      return
    }
    toast.success("Eliminado")
    onListo()
  }

  return (
    <form className="formulario" onSubmit={handleSubmit(guardar)} noValidate>
      <div className="campo">
        <span className="campo__etiqueta">Tipo</span>
        <Segmentado nombre="Tipo" opciones={tipos} valor={tipo} onCambiar={(v) => setValue("tipo", v)} />
      </div>

      {editando && (
        <label className="campo">
          <span className="campo__etiqueta">Fecha</span>
          <input type="date" {...register("fecha", { required: true })} />
        </label>
      )}

      {tipo === "entrenamiento" && (
        <>
          <div className="campo">
            <span className="campo__etiqueta">Turno</span>
            <Segmentado nombre="Turno" opciones={turnos} valor={turno} onCambiar={(v) => setValue("turno", v)} />
          </div>
          <div className="fila">
            <label className="campo">
              <span className="campo__etiqueta">Hora</span>
              <input type="time" {...register("hora")} />
            </label>
            <label className="campo campo--ancho">
              <span className="campo__etiqueta">Título (opcional)</span>
              <input type="text" placeholder="Ej: Táctico, Recuperación" maxLength={80} {...register("titulo")} />
            </label>
          </div>
        </>
      )}

      {tipo === "partido" && (
        <>
          <label className="campo">
            <span className="campo__etiqueta">Rival</span>
            <input type="text" placeholder="Nombre del rival" maxLength={80} autoFocus={!editando}
              aria-invalid={Boolean(errors.rival)}
              {...register("rival", { validate: (v) => tipo !== "partido" || v.trim().length > 0 || "Poné el rival" })} />
            {errors.rival && <span className="campo__error">{errors.rival.message}</span>}
          </label>
          <div className="campo">
            <span className="campo__etiqueta">Condición</span>
            <Segmentado nombre="Condición" valor={condicion} onCambiar={(v) => setValue("condicion", v)}
              opciones={[{ valor: "local", nombre: "Local" }, { valor: "visitante", nombre: "Visitante" }]} />
          </div>
          <div className="fila">
            <label className="campo campo--ancho">
              <span className="campo__etiqueta">Torneo</span>
              <input type="text" placeholder="Ej: Apertura" maxLength={80} {...register("torneo")} />
            </label>
            <label className="campo">
              <span className="campo__etiqueta">Hora</span>
              <input type="time" {...register("hora")} />
            </label>
          </div>
        </>
      )}

      <label className="campo">
        <span className="campo__etiqueta">Notas (opcional)</span>
        <textarea rows={2} maxLength={500} placeholder={tipo === "libre" ? "Ej: Fiestas" : "Algo a tener en cuenta"} {...register("notas")} />
      </label>

      <div className="formulario__acciones">
        {editando && !confirmandoBorrado && (
          <button type="button" className="boton boton--peligro-suave" onClick={() => setConfirmandoBorrado(true)}>
            Eliminar
          </button>
        )}
        {confirmandoBorrado ? (
          <>
            <button type="button" className="boton boton--secundario" onClick={() => setConfirmandoBorrado(false)}>No</button>
            <button type="button" className="boton boton--peligro" onClick={borrar}>Sí, eliminar</button>
          </>
        ) : (
          <>
            <button type="button" className="boton boton--secundario" onClick={onCancelar}>Cancelar</button>
            <button type="submit" className="boton boton--primario" disabled={isSubmitting}>
              {isSubmitting ? "Guardando…" : "Guardar"}
            </button>
          </>
        )}
      </div>
    </form>
  )
}

export default FormularioEvento
