import { NavLink } from "react-router"
import {
  IconoCalendario, IconoMicrociclo, IconoPlantel, IconoSesiones, IconoEjercicios,
} from "../comun/Iconos.jsx"

const SECCIONES = [
  { ruta: "/calendario", nombre: "Calendario", Icono: IconoCalendario },
  { ruta: "/microciclo", nombre: "Microciclo", Icono: IconoMicrociclo },
  { ruta: "/plantel", nombre: "Plantel", Icono: IconoPlantel },
  { ruta: "/sesiones", nombre: "Sesiones", Icono: IconoSesiones },
  { ruta: "/ejercicios", nombre: "Ejercicios", Icono: IconoEjercicios },
]

const BarraNavegacion = () => (
  <nav className="nav" aria-label="Secciones">
    {SECCIONES.map(({ ruta, nombre, Icono }) => (
      <NavLink key={ruta} to={ruta} className={({ isActive }) => `nav__item${isActive ? " nav__item--activo" : ""}`}>
        <Icono size={22} />
        <span>{nombre}</span>
      </NavLink>
    ))}
  </nav>
)

export default BarraNavegacion
