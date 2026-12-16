import Evento from "../model/evento.model.js";
import PlanDia from "../model/planDia.model.js";

const error = (status, message) => Object.assign(new Error(message), { status });

// --- fechas en texto AAAA-MM-DD (UTC para que no influya la zona horaria del servidor) ---
const aDate = (iso) => new Date(`${iso}T00:00:00Z`);
const aISO = (d) => d.toISOString().slice(0, 10);
const sumarDias = (iso, n) => {
    const d = aDate(iso);
    d.setUTCDate(d.getUTCDate() + n);
    return aISO(d);
};
const diferenciaDias = (a, b) => Math.round((aDate(b) - aDate(a)) / 86400000);

const MAX_DIAS = 21; // si entre partidos hay más días, se muestran solo los últimos
const DIAS_SIN_PARTIDO_ANTERIOR = 6;

// Sugerencia típica según el día respecto al partido. El DT la puede cambiar.
const SUGERENCIAS = {
    "MD+1": { tipoDia: "recuperacion", carga: 3, duracion: 45, objetivos: "Regenerativo titulares / compensatorio suplentes" },
    "MD+2": { tipoDia: "compensatorio", carga: 4, duracion: 60, objetivos: "" },
    "MD-6": { tipoDia: "resistencia", carga: 6, duracion: 75, objetivos: "" },
    "MD-5": { tipoDia: "fuerza", carga: 6, duracion: 75, objetivos: "" },
    "MD-4": { tipoDia: "fuerza", carga: 7, duracion: 80, objetivos: "Espacios reducidos, alta intensidad" },
    "MD-3": { tipoDia: "resistencia", carga: 8, duracion: 90, objetivos: "Espacios amplios, juego colectivo" },
    "MD-2": { tipoDia: "velocidad", carga: 5, duracion: 60, objetivos: "Velocidad, táctica de partido" },
    "MD-1": { tipoDia: "activacion", carga: 3, duracion: 45, objetivos: "Activación y pelota parada" },
};
const sugerenciaPara = (etiqueta) =>
    SUGERENCIAS[etiqueta] ?? { tipoDia: "resistencia", carga: 5, duracion: 60, objetivos: "" };

// Etiqueta MD del día: los primeros dos días después del partido son MD+1 y MD+2,
// el resto se cuenta hacia el próximo partido (MD-4 … MD-1). Ej. semana de 7 días:
// MD+1, MD+2, MD-4, MD-3, MD-2, MD-1, MD.
export const etiquetaMD = (diasDesdeAnterior, diasHastaSiguiente) => {
    if (diasHastaSiguiente === 0) return "MD";
    if (diasDesdeAnterior !== null && diasDesdeAnterior <= 2 && diasDesdeAnterior < diasHastaSiguiente) {
        return `MD+${diasDesdeAnterior}`;
    }
    return `MD-${diasHastaSiguiente}`;
};

const resumenPartido = (e) =>
    e && { _id: e._id, fecha: e.fecha, hora: e.hora, ...e.partido };

// Devuelve el microciclo que contiene a `fecha`: va desde el día siguiente a un
// partido hasta el próximo partido (incluido).
export const obtenerMicrocicloService = async (fecha) => {
    const siguiente = await Evento.findOne({ tipo: "partido", fecha: { $gte: fecha } }).sort({ fecha: 1 }).lean();
    const anterior = await Evento.findOne({ tipo: "partido", fecha: { $lt: siguiente?.fecha ?? fecha } })
        .sort({ fecha: -1 }).lean();

    if (!siguiente) {
        return { anterior: resumenPartido(anterior), siguiente: null, dias: [], resumen: null };
    }

    let desde = anterior ? sumarDias(anterior.fecha, 1) : sumarDias(siguiente.fecha, -DIAS_SIN_PARTIDO_ANTERIOR);
    if (diferenciaDias(desde, siguiente.fecha) >= MAX_DIAS) desde = sumarDias(siguiente.fecha, -(MAX_DIAS - 1));

    const [eventos, planes] = await Promise.all([
        Evento.find({ fecha: { $gte: desde, $lte: siguiente.fecha } }).sort({ turno: 1, hora: 1 }).lean(),
        PlanDia.find({ fecha: { $gte: desde, $lte: siguiente.fecha } }).lean(),
    ]);

    const dias = [];
    for (let f = desde; f <= siguiente.fecha; f = sumarDias(f, 1)) {
        const etiqueta = etiquetaMD(anterior ? diferenciaDias(anterior.fecha, f) : null, diferenciaDias(f, siguiente.fecha));
        const eventosDia = eventos.filter((e) => e.fecha === f);
        const esLibre = eventosDia.some((e) => e.tipo === "libre");
        const plan = planes.find((p) => p.fecha === f) ?? null;
        dias.push({
            fecha: f,
            etiqueta,
            eventos: eventosDia,
            esLibre,
            plan,
            sugerencia: etiqueta === "MD" || esLibre ? null : sugerenciaPara(etiqueta),
        });
    }

    // Carga de la semana = Σ carga × minutos (unidades arbitrarias, como sRPE)
    const conPlan = dias.filter((d) => d.plan && d.etiqueta !== "MD");
    const resumen = {
        diasPlanificados: conPlan.length,
        diasEntrenables: dias.filter((d) => d.sugerencia).length,
        minutos: conPlan.reduce((s, d) => s + d.plan.duracion, 0),
        cargaTotal: conPlan.reduce((s, d) => s + d.plan.carga * d.plan.duracion, 0),
    };

    return { anterior: resumenPartido(anterior), siguiente: resumenPartido(siguiente), dias, resumen };
};

export const guardarPlanDiaService = async (fecha, datos) =>
    PlanDia.findOneAndUpdate({ fecha }, { ...datos, fecha }, { upsert: true, new: true, runValidators: true }).lean();

export const guardarPlanesService = async (planes) => {
    await PlanDia.bulkWrite(
        planes.map((p) => ({ updateOne: { filter: { fecha: p.fecha }, update: { $set: p }, upsert: true } }))
    );
    return PlanDia.find({ fecha: { $in: planes.map((p) => p.fecha) } }).lean();
};

export const eliminarPlanDiaService = async (fecha) => {
    const eliminado = await PlanDia.findOneAndDelete({ fecha });
    if (!eliminado) throw error(404, "Ese día no tiene plan cargado.");
};
