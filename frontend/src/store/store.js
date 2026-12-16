import { combineReducers, configureStore } from "@reduxjs/toolkit"
import { alExpirarSesion } from "../api/api.js"
import authReducer, { salir } from "../features/auth/auth.slice.js"
import eventosReducer from "../features/eventos/eventos.slice.js"
import microcicloReducer from "../features/microciclo/microciclo.slice.js"
import plantelReducer from "../features/plantel/plantel.slice.js"
import sesionesReducer from "../features/sesiones/sesiones.slice.js"
import ejerciciosReducer from "../features/ejercicios/ejercicios.slice.js"

const reducerDeLaApp = combineReducers({
  auth: authReducer,
  eventos: eventosReducer,
  microciclo: microcicloReducer,
  plantel: plantelReducer,
  sesiones: sesionesReducer,
  ejercicios: ejerciciosReducer,
})

// Al cerrar sesión se borra todo lo cargado en memoria.
const reducerRaiz = (state, action) =>
  reducerDeLaApp(action.type === salir.type ? { auth: state?.auth } : state, action)

export const store = configureStore({ reducer: reducerRaiz })

// Si el servidor dice que la sesión venció, se vuelve a la pantalla de ingreso.
alExpirarSesion(() => store.dispatch(salir()))
