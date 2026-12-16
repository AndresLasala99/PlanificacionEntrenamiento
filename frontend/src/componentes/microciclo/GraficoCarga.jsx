import { useState } from "react"
import { nombreTipoDia } from "./tiposDia.js"
import { DIAS_CORTOS, diaDeSemana, numeroDia } from "../../utils/fechas.js"

const ALTO = 150 // px del área de barras
const MAX = 10

// Carga planificada por día (0–10). Una sola serie: barra llena = guardado,
// barra punteada = sugerencia todavía sin guardar.
const GraficoCarga = ({ dias, onElegirDia }) => {
  const [activo, setActivo] = useState(null)
  const hayPunteadas = dias.some((d) => !d.plan && d.sugerencia)

  return (
    <figure className="grafico">
      <figcaption className="grafico__titulo">
        <span>Carga por día</span>
        <span className="grafico__escala">escala 0–10</span>
      </figcaption>

      <div className="grafico__area" style={{ height: ALTO }}>
        {[MAX / 2, MAX].map((v) => (
          <div key={v} className="grafico__guia" style={{ bottom: (v / MAX) * ALTO }}>
            <span>{v}</span>
          </div>
        ))}

        <div className="grafico__barras" style={{ gridTemplateColumns: `repeat(${dias.length}, 1fr)` }}>
          {dias.map((d) => {
            const valores = d.plan ?? d.sugerencia
            const esPartido = d.etiqueta === "MD"
            const esLibre = d.esLibre || valores?.tipoDia === "libre"
            const carga = esPartido || esLibre ? 0 : valores?.carga ?? 0
            const texto = esPartido
              ? "Partido"
              : esLibre
                ? "Libre"
                : `${carga}/10 · ${nombreTipoDia(valores.tipoDia)}${d.plan ? "" : " (sugerido)"}`
            return (
              <button key={d.fecha} type="button" className="grafico__columna"
                onClick={() => onElegirDia(d)}
                onPointerEnter={() => setActivo(d.fecha)} onPointerLeave={() => setActivo(null)}
                aria-label={`${d.etiqueta}: ${texto}`}>
                {activo === d.fecha && <span className="grafico__tooltip">{texto}</span>}
                {esPartido ? (
                  <span className="grafico__marca grafico__marca--partido">MD</span>
                ) : esLibre ? (
                  <span className="grafico__marca">L</span>
                ) : (
                  <span className={`grafico__barra${d.plan ? "" : " grafico__barra--sugerida"}`}
                    style={{ height: Math.max(4, (carga / MAX) * ALTO) }} />
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="grafico__ejes" style={{ gridTemplateColumns: `repeat(${dias.length}, 1fr)` }}>
        {dias.map((d) => (
          <span key={d.fecha} className={d.etiqueta === "MD" ? "grafico__eje--md" : ""}>
            <b>{d.etiqueta}</b>
            <small>{DIAS_CORTOS[diaDeSemana(d.fecha)].slice(0, 2)} {numeroDia(d.fecha)}</small>
          </span>
        ))}
      </div>

      {hayPunteadas && (
        <ul className="grafico__leyenda">
          <li><span className="muestra" /> Guardado</li>
          <li><span className="muestra muestra--sugerida" /> Sugerido (sin guardar)</li>
        </ul>
      )}
    </figure>
  )
}

export default GraficoCarga
