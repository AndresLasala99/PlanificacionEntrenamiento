import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router"
import { toast } from "react-toastify"
import Encabezado from "../../componentes/layout/Encabezado.jsx"
import Cancha from "../../componentes/cancha/Cancha.jsx"
import { CATEGORIAS, nombreCategoria } from "../../componentes/cancha/elementos.js"
import { IconoEjercicios, IconoMas } from "../../componentes/comun/Iconos.jsx"
import { cargarEjercicios } from "../../features/ejercicios/ejercicios.slice.js"

const normal = (t) => (t ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

const EjerciciosPage = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { lista, cargada, error } = useSelector((s) => s.ejercicios)
  const [categoria, setCategoria] = useState("")
  const [busqueda, setBusqueda] = useState("")

  useEffect(() => { dispatch(cargarEjercicios()) }, [dispatch])
  useEffect(() => { if (error) toast.error(error, { toastId: "error-ejercicios" }) }, [error])

  const visibles = lista.filter((e) =>
    (!categoria || e.categoria === categoria) &&
    (!busqueda || normal(`${e.nombre} ${e.objetivos} ${e.jugadores}`).includes(normal(busqueda))))

  return (
    <>
      <Encabezado titulo="Ejercicios" subtitulo="Biblioteca" />

      {cargada && lista.length === 0 ? (
        <section className="vacio">
          <div className="proximamente__icono"><IconoEjercicios size={40} /></div>
          <h2>Tu biblioteca está vacía</h2>
          <p>Dibujá un ejercicio en la cancha y guardalo para usarlo en cualquier sesión.</p>
          <button type="button" className="boton boton--primario" onClick={() => navigate("/ejercicios/nuevo")}>Crear ejercicio</button>
        </section>
      ) : (
        <>
          <input type="search" className="buscador" placeholder="Buscar por nombre u objetivo" value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)} aria-label="Buscar ejercicio" />
          <div className="filtros" role="radiogroup" aria-label="Categoría">
            <button type="button" role="radio" aria-checked={!categoria} className={`filtro${!categoria ? " filtro--activo" : ""}`} onClick={() => setCategoria("")}>Todos</button>
            {CATEGORIAS.map((c) => (
              <button key={c.valor} type="button" role="radio" aria-checked={categoria === c.valor}
                className={`filtro${categoria === c.valor ? " filtro--activo" : ""}`} onClick={() => setCategoria(c.valor)}>{c.nombre}</button>
            ))}
          </div>
          <div className="biblioteca">
            {visibles.map((e) => (
              <button key={e._id} type="button" className="tarjeta-ejercicio" onClick={() => navigate(`/ejercicios/${e._id}`)}>
                <Cancha diagrama={e.diagrama} titulo={`Dibujo de ${e.nombre}`} />
                <span className="tarjeta-ejercicio__texto">
                  <span className="tarjeta-ejercicio__categoria">{nombreCategoria(e.categoria)}</span>
                  <strong>{e.nombre}</strong>
                  <span className="tarjeta-ejercicio__detalle">{[e.jugadores, e.espacio, e.duracion ? `${e.duracion}'` : ""].filter(Boolean).join(" · ")}</span>
                </span>
              </button>
            ))}
          </div>
          {cargada && visibles.length === 0 && <p className="cargando-texto">No hay ejercicios con ese filtro.</p>}
        </>
      )}

      <div className="espacio-fab" />
      <button type="button" className="boton-flotante" onClick={() => navigate("/ejercicios/nuevo")} aria-label="Nuevo ejercicio">
        <IconoMas size={26} />
      </button>
    </>
  )
}

export default EjerciciosPage
