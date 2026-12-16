import { Navigate, Outlet, useLocation } from "react-router"
import { useSelector } from "react-redux"
import { MODO_DEMO } from "../../api/api.js"

const ProtectedRoute = () => {
  const token = useSelector((s) => s.auth.token)
  const location = useLocation()
  if (MODO_DEMO || token) return <Outlet />
  return <Navigate to="/ingresar" replace state={{ desde: location.pathname }} />
}

export default ProtectedRoute
