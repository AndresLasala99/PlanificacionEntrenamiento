import Encabezado from "../layout/Encabezado.jsx"

const Proximamente = ({ titulo, descripcion, Icono }) => (
  <>
    <Encabezado titulo={titulo} />
    <section className="proximamente">
      <div className="proximamente__icono"><Icono size={40} /></div>
      <h2>Próximamente</h2>
      <p>{descripcion}</p>
    </section>
  </>
)

export default Proximamente
