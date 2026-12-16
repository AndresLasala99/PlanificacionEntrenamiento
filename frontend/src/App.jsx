import { BrowserRouter, MemoryRouter, Navigate, Route, Routes } from "react-router"
import { MODO_DEMO } from "./api/api.js"
import { Provider } from "react-redux"
import { ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import { store } from "./store/store.js"
import Layout from "./componentes/layout/Layout.jsx"
import CalendarioPage from "./pages/calendario/CalendarioPage.jsx"
import MicrocicloPage from "./pages/microciclo/MicrocicloPage.jsx"
import PlantelPage from "./pages/plantel/PlantelPage.jsx"
import JugadorPage from "./pages/plantel/JugadorPage.jsx"
import ImportarPage from "./pages/plantel/ImportarPage.jsx"
import SesionesPage from "./pages/sesiones/SesionesPage.jsx"
import EjerciciosPage from "./pages/ejercicios/EjerciciosPage.jsx"
import EjercicioPage from "./pages/ejercicios/EjercicioPage.jsx"
import SesionPage from "./pages/sesiones/SesionPage.jsx"
import NotFoundPage from "./pages/notFound/NotFoundPage.jsx"
import LoginPage from "./pages/login/LoginPage.jsx"
import ProtectedRoute from "./app/guards/ProtectedRoute.jsx"

// En la demo publicada se usa MemoryRouter (la página vive dentro de otro sitio).
const Router = MODO_DEMO ? (props) => <MemoryRouter initialEntries={["/calendario"]} {...props} /> : BrowserRouter

function App() {
  return (
    <Provider store={store}>
      <Router>
        <Routes>
          <Route path="ingresar" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route index element={<Navigate to="/calendario" replace />} />
              <Route path="calendario" element={<CalendarioPage />} />
              <Route path="microciclo" element={<MicrocicloPage />} />
              <Route path="plantel" element={<PlantelPage />} />
              <Route path="plantel/importar" element={<ImportarPage />} />
              <Route path="plantel/:id" element={<JugadorPage />} />
              <Route path="sesiones" element={<SesionesPage />} />
              <Route path="sesiones/:id" element={<SesionPage />} />
              <Route path="ejercicios" element={<EjerciciosPage />} />
              <Route path="ejercicios/:id" element={<EjercicioPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </Router>
      <ToastContainer position="top-center" autoClose={3000} hideProgressBar theme="colored" />
    </Provider>
  )
}

export default App
