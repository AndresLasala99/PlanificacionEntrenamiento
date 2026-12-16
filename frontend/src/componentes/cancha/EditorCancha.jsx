import { useRef, useState } from "react"
import { Elemento, FondoCancha, Marcadores } from "./Cancha.jsx"
import { CAMPOS, HERRAMIENTAS, esFlecha, esJugador, vistaDe } from "./elementos.js"

const IconoHerramienta = ({ tipo }) => {
  const e = esFlecha(tipo) ? { tipo, x: 2, y: 8, x2: 14, y2: 4 } : { tipo, x: 8, y: 6, etiqueta: tipo === "comodin" ? "C" : "" }
  if (tipo === "mover") {
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 3l14 8-6 1.5L10 19z" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 16 12" width="30" height="22">
      <Marcadores />
      <rect width="16" height="12" rx="2" fill="#2f8a4f" />
      <Elemento e={e} indice={-1} />
    </svg>
  )
}

// Editor de cancha: elegís una herramienta y tocás la cancha.
// Jugadores/conos/pelota/arco: un toque los pone. Flechas: arrastrar de inicio a fin.
// Mover: arrastrar un elemento; tocarlo lo selecciona para borrarlo.
const EditorCancha = ({ valor, onCambiar }) => {
  const svgRef = useRef(null)
  const [herramienta, setHerramienta] = useState("equipoA")
  const [seleccion, setSeleccion] = useState(null)
  const [historial, setHistorial] = useState([])
  const arrastre = useRef(null)

  const { campo, elementos } = valor
  const [vx, vy, vw, vh] = vistaDe(campo)

  const guardarHistorial = () => setHistorial((h) => [...h.slice(-30), valor])
  const cambiar = (nuevos) => onCambiar({ ...valor, elementos: nuevos })

  const punto = (ev) => {
    const svg = svgRef.current
    const p = svg.createSVGPoint()
    p.x = ev.clientX
    p.y = ev.clientY
    const q = p.matrixTransform(svg.getScreenCTM().inverse())
    const limitar = (v, min, max) => Math.round(Math.min(max - 1, Math.max(min + 1, v)) * 10) / 10
    return { x: limitar(q.x, vx, vx + vw), y: limitar(q.y, vy, vy + vh) }
  }

  const siguienteNumero = (tipo) => {
    const usados = elementos.filter((e) => e.tipo === tipo).map((e) => Number(e.etiqueta)).filter(Number.isFinite)
    let n = 1
    while (usados.includes(n)) n++
    return tipo === "comodin" ? "C" : String(n)
  }

  const alPresionar = (ev) => {
    ev.preventDefault()
    svgRef.current.setPointerCapture(ev.pointerId)
    const p = punto(ev)
    const indice = Number(ev.target.closest("[data-indice]")?.dataset.indice ?? -1)

    if (herramienta === "mover") {
      if (indice >= 0) {
        guardarHistorial()
        setSeleccion(indice)
        arrastre.current = { modo: "mover", indice, desde: p, original: elementos[indice] }
      } else setSeleccion(null)
      return
    }
    guardarHistorial()
    const def = HERRAMIENTAS.find((h) => h.valor === herramienta)
    if (def.flecha) {
      const nuevo = { tipo: herramienta, x: p.x, y: p.y, x2: p.x, y2: p.y, etiqueta: "" }
      cambiar([...elementos, nuevo])
      arrastre.current = { modo: "flecha", indice: elementos.length }
    } else {
      const nuevo = { tipo: herramienta, x: p.x, y: p.y, x2: null, y2: null, etiqueta: esJugador(herramienta) ? siguienteNumero(herramienta) : "" }
      cambiar([...elementos, nuevo])
      setSeleccion(elementos.length)
    }
  }

  const alMover = (ev) => {
    const a = arrastre.current
    if (!a) return
    const p = punto(ev)
    const lista = [...elementos]
    if (a.modo === "flecha") {
      lista[a.indice] = { ...lista[a.indice], x2: p.x, y2: p.y }
    } else {
      const dx = p.x - a.desde.x, dy = p.y - a.desde.y
      const o = a.original
      lista[a.indice] = { ...o, x: o.x + dx, y: o.y + dy, ...(esFlecha(o.tipo) && { x2: o.x2 + dx, y2: o.y2 + dy }) }
    }
    cambiar(lista)
  }

  const alSoltar = () => {
    const a = arrastre.current
    arrastre.current = null
    if (a?.modo === "flecha") {
      const f = elementos[a.indice]
      if (f && Math.hypot(f.x2 - f.x, f.y2 - f.y) < 2) { // fue un toque, no un arrastre
        cambiar(elementos.filter((_, i) => i !== a.indice))
        setHistorial((h) => h.slice(0, -1))
      } else setSeleccion(a.indice)
    }
  }

  const deshacer = () => {
    if (!historial.length) return
    onCambiar(historial[historial.length - 1])
    setHistorial((h) => h.slice(0, -1))
    setSeleccion(null)
  }

  const borrar = () => {
    if (seleccion === null) return
    guardarHistorial()
    cambiar(elementos.filter((_, i) => i !== seleccion))
    setSeleccion(null)
  }

  const limpiar = () => {
    if (!elementos.length) return
    guardarHistorial()
    cambiar([])
    setSeleccion(null)
  }

  return (
    <div className="editor-cancha">
      <div className="herramientas" role="toolbar" aria-label="Herramientas de dibujo">
        {HERRAMIENTAS.map((h) => (
          <button key={h.valor} type="button" aria-pressed={herramienta === h.valor}
            className={`herramienta${herramienta === h.valor ? " herramienta--activa" : ""}`}
            onClick={() => { setHerramienta(h.valor); if (h.valor !== "mover") setSeleccion(null) }}>
            <IconoHerramienta tipo={h.valor} />
            <span>{h.nombre}</span>
          </button>
        ))}
      </div>

      <svg ref={svgRef} className="cancha cancha--editable" viewBox={`${vx} ${vy} ${vw} ${vh}`}
        onPointerDown={alPresionar} onPointerMove={alMover} onPointerUp={alSoltar} onPointerCancel={alSoltar}
        role="application" aria-label="Cancha para dibujar">
        <Marcadores />
        <FondoCancha campo={campo} />
        {elementos.map((e, i) => <Elemento key={i} e={e} indice={i} seleccionado={seleccion === i} />)}
      </svg>

      <div className="editor-cancha__acciones">
        <select className="selector selector--chico" value={campo} aria-label="Tipo de cancha"
          onChange={(e) => { guardarHistorial(); onCambiar({ ...valor, campo: e.target.value }) }}>
          {CAMPOS.map((c) => <option key={c.valor} value={c.valor}>{c.nombre}</option>)}
        </select>
        <button type="button" className="boton boton--chico" onClick={deshacer} disabled={!historial.length}>Deshacer</button>
        <button type="button" className="boton boton--chico" onClick={borrar} disabled={seleccion === null}>Borrar</button>
        <button type="button" className="boton boton--chico" onClick={limpiar} disabled={!elementos.length}>Limpiar</button>
      </div>
      <p className="editor-cancha__ayuda">
        {herramienta === "mover" ? "Arrastrá para mover. Tocá un elemento y \"Borrar\" para quitarlo."
          : HERRAMIENTAS.find((h) => h.valor === herramienta)?.flecha ? "Arrastrá el dedo desde donde empieza hasta donde termina."
            : "Tocá la cancha para ponerlo. Con \"Mover\" lo acomodás."}
      </p>
    </div>
  )
}

export default EditorCancha
