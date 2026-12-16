import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link, useNavigate, useParams } from "react-router"
import { toast } from "react-toastify"
import Cancha from "../../componentes/cancha/Cancha.jsx"
import EditorBloque from "../../componentes/cancha/EditorBloque.jsx"
import { nombreCategoria } from "../../componentes/cancha/elementos.js"
import { IconoIzquierda, IconoMas } from "../../componentes/comun/Iconos.jsx"
import { nombreTurno } from "../../componentes/calendario/reglasDia.js"
import { nombreTipoDia } from "../../componentes/microciclo/tiposDia.js"
import api from "../../api/api.js"
import { cargarSesion, eliminarSesion, guardarSesion } from "../../features/sesiones/sesiones.slice.js"
import { fechaLarga } from "../../utils/fechas.js"

const SesionPage = () => {
  const { id } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const sesion = useSelector((s) => s.sesiones.detalle[id])
  const [diaMicro, setDiaMicro] = useState(null)
  const [editor, setEditor] = useState(null) // { indice | null, biblioteca? }
  const [titulo, setTitulo] = useState("")
  const [objetivo, setObjetivo] = useState("")
  const [noExiste, setNoExiste] = useState(false)
  const [borrando, setBorrando] = useState(false)

  useEffect(() => {
    dispatch(cargarSesion(id)).then((r) => r.error && setNoExiste(true))
  }, [dispatch, id])

  useEffect(() => {
    if (!sesion) return
    setTitulo(sesion.titulo)
    setObjetivo(sesion.objetivo)
  }, [sesion?._id]) // eslint-disable-line react-hooks/exhaustive-deps

  // Qué día del microciclo es y qué se planificó (tipo, carga, minutos)
  const fecha = sesion?.fecha
  useEffect(() => {
    if (!fecha) return
    api.get("/microciclos", { params: { fecha } })
      .then(({ data }) => setDiaMicro(data.microciclo.dias.find((d) => d.fecha === fecha) ?? null))
      .catch(() => setDiaMicro(null))
  }, [fecha])

  if (noExiste) return <section className="vacio"><h2>No se encontró la sesión</h2><Link to="/sesiones">Volver</Link></section>
  if (!sesion) return <p className="cargando-texto">Cargando…</p>

  const guardar = async (cambios, mensaje) => {
    const r = await dispatch(guardarSesion({ id, cambios }))
    if (r.error) { toast.error(r.payload); return false }
    if (mensaje) toast.success(mensaje)
    return true
  }

  const guardarTextos = () => {
    if (titulo.trim() !== sesion.titulo || objetivo.trim() !== sesion.objetivo) guardar({ titulo: titulo.trim(), objetivo: objetivo.trim() })
  }

  const guardarBloque = async (bloque) => {
    const bloques = [...sesion.bloques]
    if (editor.indice === null) bloques.push(bloque)
    else bloques[editor.indice] = bloque
    if (await guardar({ bloques }, editor.indice === null ? "Bloque agregado" : "Bloque guardado")) setEditor(null)
  }

  const quitarBloque = async () => {
    if (await guardar({ bloques: sesion.bloques.filter((_, i) => i !== editor.indice) }, "Bloque quitado")) setEditor(null)
  }

  const mover = (i, paso) => {
    const bloques = [...sesion.bloques]
    const j = i + paso
    if (j < 0 || j >= bloques.length) return
    ;[bloques[i], bloques[j]] = [bloques[j], bloques[i]]
    guardar({ bloques })
  }

  const borrarSesion = async () => {
    const r = await dispatch(eliminarSesion(id))
    if (r.error) return toast.error(r.payload)
    toast.success("Sesión eliminada")
    navigate("/sesiones")
  }

  const total = sesion.bloques.reduce((t, b) => t + b.duracion, 0)
  const plan = diaMicro?.plan ?? null
  const planMin = plan?.duracion ?? 0
  const pct = planMin ? Math.min(100, (total / planMin) * 100) : 0

  return (
    <>
      <div className="volver">
        <Link to="/sesiones" className="boton-icono" aria-label="Volver a sesiones"><IconoIzquierda /></Link>
        <span>Sesiones</span>
      </div>

      <section className="cabecera-sesion">
        <div className="cabecera-sesion__fila">
          {diaMicro && <span className={`dia__md${diaMicro.etiqueta === "MD" ? " dia__md--partido" : ""}`}>{diaMicro.etiqueta}</span>}
          <div>
            <p className="cabecera-sesion__fecha">{fechaLarga(sesion.fecha)} · {nombreTurno(sesion.turno)}</p>
            <p className="cabecera-sesion__plan">
              {plan ? `${nombreTipoDia(plan.tipoDia)} · carga ${plan.carga}/10 · ${plan.duracion}' planificados`
                : diaMicro?.sugerencia ? `Sin plan en el microciclo (sugerido: ${nombreTipoDia(diaMicro.sugerencia.tipoDia)})` : "Sin plan en el microciclo"}
            </p>
          </div>
        </div>
        <input className="cabecera-sesion__titulo" value={titulo} maxLength={80} placeholder="Título de la sesión"
          onChange={(e) => setTitulo(e.target.value)} onBlur={guardarTextos} aria-label="Título de la sesión" />
        <input className="cabecera-sesion__objetivo" value={objetivo} maxLength={300} placeholder={plan?.objetivos || "Objetivo de la sesión"}
          onChange={(e) => setObjetivo(e.target.value)} onBlur={guardarTextos} aria-label="Objetivo de la sesión" />
        <div className="duracion-sesion">
          <span><b>{total}'</b>{planMin ? ` de ${planMin}' planificados` : " en total"}</span>
          {planMin > 0 && (
            <span className="duracion-sesion__pista"><span className={total > planMin ? "pasado" : ""} style={{ width: `${pct}%` }} /></span>
          )}
        </div>
      </section>

      {sesion.bloques.length === 0 && <p className="panel__vacio">Todavía no hay bloques. Armá la sesión agregando ejercicios.</p>}

      <ol className="bloques">
        {sesion.bloques.map((b, i) => (
          <li key={b._id ?? i} className="bloque-sesion">
            <button type="button" className="bloque-sesion__principal" onClick={() => setEditor({ indice: i })}>
              <span className="bloque-sesion__cabeza">
                <span className="bloque-sesion__numero">{i + 1}</span>
                <span className="bloque-sesion__fase">{b.fase || "Bloque"}</span>
                <span className="bloque-sesion__min">{b.duracion}'</span>
              </span>
              {b.ejercicio?.diagrama?.elementos?.length > 0 && <Cancha diagrama={b.ejercicio.diagrama} titulo={`Dibujo de ${b.ejercicio.nombre || "ejercicio"}`} />}
              <strong className="bloque-sesion__nombre">{b.ejercicio?.nombre || "Sin ejercicio"}</strong>
              <span className="bloque-sesion__detalle">
                {[nombreCategoria(b.ejercicio?.categoria), b.ejercicio?.jugadores, b.ejercicio?.espacio].filter(Boolean).join(" · ")}
              </span>
              {b.notas && <span className="bloque-sesion__notas">{b.notas}</span>}
            </button>
            <div className="bloque-sesion__orden">
              <button type="button" className="boton-icono" onClick={() => mover(i, -1)} disabled={i === 0} aria-label="Subir bloque">↑</button>
              <button type="button" className="boton-icono" onClick={() => mover(i, 1)} disabled={i === sesion.bloques.length - 1} aria-label="Bajar bloque">↓</button>
            </div>
          </li>
        ))}
      </ol>

      <div className="agregar-bloque">
        <button type="button" className="boton boton--primario" onClick={() => setEditor({ indice: null })}><IconoMas size={18} /> Nuevo bloque</button>
        <button type="button" className="boton boton--contorno" onClick={() => setEditor({ indice: null, biblioteca: true })}>Desde la biblioteca</button>
      </div>

      <div className="formulario__acciones formulario__acciones--separado">
        {borrando ? (
          <>
            <span className="texto-confirmar">¿Eliminar la sesión? El entrenamiento sigue en el calendario.</span>
            <button type="button" className="boton boton--secundario" onClick={() => setBorrando(false)}>No</button>
            <button type="button" className="boton boton--peligro" onClick={borrarSesion}>Sí, eliminar</button>
          </>
        ) : (
          <button type="button" className="boton boton--peligro-suave" onClick={() => setBorrando(true)}>Eliminar sesión</button>
        )}
      </div>

      {editor && (
        <EditorBloque
          key={editor.indice ?? "nuevo"}
          bloque={editor.indice === null ? null : sesion.bloques[editor.indice]}
          numero={(editor.indice ?? sesion.bloques.length) + 1}
          abrirBiblioteca={editor.biblioteca}
          onGuardar={guardarBloque}
          onEliminar={quitarBloque}
          onCancelar={() => setEditor(null)}
        />
      )}
    </>
  )
}

export default SesionPage
