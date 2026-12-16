import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Outlet } from "react-router"
import { cargarUsuario } from "../../features/auth/auth.slice.js"
import BarraNavegacion from "./BarraNavegacion.jsx"
import { MODO_DEMO } from "../../api/api.js"

const reiniciar = async () => (await import("../../api/demo.js")).reiniciarDemo()

const Layout = () => {
  const dispatch = useDispatch()
  const token = useSelector((s) => s.auth.token)
  // Al abrir la app se confirma que la sesión sigue siendo válida
  useEffect(() => { if (token && !MODO_DEMO) dispatch(cargarUsuario()) }, [dispatch, token])

  return (
  <div className="app">
    {MODO_DEMO && (
      <div className="demo-aviso">
        <span>Demo con datos de ejemplo, se guarda en este dispositivo.</span>
        <button type="button" onClick={reiniciar}>Reiniciar</button>
      </div>
    )}
    <main className="app__contenido">
      <Outlet />
    </main>
    <BarraNavegacion />
  </div>
  )
}

export default Layout
