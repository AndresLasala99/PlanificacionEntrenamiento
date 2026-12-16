import { Link } from "react-router"

const NotFoundPage = () => (
  <section className="proximamente">
    <h2>Página no encontrada</h2>
    <p><Link to="/calendario">Volver al calendario</Link></p>
  </section>
)

export default NotFoundPage
