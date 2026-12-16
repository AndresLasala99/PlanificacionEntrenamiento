# Cómo publicar la app (gratis)

Son tres servicios gratuitos. Se hace una sola vez, lleva unos 20 minutos.

| Qué | Dónde | Para qué |
|---|---|---|
| Base de datos | MongoDB Atlas | Guarda calendario, plantel, sesiones, etc. |
| API (backend) | Render | La carpeta `backend/` |
| Web (frontend) | Vercel | La carpeta `frontend/`, lo que abre el DT en el celular |

Tené a mano el **email con el que el DT va a entrar** (lo vamos a llamar `DT_EMAIL`).

---

## 1. Base de datos en MongoDB Atlas

1. Entrá a https://www.mongodb.com/cloud/atlas/register y creá la cuenta.
2. Creá un cluster **gratuito (Free / M0)**. Región: la más cercana (por ejemplo São Paulo).
3. En **Database Access** creá un usuario de base de datos con contraseña (anotala; usá solo letras y números para evitar problemas en la dirección).
4. En **Network Access** agregá la IP `0.0.0.0/0` ("Allow access from anywhere"). Render gratis no tiene IP fija, por eso hace falta.
5. En el cluster tocá **Connect → Drivers** y copiá la dirección. Se ve así:
   `mongodb+srv://USUARIO:CONTRASEÑA@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
6. Agregale el nombre de la base antes del `?`:
   `mongodb+srv://USUARIO:CONTRASEÑA@cluster0.xxxxx.mongodb.net/planificacion?retryWrites=true&w=majority`
   Esa es tu **MONGO_URI**.

## 2. API en Render

1. Entrá a https://render.com y registrate con tu cuenta de GitHub.
2. **New → Blueprint** y elegí el repositorio `PlanificacionEntrenamiento`. Render lee el archivo `render.yaml` y arma el servicio `planificacion-api`.
3. Te va a pedir completar:
   - `MONGO_URI`: la del paso 1.
   - `DT_EMAIL`: el email del DT.
   - `CORS_ORIGIN`: por ahora poné `*` (lo cambiamos en el paso 4).
   - `SECRET_KEY` se genera sola.
4. **Apply / Deploy**. Cuando termine vas a tener una dirección tipo `https://planificacion-api.onrender.com`. Si la abrís tiene que mostrar `{"ok":true,...}`.

> El plan gratis de Render "se duerme" después de unos 15 minutos sin uso. La primera vez que se abre la app en el día puede tardar hasta un minuto; la pantalla de ingreso avisa cuando pasa.

## 3. Web en Vercel

1. Entrá a https://vercel.com y registrate con GitHub.
2. **Add New → Project** e importá `PlanificacionEntrenamiento`.
3. En **Root Directory** elegí `frontend`. Vercel detecta que es Vite.
4. En **Environment Variables** agregá:
   - `VITE_API_URL` = `https://planificacion-api.onrender.com/v1` (tu dirección de Render + `/v1`).
5. **Deploy**. Vas a tener una dirección tipo `https://planificacion-entrenamiento.vercel.app`.

## 4. Cerrar la API a tu web

1. Volvé a Render → `planificacion-api` → **Environment**.
2. Cambiá `CORS_ORIGIN` por la dirección de Vercel, sin barra al final (ej: `https://planificacion-entrenamiento.vercel.app`).
3. Guardá; Render se vuelve a publicar solo.

## 5. Primer ingreso del DT

1. Abrí la dirección de Vercel en el celular del DT.
2. Va a aparecer **Crear la cuenta del DT**. Usá exactamente el `DT_EMAIL` que configuraste y una contraseña de al menos 8 caracteres.
3. Para tenerla como app: en iPhone, Safari → Compartir → **Agregar a inicio**. En Android, Chrome → menú → **Agregar a la pantalla principal**.

## Después

- Cada vez que se suba código nuevo a la rama `main` de GitHub, Render y Vercel se actualizan solos.
- Si el DT se olvida la contraseña: en Atlas → Browse Collections → `usuarios`, borrar su usuario y volver a crear la cuenta desde la app (los datos del equipo no se pierden).
