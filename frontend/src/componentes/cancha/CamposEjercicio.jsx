import EditorCancha from "./EditorCancha.jsx"
import { CATEGORIAS } from "./elementos.js"

// Campos de un ejercicio (controlados): se usan en la biblioteca y en los bloques de sesión.
const CamposEjercicio = ({ valor, onCambiar, conDuracion = true, errores = {} }) => {
  const poner = (campo) => (ev) => onCambiar({ ...valor, [campo]: ev.target.value })
  return (
    <div className="formulario">
      <label className="campo">
        <span className="campo__etiqueta">Nombre del ejercicio</span>
        <input type="text" maxLength={80} value={valor.nombre} onChange={poner("nombre")} placeholder="Ej: Rondo 4v2 con transición"
          aria-invalid={Boolean(errores.nombre)} />
        {errores.nombre && <span className="campo__error">{errores.nombre}</span>}
      </label>

      <div className="campo">
        <span className="campo__etiqueta">Categoría</span>
        <div className="chips" role="radiogroup" aria-label="Categoría">
          {CATEGORIAS.map((c) => (
            <button key={c.valor} type="button" role="radio" aria-checked={valor.categoria === c.valor}
              className={`chip-opcion${valor.categoria === c.valor ? " chip-opcion--activa" : ""}`}
              onClick={() => onCambiar({ ...valor, categoria: c.valor })}>{c.nombre}</button>
          ))}
        </div>
      </div>

      <EditorCancha valor={valor.diagrama} onCambiar={(diagrama) => onCambiar({ ...valor, diagrama })} />

      <div className="fila">
        <label className="campo campo--ancho">
          <span className="campo__etiqueta">Jugadores</span>
          <input type="text" maxLength={60} value={valor.jugadores} onChange={poner("jugadores")} placeholder="Ej: 8v8 + 2 comodines" />
        </label>
        <label className="campo campo--ancho">
          <span className="campo__etiqueta">Espacio</span>
          <input type="text" maxLength={40} value={valor.espacio} onChange={poner("espacio")} placeholder="Ej: 40 x 30 m" />
        </label>
        {conDuracion && (
          <label className="campo campo--dorsal">
            <span className="campo__etiqueta">Minutos</span>
            <input type="number" min="0" max="180" inputMode="numeric" value={valor.duracion} onChange={poner("duracion")} />
          </label>
        )}
      </div>
      <label className="campo">
        <span className="campo__etiqueta">Objetivos</span>
        <input type="text" maxLength={300} value={valor.objetivos} onChange={poner("objetivos")} placeholder="Ej: Presión tras pérdida" />
      </label>
      <label className="campo">
        <span className="campo__etiqueta">Descripción / reglas</span>
        <textarea rows={4} maxLength={1500} value={valor.descripcion} onChange={poner("descripcion")}
          placeholder="Cómo se juega, variantes, puntuación…" />
      </label>
    </div>
  )
}

export default CamposEjercicio
