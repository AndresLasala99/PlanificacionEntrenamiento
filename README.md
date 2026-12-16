# Planificación de Entrenamientos

App para el DT de primera: calendario, microciclo, plantel, sesiones y ejercicios.
Pensada primero para celular y tablet. Cada sección tiene su propia pantalla, con un menú abajo.

## Qué funciona hoy 
- Vista **mensual** y **semanal** (se recuerda la última que usaste). Flechas o deslizar el dedo para cambiar de mes/semana, botón "Hoy".
- Tocar un día abre un panel con lo cargado y tres botones: **Entrenamiento**, **Partido**, **Día libre**.
- Entrenamiento: turno mañana/tarde (doble turno = uno de cada), hora, título opcional, notas.
- Partido: rival, local/visitante, torneo, hora, notas.
- Tocar cualquier actividad la edita: se puede cambiar el tipo, moverla de día o eliminarla.
- Reglas: un partido por día, máximo dos entrenamientos (uno por turno), el día libre no se mezcla con nada.

## Paso 2: Microciclo
- Se arma solo entre partido y partido con los partidos del calendario. Días MD+1, MD+2 después del partido y MD-4 … MD-1 antes del próximo (se adapta si hay menos días).
- Cada día tiene tipo de día, carga planificada (0–10), duración y objetivos. Los días sin plan muestran una sugerencia típica según el MD, que se puede guardar de a uno o todas juntas.
- Gráfico de carga por día y resumen: días planificados, minutos y carga total (carga × minutos, UA).
- Flechas para ir al microciclo anterior o siguiente.

## Paso 3: Plantel
- Lista del plantel agrupada por línea (arqueros, defensas, mediocampistas, delanteros), con filtro por estado (disponible, dudoso, baja), minutos y partidos jugados.
- Ficha de cada jugador: datos, cambio rápido de estado, minutos por partido y por torneo, historial de lesiones.
- Lesiones: nombre, inicio, alta estimada y alta real. Al cargar una lesión sin alta el jugador pasa a Baja; al darle el alta vuelve a Disponible.
- Importación desde la plantilla propia `frontend/public/plantilla-plantel.xlsx` (hojas Jugadores, Minutos, Lesiones). Se lee en el navegador, muestra un resumen con las filas con problemas y recién ahí importa. Importar de nuevo actualiza (por dorsal), no duplica.

## Paso 4: Sesiones y Ejercicios
- Sesiones: lista de los entrenamientos del calendario (próximas 3 semanas y la última). Tocar uno arma su sesión.
- Cada sesión muestra el día MD y el plan del microciclo (tipo, carga, minutos) y compara los minutos de los bloques con lo planificado.
- La sesión se arma por bloques (fase, minutos, notas y ejercicio), que se pueden reordenar. Un bloque puede salir de la biblioteca o crearse en el momento y guardarse en la biblioteca.
- Editor de cancha: jugadores de dos equipos y comodines (numerados solos), conos, pelota, mini arcos y flechas de pase, desmarque y conducción. Cancha entera, media cancha o espacio reducido. Deshacer, mover, borrar y limpiar.
- Ejercicios: biblioteca con búsqueda y filtro por categoría. El bloque guarda una copia del ejercicio, así que cambiar la biblioteca no modifica sesiones ya armadas.

## Demo sin servidor
`VITE_DEMO=true npx vite build --base ./` arma una versión que funciona sola, con datos de ejemplo guardados en el navegador (ver `src/api/demo.js`).

## Publicarla
Ver [PUBLICAR.md](PUBLICAR.md): MongoDB Atlas + Render (API) + Vercel (web), todo en planes gratis.

## Cómo correrlo
Necesitás Node 20+ y MongoDB (local o Atlas).

```bash
# API
cd backend
cp .env.example .env      # poné MONGO_URI y SECRET_KEY
npm install
npm run dev               # http://localhost:3000

# Web (en otra terminal)
cd frontend
cp .env.example .env      # VITE_API_URL=http://localhost:3000/v1
npm install
npm run dev -- --host     # http://localhost:5173 (con --host lo abrís desde el celular en la misma red)
```

## Estructura
Misma arquitectura que el proyecto base (OBLIGATORIODFS):

- `backend/` Express 5 + Mongoose, API `/v1`, capas routes → middlewares (Joi) → controllers → services → model.
  - `GET /v1/eventos?desde=AAAA-MM-DD&hasta=AAAA-MM-DD`, `POST /v1/eventos`, `PATCH /v1/eventos/:id`, `DELETE /v1/eventos/:id`
  - `GET/POST /v1/jugadores`, `GET/PATCH/DELETE /v1/jugadores/:id`, `POST /v1/jugadores/importar`, `POST /v1/jugadores/:id/lesiones`, `PATCH/DELETE /v1/jugadores/:id/lesiones/:lesionId`
  - `GET /v1/sesiones?desde&hasta`, `GET/PATCH/DELETE /v1/sesiones/:id`, `POST /v1/sesiones`; `GET/POST /v1/ejercicios`, `GET/PATCH/DELETE /v1/ejercicios/:id`
  - `GET /v1/microciclos?fecha=AAAA-MM-DD` (microciclo calculado), `PUT /v1/microciclos/planes/:fecha`, `PUT /v1/microciclos/planes` (varios), `DELETE /v1/microciclos/planes/:fecha`
- `frontend/` React 19 + Vite, Redux Toolkit (`features/eventos`), react-router 7, react-hook-form, react-toastify.
  - `pages/` una pantalla por sección, `componentes/calendario/` vistas, panel del día y formulario.

## Login
- La primera vez que se abre la app no hay cuenta: se crea la del DT (nombre, email y contraseña de al menos 8 caracteres). Después ya no se pueden crear más cuentas.
- Contraseñas guardadas con bcrypt, sesión con JWT que dura 30 días (no hay que entrar todos los días en el celular).
- Todas las rutas de la API piden el token, salvo `/v1/auth/*`. Máximo 10 intentos fallidos cada 15 minutos.
- Desde el botón con la inicial (arriba a la derecha) se cambia la contraseña o se cierra la sesión.
- En el `.env` del backend hace falta `SECRET_KEY` (ver `.env.example`).
