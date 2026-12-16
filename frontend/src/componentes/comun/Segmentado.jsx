// Selector de botones grandes (más cómodo que un <select> en el celular).
const Segmentado = ({ opciones, valor, onCambiar, nombre, className = "" }) => (
  <div className={`segmentado ${className}`} role="radiogroup" aria-label={nombre}>
    {opciones.map((o) => (
      <button key={o.valor} type="button" role="radio" aria-checked={valor === o.valor}
        className={`segmentado__opcion${valor === o.valor ? " segmentado__opcion--activa" : ""}${o.clase ? ` ${o.clase}` : ""}`}
        disabled={o.deshabilitado} onClick={() => onCambiar(o.valor)}>
        {o.nombre}
      </button>
    ))}
  </div>
)

export default Segmentado
