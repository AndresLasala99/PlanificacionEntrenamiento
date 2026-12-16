import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import api, { mensajeDeError } from "../../api/api.js"

export const cargarMicrociclo = createAsyncThunk("microciclo/cargar", async (fecha, { rejectWithValue }) => {
  try {
    const { data } = await api.get("/microciclos", { params: { fecha } })
    return data.microciclo
  } catch (error) {
    return rejectWithValue(mensajeDeError(error))
  }
})

export const guardarPlanDia = createAsyncThunk("microciclo/guardarPlan", async ({ fecha, plan }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/microciclos/planes/${fecha}`, plan)
    return data.plan
  } catch (error) {
    return rejectWithValue(mensajeDeError(error))
  }
})

export const guardarVariosPlanes = createAsyncThunk("microciclo/guardarVarios", async (planes, { rejectWithValue }) => {
  try {
    const { data } = await api.put("/microciclos/planes", { planes })
    return data.planes
  } catch (error) {
    return rejectWithValue(mensajeDeError(error))
  }
})

export const quitarPlanDia = createAsyncThunk("microciclo/quitarPlan", async (fecha, { rejectWithValue }) => {
  try {
    await api.delete(`/microciclos/planes/${fecha}`)
    return fecha
  } catch (error) {
    return rejectWithValue(mensajeDeError(error))
  }
})

// Recalcula el resumen en el cliente para que se actualice al instante al editar.
export const calcularResumen = (dias) => {
  const conPlan = dias.filter((d) => d.plan && d.etiqueta !== "MD")
  return {
    diasPlanificados: conPlan.length,
    diasEntrenables: dias.filter((d) => d.sugerencia).length,
    minutos: conPlan.reduce((s, d) => s + d.plan.duracion, 0),
    cargaTotal: conPlan.reduce((s, d) => s + d.plan.carga * d.plan.duracion, 0),
  }
}

const ponerPlanes = (state, planes) => {
  if (!state.datos) return
  for (const plan of planes) {
    const dia = state.datos.dias.find((d) => d.fecha === plan.fecha)
    if (dia) dia.plan = plan
  }
  state.datos.resumen = calcularResumen(state.datos.dias)
}

const microcicloSlice = createSlice({
  name: "microciclo",
  initialState: { datos: null, cargando: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarMicrociclo.pending, (state) => {
        state.cargando = true
        state.error = null
      })
      .addCase(cargarMicrociclo.fulfilled, (state, { payload }) => {
        state.cargando = false
        state.datos = payload
      })
      .addCase(cargarMicrociclo.rejected, (state, { payload }) => {
        state.cargando = false
        state.error = payload
      })
      .addCase(guardarPlanDia.fulfilled, (state, { payload }) => ponerPlanes(state, [payload]))
      .addCase(guardarVariosPlanes.fulfilled, (state, { payload }) => ponerPlanes(state, payload))
      .addCase(quitarPlanDia.fulfilled, (state, { payload }) => {
        const dia = state.datos?.dias.find((d) => d.fecha === payload)
        if (dia) dia.plan = null
        if (state.datos) state.datos.resumen = calcularResumen(state.datos.dias)
      })
  },
})

export default microcicloSlice.reducer
