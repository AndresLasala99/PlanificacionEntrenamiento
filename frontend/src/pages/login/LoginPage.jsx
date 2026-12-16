import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { useDispatch, useSelector } from "react-redux"
import { Navigate, useLocation } from "react-router"
import { toast } from "react-toastify"
import { consultarEstado, crearCuenta, ingresar } from "../../features/auth/auth.slice.js"

const Logo = () => (
  <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
    <rect width="64" height="64" rx="16" fill="#0b3d2e" />
    <rect x="12" y="14" width="40" height="36" rx="4" fill="none" stroke="#fff" strokeWidth="3" />
    <line x1="32" y1="14" x2="32" y2="50" stroke="#fff" strokeWidth="3" />
    <circle cx="32" cy="32" r="7" fill="none" stroke="#fff" strokeWidth="3" />
  </svg>
)

const LoginPage = () => {
  const dispatch = useDispatch()
  const location = useLocation()
  const { token, hayCuenta } = useSelector((s) => s.auth)
  const [verPassword, setVerPassword] = useState(false)
  const [errorServidor, setErrorServidor] = useState(null)
  const [despertando, setDespertando] = useState(false)
  const creando = hayCuenta === false
  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm()

  useEffect(() => {
    // El servidor gratis se duerme si nadie lo usa: la primera conexión del día puede tardar.
    const aviso = setTimeout(() => setDespertando(true), 2500)
    dispatch(consultarEstado()).then((r) => {
      clearTimeout(aviso)
      setDespertando(false)
      if (r.error) setErrorServidor("No se pudo conectar con el servidor. Revisá la conexión e intentá de nuevo.")
    })
    return () => clearTimeout(aviso)
  }, [dispatch])

  if (token) return <Navigate to={location.state?.desde || "/calendario"} replace />

  const enviar = async (v) => {
    setErrorServidor(null)
    const r = await dispatch(creando
      ? crearCuenta({ nombre: v.nombre.trim(), email: v.email.trim(), password: v.password })
      : ingresar({ email: v.email.trim(), password: v.password }))
    if (r.error) return setErrorServidor(r.payload)
    toast.success(creando ? "Cuenta creada. ¡Bienvenido!" : `Hola, ${r.payload.usuario.nombre.split(" ")[0]}`)
  }

  return (
    <main className="ingreso">
      <div className="ingreso__marca">
        <Logo />
        <h1>Planificación</h1>
        <p>Calendario, microciclos, plantel y sesiones del equipo.</p>
      </div>

      <form className="ingreso__tarjeta formulario" onSubmit={handleSubmit(enviar)} noValidate>
        <h2>{creando ? "Crear la cuenta del DT" : "Ingresar"}</h2>
        {creando && <p className="ingreso__ayuda">Es la primera vez que se abre la app. Creá la cuenta con la que vas a entrar siempre.</p>}

        {creando && (
          <label className="campo">
            <span className="campo__etiqueta">Nombre</span>
            <input type="text" autoComplete="name" aria-invalid={Boolean(errors.nombre)}
              {...register("nombre", { validate: (v) => v.trim().length >= 2 || "Poné tu nombre" })} />
            {errors.nombre && <span className="campo__error">{errors.nombre.message}</span>}
          </label>
        )}
        <label className="campo">
          <span className="campo__etiqueta">Email</span>
          <input type="email" inputMode="email" autoComplete="email" autoCapitalize="none" aria-invalid={Boolean(errors.email)}
            {...register("email", { required: "Poné tu email", pattern: { value: /^\S+@\S+\.\S+$/, message: "El email no es válido" } })} />
          {errors.email && <span className="campo__error">{errors.email.message}</span>}
        </label>
        <label className="campo">
          <span className="campo__etiqueta campo__etiqueta--fila">
            <span>Contraseña</span>
            <button type="button" className="enlace" onClick={() => setVerPassword((v) => !v)}>{verPassword ? "Ocultar" : "Mostrar"}</button>
          </span>
          <input type={verPassword ? "text" : "password"} autoComplete={creando ? "new-password" : "current-password"} aria-invalid={Boolean(errors.password)}
            {...register("password", creando
              ? { minLength: { value: 8, message: "Al menos 8 caracteres" }, required: "Elegí una contraseña" }
              : { required: "Poné tu contraseña" })} />
          {errors.password && <span className="campo__error">{errors.password.message}</span>}
        </label>
        {creando && (
          <label className="campo">
            <span className="campo__etiqueta">Repetir contraseña</span>
            <input type={verPassword ? "text" : "password"} autoComplete="new-password" aria-invalid={Boolean(errors.repetir)}
              {...register("repetir", { validate: (v) => v === getValues("password") || "Las contraseñas no coinciden" })} />
            {errors.repetir && <span className="campo__error">{errors.repetir.message}</span>}
          </label>
        )}

        {errorServidor && <p className="ingreso__error" role="alert">{errorServidor}</p>}
        {despertando && <p className="ingreso__ayuda" role="status">Conectando con el servidor… La primera vez del día puede tardar hasta un minuto.</p>}

        <button type="submit" className="boton boton--primario boton--ancho" disabled={isSubmitting || hayCuenta === null}>
          {isSubmitting ? "Un momento…" : creando ? "Crear cuenta" : "Ingresar"}
        </button>
      </form>
    </main>
  )
}

export default LoginPage
