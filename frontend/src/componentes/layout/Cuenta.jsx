import { useState } from "react"
import { useForm } from "react-hook-form"
import { useDispatch, useSelector } from "react-redux"
import { toast } from "react-toastify"
import HojaInferior from "../calendario/HojaInferior.jsx"
import { cambiarPassword, salir } from "../../features/auth/auth.slice.js"

// Botón con la inicial del DT y el panel de su cuenta.
const Cuenta = () => {
  const dispatch = useDispatch()
  const usuario = useSelector((s) => s.auth.usuario)
  const [abierto, setAbierto] = useState(false)
  const [cambiando, setCambiando] = useState(false)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm()

  if (!usuario) return null

  const guardar = async (v) => {
    const r = await dispatch(cambiarPassword({ actual: v.actual, nueva: v.nueva }))
    if (r.error) return toast.error(r.payload)
    toast.success("Contraseña actualizada")
    reset()
    setCambiando(false)
  }

  return (
    <>
      <button type="button" className="avatar" onClick={() => setAbierto(true)} aria-label="Mi cuenta">
        {usuario.nombre.trim().charAt(0).toUpperCase()}
      </button>
      {abierto && (
        <HojaInferior titulo="Mi cuenta" onCerrar={() => { setAbierto(false); setCambiando(false) }}>
          <div className="cuenta">
            <span className="avatar avatar--grande">{usuario.nombre.trim().charAt(0).toUpperCase()}</span>
            <div>
              <strong>{usuario.nombre}</strong>
              <p>{usuario.email}</p>
            </div>
          </div>
          {cambiando ? (
            <form className="formulario" onSubmit={handleSubmit(guardar)} noValidate>
              <label className="campo">
                <span className="campo__etiqueta">Contraseña actual</span>
                <input type="password" autoComplete="current-password" {...register("actual", { required: "Poné tu contraseña actual" })} />
                {errors.actual && <span className="campo__error">{errors.actual.message}</span>}
              </label>
              <label className="campo">
                <span className="campo__etiqueta">Contraseña nueva</span>
                <input type="password" autoComplete="new-password" {...register("nueva", { minLength: { value: 8, message: "Al menos 8 caracteres" }, required: "Elegí la contraseña nueva" })} />
                {errors.nueva && <span className="campo__error">{errors.nueva.message}</span>}
              </label>
              <div className="formulario__acciones">
                <button type="button" className="boton boton--secundario" onClick={() => setCambiando(false)}>Cancelar</button>
                <button type="submit" className="boton boton--primario" disabled={isSubmitting}>Guardar</button>
              </div>
            </form>
          ) : (
            <div className="cuenta__acciones">
              <button type="button" className="boton boton--secundario" onClick={() => setCambiando(true)}>Cambiar contraseña</button>
              <button type="button" className="boton boton--peligro-suave" onClick={() => dispatch(salir())}>Cerrar sesión</button>
            </div>
          )}
        </HojaInferior>
      )}
    </>
  )
}

export default Cuenta
