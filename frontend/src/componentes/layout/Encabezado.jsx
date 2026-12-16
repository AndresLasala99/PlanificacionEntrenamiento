import Cuenta from "./Cuenta.jsx"

const Encabezado = ({ titulo, subtitulo, children }) => (
  <header className="encabezado">
    <div>
      {subtitulo && <p className="encabezado__subtitulo">{subtitulo}</p>}
      <h1 className="encabezado__titulo">{titulo}</h1>
    </div>
    <div className="encabezado__acciones">
      {children}
      <Cuenta />
    </div>
  </header>
)

export default Encabezado
