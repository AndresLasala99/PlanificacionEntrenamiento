import { useState } from "react"
import { useDispatch } from "react-redux"
import { toast } from "react-toastify"
import PantallaCompleta from "../comun/PantallaCompleta.jsx"
import CamposEjercicio from "./CamposEjercicio.jsx"
import SelectorEjercicio from "./SelectorEjercicio.jsx"
import { diagramaVacio } from "./elementos.js"
import { crearEjercicio } from "../../features/ejercicios/ejercicios.slice.js"

export const FASES = ["Entrada en calor", "Activación", "Parte principal", "Juego final", "Vuelta a la calma"]

const ejercicioDeBloque = (e = {}) => ({
  nombre: e.nombre ?? "", categoria: e.categoria || "tactico", duracion: 0, jugadores: e.jugadores ?? "", espacio: e.espacio ?? "",
  objetivos: e.objetivos ?? "", descripcion: e.descripcion ?? "", diagrama: e.diagrama ?? diagramaVacio(), origenId: e.origenId ?? null,
})

// Editar (o crear) un bloque de la sesión: fase, minutos, notas y el ejercicio con su dibujo.
const EditorBloque = ({ bloque, numero, onGuardar, onEliminar, onCancelar, abrirBiblioteca = false }) => {
  const dispatch = useDispatch()
  const [fase, setFase] = useState(bloque?.fase ?? "Parte principal")
  const [duracion, setDuracion] = useState(bloque?.duracion ?? 20)
  const [notas, setNotas] = useState(bloque?.notas ?? "")
  const [ejercicio, setEjercicio] = useState(ejercicioDeBloque(bloque?.ejercicio))
  const [eligiendo, setEligiendo] = useState(abrirBiblioteca)
  const [guardandoBiblioteca, setGuardandoBiblioteca] = useState(false)
  const [borrando, setBorrando] = useState(false)

  const elegir = (e) => {
    setEjercicio(ejercicioDeBloque({ ...e, origenId: e._id }))
    if (e.duracion) setDuracion(e.duracion)
    setEligiendo(false)
  }

  const aBiblioteca = async () => {
    if (!ejercicio.nombre.trim()) return toast.error("Poné un nombre al ejercicio para guardarlo en la biblioteca.")
    setGuardandoBiblioteca(true)
    const { origenId, ...resto } = ejercicio
    const r = await dispatch(crearEjercicio({ ...resto, nombre: resto.nombre.trim(), duracion: Number(duracion) || 0 }))
    setGuardandoBiblioteca(false)
    if (r.error) return toast.error(r.payload)
    setEjercicio({ ...ejercicio, origenId: r.payload._id })
    toast.success("Guardado en la biblioteca")
  }

  const guardar = () => {
    const { duracion: _, ...ej } = ejercicio
    onGuardar({
      ...(bloque?._id && { _id: bloque._id }),
      fase: fase.trim(), duracion: Number(duracion) || 0, notas: notas.trim(),
      ejercicio: { ...ej, nombre: ej.nombre.trim(), jugadores: ej.jugadores.trim(), espacio: ej.espacio.trim(), objetivos: ej.objetivos.trim(), descripcion: ej.descripcion.trim() },
    })
  }

  return (
    <PantallaCompleta titulo={bloque ? `Bloque ${numero}` : "Nuevo bloque"} onCancelar={onCancelar} onGuardar={guardar}>
      <div className="formulario">
        <div className="campo">
          <span className="campo__etiqueta">Fase</span>
          <div className="chips" role="radiogroup" aria-label="Fase">
            {FASES.map((f) => (
              <button key={f} type="button" role="radio" aria-checked={fase === f}
                className={`chip-opcion${fase === f ? " chip-opcion--activa" : ""}`} onClick={() => setFase(f)}>{f}</button>
            ))}
          </div>
        </div>
        <div className="fila">
          <label className="campo campo--dorsal">
            <span className="campo__etiqueta">Minutos</span>
            <input type="number" min="0" max="180" inputMode="numeric" value={duracion} onChange={(e) => setDuracion(e.target.value)} />
          </label>
          <label className="campo campo--ancho">
            <span className="campo__etiqueta">Notas del bloque</span>
            <input type="text" maxLength={500} value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Ej: 3 series de 4' con 1' de pausa" />
          </label>
        </div>
        <div className="bloque-biblioteca">
          <button type="button" className="boton boton--contorno" onClick={() => setEligiendo(true)}>Elegir de la biblioteca</button>
          <button type="button" className="boton boton--chico" onClick={aBiblioteca} disabled={guardandoBiblioteca || Boolean(ejercicio.origenId)}>
            {ejercicio.origenId ? "Está en la biblioteca" : guardandoBiblioteca ? "Guardando…" : "Guardar en la biblioteca"}
          </button>
        </div>
      </div>

      <h3 className="subtitulo-seccion">Ejercicio</h3>
      <CamposEjercicio valor={ejercicio} onCambiar={(v) => setEjercicio(v)} conDuracion={false} />

      {bloque && onEliminar && (
        <div className="formulario__acciones formulario__acciones--separado">
          {borrando ? (
            <>
              <button type="button" className="boton boton--secundario" onClick={() => setBorrando(false)}>No</button>
              <button type="button" className="boton boton--peligro" onClick={onEliminar}>Sí, quitar bloque</button>
            </>
          ) : (
            <button type="button" className="boton boton--peligro-suave" onClick={() => setBorrando(true)}>Quitar bloque</button>
          )}
        </div>
      )}

      {eligiendo && <SelectorEjercicio onElegir={elegir} onCerrar={() => setEligiendo(false)} />}
    </PantallaCompleta>
  )
}

export default EditorBloque
