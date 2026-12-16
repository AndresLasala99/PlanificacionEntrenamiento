import { useState } from "react"
import { useForm } from "react-hook-form"
import { useDispatch } from "react-redux"
import { toast } from "react-toastify"
import { guardarPlanDia, quitarPlanDia } from "../../features/microciclo/microciclo.slice.js"
import { nivelCarga, TIPOS_DIA } from "./tiposDia.js"

const DURACIONES = [45, 60, 75, 90]

const FormularioPlanDia = ({ dia, onListo }) => {
  const dispatch = useDispatch()
  const inicial = dia.plan ?? dia.sugerencia ?? { tipoDia: "resistencia", carga: 5, duracion: 60, objetivos: "" }
  const [quitando, setQuitando] = useState(false)

  const { register, handleSubmit, watch, setValue, formState: { isSubmitting } } = useForm({
    defaultValues: {
      tipoDia: inicial.tipoDia,
      carga: inicial.carga,
      duracion: inicial.duracion,
      objetivos: inicial.objetivos ?? "",
    },
  })
  const tipoDia = watch("tipoDia")
  const carga = Number(watch("carga"))
  const duracion = Number(watch("duracion"))
  const esLibre = tipoDia === "libre"

  const elegirTipo = (valor) => {
    setValue("tipoDia", valor)
    if (valor === "libre") {
      setValue("carga", 0)
      setValue("duracion", 0)
    }
  }

  const guardar = async (v) => {
    const plan = {
      tipoDia: v.tipoDia,
      carga: esLibre ? 0 : Number(v.carga),
      duracion: esLibre ? 0 : Number(v.duracion) || 0,
      objetivos: v.objetivos.trim(),
    }
    const r = await dispatch(guardarPlanDia({ fecha: dia.fecha, plan }))
    if (r.error) return toast.error(r.payload)
    toast.success("Día planificado")
    onListo()
  }

  const quitar = async () => {
    const r = await dispatch(quitarPlanDia(dia.fecha))
    if (r.error) return toast.error(r.payload)
    toast.success("Plan quitado")
    onListo()
  }

  return (
    <form className="formulario" onSubmit={handleSubmit(guardar)} noValidate>
      {!dia.plan && dia.sugerencia && (
        <p className="aviso-sugerencia">Te dejamos cargada la sugerencia para un {dia.etiqueta}. Cambiá lo que quieras.</p>
      )}

      <div className="campo">
        <span className="campo__etiqueta">Tipo de día</span>
        <div className="opciones-grilla" role="radiogroup" aria-label="Tipo de día">
          {TIPOS_DIA.map((t) => (
            <button key={t.valor} type="button" role="radio" aria-checked={tipoDia === t.valor}
              className={`opcion${tipoDia === t.valor ? " opcion--activa" : ""}`} onClick={() => elegirTipo(t.valor)}>
              {t.nombre}
            </button>
          ))}
        </div>
      </div>

      {!esLibre && (
        <>
          <label className="campo">
            <span className="campo__etiqueta campo__etiqueta--fila">
              <span>Carga planificada</span>
              <span className="valor-carga">{carga}/10 · {nivelCarga(carga)}</span>
            </span>
            <input type="range" min="0" max="10" step="1" className="deslizador"
              style={{ "--porcentaje": `${carga * 10}%` }} {...register("carga")} />
          </label>

          <div className="campo">
            <span className="campo__etiqueta">Duración (minutos)</span>
            <div className="fila fila--centrada">
              {DURACIONES.map((m) => (
                <button key={m} type="button" className={`opcion opcion--chica${duracion === m ? " opcion--activa" : ""}`}
                  onClick={() => setValue("duracion", m)}>{m}'</button>
              ))}
              <input type="number" min="0" max="300" inputMode="numeric" className="entrada-minutos"
                aria-label="Otra duración" {...register("duracion")} />
            </div>
          </div>
        </>
      )}

      <label className="campo">
        <span className="campo__etiqueta">Objetivos</span>
        <textarea rows={3} maxLength={500} placeholder="Ej: Presión tras pérdida, finalización" {...register("objetivos")} />
      </label>

      <div className="formulario__acciones">
        {dia.plan && !quitando && (
          <button type="button" className="boton boton--peligro-suave" onClick={() => setQuitando(true)}>Quitar plan</button>
        )}
        {quitando ? (
          <>
            <button type="button" className="boton boton--secundario" onClick={() => setQuitando(false)}>No</button>
            <button type="button" className="boton boton--peligro" onClick={quitar}>Sí, quitar</button>
          </>
        ) : (
          <>
            <button type="button" className="boton boton--secundario" onClick={onListo}>Cancelar</button>
            <button type="submit" className="boton boton--primario" disabled={isSubmitting}>
              {isSubmitting ? "Guardando…" : "Guardar"}
            </button>
          </>
        )}
      </div>
    </form>
  )
}

export default FormularioPlanDia
