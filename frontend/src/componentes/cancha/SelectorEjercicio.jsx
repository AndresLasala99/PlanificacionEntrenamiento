import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import HojaInferior from "../calendario/HojaInferior.jsx"
import Cancha from "./Cancha.jsx"
import { nombreCategoria } from "./elementos.js"
import { cargarEjercicios } from "../../features/ejercicios/ejercicios.slice.js"

const normal = (t) => (t ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

// Lista de la biblioteca para elegir un ejercicio.
const SelectorEjercicio = ({ onElegir, onCerrar }) => {
  const dispatch = useDispatch()
  const { lista, cargada } = useSelector((s) => s.ejercicios)
  const [busqueda, setBusqueda] = useState("")
  useEffect(() => { if (!cargada) dispatch(cargarEjercicios()) }, [dispatch, cargada])
  const visibles = lista.filter((e) => !busqueda || normal(`${e.nombre} ${e.objetivos}`).includes(normal(busqueda)))

  return (
    <HojaInferior titulo="Elegir de la biblioteca" onCerrar={onCerrar}>
      <input type="search" className="buscador" placeholder="Buscar" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} aria-label="Buscar ejercicio" />
      {cargada && lista.length === 0 && <p className="panel__vacio">Todavía no guardaste ejercicios en la biblioteca.</p>}
      <div className="selector-ejercicios">
        {visibles.map((e) => (
          <button key={e._id} type="button" className="fila-ejercicio" onClick={() => onElegir(e)}>
            <Cancha diagrama={e.diagrama} />
            <span>
              <strong>{e.nombre}</strong>
              <small>{[nombreCategoria(e.categoria), e.jugadores, e.duracion ? `${e.duracion}'` : ""].filter(Boolean).join(" · ")}</small>
            </span>
          </button>
        ))}
      </div>
    </HojaInferior>
  )
}

export default SelectorEjercicio
