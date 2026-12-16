import { esFlecha, vistaDe } from "./elementos.js"

const COLORES = { equipoA: "#1d5fd6", equipoB: "#d6332a", comodin: "#f4c20d" }
const R = 2.3 // radio de un jugador, en metros

// Líneas reglamentarias (105 x 68 m)
const Lineas = () => (
  <g fill="none" stroke="rgba(255,255,255,.85)" strokeWidth="0.35">
    <rect x="0" y="0" width="105" height="68" />
    <line x1="52.5" y1="0" x2="52.5" y2="68" />
    <circle cx="52.5" cy="34" r="9.15" />
    <circle cx="52.5" cy="34" r="0.4" fill="rgba(255,255,255,.85)" />
    {[0, 1].map((lado) => {
      const x = (d) => (lado === 0 ? d : 105 - d)
      return (
        <g key={lado}>
          <rect x={Math.min(x(0), x(16.5))} y="13.84" width="16.5" height="40.32" />
          <rect x={Math.min(x(0), x(5.5))} y="24.84" width="5.5" height="18.32" />
          <circle cx={x(11)} cy="34" r="0.4" fill="rgba(255,255,255,.85)" />
          <path d={lado === 0 ? "M16.5 26.69 A9.15 9.15 0 0 1 16.5 41.31" : "M88.5 26.69 A9.15 9.15 0 0 0 88.5 41.31"} />
          <rect x={lado === 0 ? -2 : 105} y="30.34" width="2" height="7.32" strokeWidth="0.3" />
        </g>
      )
    })}
  </g>
)

const Pasto = ({ campo }) => {
  const [x, y, w, h] = vistaDe(campo)
  const franjas = []
  for (let i = Math.floor(x / 7) * 7; i < x + w; i += 7) {
    franjas.push(<rect key={i} x={i} y={y} width="3.5" height={h} fill="rgba(255,255,255,.045)" />)
  }
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#2f8a4f" />
      {franjas}
      {campo === "libre" && <rect x="0" y="0" width="40" height="26" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth="0.25" strokeDasharray="1 0.8" />}
    </g>
  )
}

const zigzag = (x1, y1, x2, y2) => {
  const largo = Math.hypot(x2 - x1, y2 - y1)
  if (largo < 0.1) return `M${x1} ${y1}`
  const ux = (x2 - x1) / largo, uy = (y2 - y1) / largo
  const px = -uy, py = ux
  const paso = 1.2
  let d = `M${x1} ${y1}`
  const n = Math.max(2, Math.floor((largo - 2) / paso))
  for (let i = 1; i < n; i++) {
    const t = i * paso
    const o = i % 2 ? 0.6 : -0.6
    d += ` L${x1 + ux * t + px * o} ${y1 + uy * t + py * o}`
  }
  return `${d} L${x2} ${y2}`
}

export const Elemento = ({ e, indice, seleccionado }) => {
  const comun = { "data-indice": indice, className: `el${seleccionado ? " el--sel" : ""}` }
  if (esFlecha(e.tipo)) {
    const x2 = e.x2 ?? e.x, y2 = e.y2 ?? e.y
    const color = e.tipo === "conduccion" ? "#ffe066" : "#ffffff"
    const d = e.tipo === "conduccion" ? zigzag(e.x, e.y, x2, y2) : `M${e.x} ${e.y} L${x2} ${y2}`
    return (
      <g {...comun}>
        <path d={`M${e.x} ${e.y} L${x2} ${y2}`} stroke="transparent" strokeWidth="3" fill="none" />
        <path d={d} stroke={color} strokeWidth="0.45" fill="none" strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray={e.tipo === "pase" ? "1.2 0.9" : undefined} markerEnd={`url(#punta-${e.tipo === "conduccion" ? "amarilla" : "blanca"})`} />
        {seleccionado && <path d={`M${e.x} ${e.y} L${x2} ${y2}`} stroke="#ffe066" strokeOpacity=".35" strokeWidth="2.2" fill="none" strokeLinecap="round" />}
      </g>
    )
  }
  const sel = seleccionado && <circle cx={e.x} cy={e.y} r={R + 1} fill="none" stroke="#ffe066" strokeWidth="0.4" strokeDasharray="0.8 0.6" />
  if (e.tipo in COLORES) {
    return (
      <g {...comun}>
        <circle cx={e.x} cy={e.y} r={R} fill={COLORES[e.tipo]} stroke="#fff" strokeWidth="0.35" />
        {e.etiqueta && (
          <text x={e.x} y={e.y + 0.9} textAnchor="middle" fontSize="2.5" fontWeight="700"
            fill={e.tipo === "comodin" ? "#1b1b1b" : "#fff"} style={{ pointerEvents: "none" }}>{e.etiqueta}</text>
        )}
        {sel}
      </g>
    )
  }
  if (e.tipo === "cono") {
    return (
      <g {...comun}>
        <circle cx={e.x} cy={e.y} r="1.6" fill="transparent" />
        <path d={`M${e.x} ${e.y - 1.1} L${e.x + 1} ${e.y + 0.8} L${e.x - 1} ${e.y + 0.8} Z`} fill="#ff8a1f" stroke="#fff" strokeWidth="0.2" />
        {sel}
      </g>
    )
  }
  if (e.tipo === "pelota") {
    return (
      <g {...comun}>
        <circle cx={e.x} cy={e.y} r="1.6" fill="transparent" />
        <circle cx={e.x} cy={e.y} r="0.8" fill="#fff" stroke="#1b1b1b" strokeWidth="0.2" />
        {sel}
      </g>
    )
  }
  // arco (mini arco)
  return (
    <g {...comun}>
      <rect x={e.x - 0.8} y={e.y - 2.5} width="1.6" height="5" fill="rgba(255,255,255,.25)" stroke="#fff" strokeWidth="0.35" />
      {sel}
    </g>
  )
}

export const Marcadores = () => (
  <defs>
    <marker id="punta-blanca" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill="#fff" />
    </marker>
    <marker id="punta-amarilla" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill="#ffe066" />
    </marker>
  </defs>
)

export const FondoCancha = ({ campo }) => (
  <>
    <Pasto campo={campo} />
    {campo !== "libre" && <Lineas />}
  </>
)

// Dibujo de solo lectura (tarjetas de biblioteca, bloques de sesión)
const Cancha = ({ diagrama, className = "", titulo }) => {
  const campo = diagrama?.campo ?? "completa"
  return (
    <svg className={`cancha ${className}`} viewBox={vistaDe(campo).join(" ")} role="img" aria-label={titulo ?? "Dibujo del ejercicio"}>
      <Marcadores />
      <FondoCancha campo={campo} />
      {(diagrama?.elementos ?? []).map((e, i) => <Elemento key={i} e={e} indice={i} />)}
    </svg>
  )
}

export default Cancha
