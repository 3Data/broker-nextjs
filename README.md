# brokers-appdir

Ejemplo de integración de un partner de brokers con Next.js (App Router): lista las salas,
abre una con el player de brokers y la controla con
[`@pw2016/pw-player-communicator`](https://github.com/3Data/pw-player-communicator).
Se usa en local para probar y está desplegado en Vercel como ejemplo usable.

## Cómo funciona

Todo lo que necesita credenciales pasa en el servidor (`src/shared/api.js`, marcado
`server-only`):

1. **Token del partner:** `POST /partner` con `BROKER_ID` y `PARTNER_SECRET`. La respuesta
   se cachea 1 h (`fetch` con `revalidate`).
2. **Salas:** la portada (`src/app/page.js`) pide `/rooms/oc` y enlaza cada una a
   `/webcam/{nick}`.
3. **Sala:** `src/app/webcam/[nick]/page.js` pide la performer (`/performer/{nick}`) y el
   iframe (`/brokers/iframe`), con un usuario de pruebas fijo y `pruebas=1`.
4. **Player:** el navegador monta el `video-frame` que devuelve la API, donde el player
   v3 lleva toda la sala, chat incluido; no hay `chat-frame`. El communicator vive lo
   que vive la sala (`src/shared/useCommunicator.js`): se crea con su `sessionToken` al
   entrar y se destruye (`destroy()`) al salir, también al cambiar de sala sin recargar.
   Volumen, cam, privado, VIP y el chat van por él.
5. **Propinas:** los botones **Propina 1** y **Toy 2** las envían desde el servidor, como
   un partner real (`POST /brokers/tip`). La action se define dentro de la página y
   captura el token con el que se pidió el iframe: Next lo cifra antes de enviarlo al
   navegador, así que el cliente nunca lo tiene en claro.

Cada `POST /partner` revoca el token anterior del partner, y con él los iframes abiertos
(`/brokers/connect` responde 403). Por eso la propina no pide un token nuevo, y por eso
en local, tras hacer pruebas, la demo de Vercel puede fallar hasta que renueve el suyo.

El chat lo pinta la página con los mensajes que llegan por el communicator
(`chatMessage`) y envía con `sendMessage`. Si la página tuviera un `chat-frame`, o el
player fuera v2, el communicator 3 lo avisa en la consola.

## Puesta en marcha

```bash
npm install
npm run dev   # http://localhost:3001
```

Las variables van en `.env.local` (`.env` es solo la plantilla). Todas se leen en el
servidor: no lleves ninguna a `NEXT_PUBLIC_`.

| Variable | |
|---|---|
| `API_URL` | API de brokers, p. ej. `https://apiv2.olecams.com` |
| `APP_ID` | app del partner |
| `BROKER_ID`, `PARTNER_SECRET` | credenciales del partner para `POST /partner` |
| `BASIC_AUTH_USER`, `BASIC_AUTH_PASSWORD` | basic auth de todas las páginas (`src/proxy.js`). Vacías, se entra con usuario y contraseña vacíos |
| `PLAYER_V3_HOST` | opcional, ver abajo |

## Probar otro player v3

Con `PLAYER_V3_HOST` (p. ej. `http://localhost:3201/`, un v3 arrancado en local), los
iframes se cargan desde ese host en vez del que devuelve la API, con la misma ruta y el
mismo `sessionToken`. Sin la variable, se usan las URLs de la API tal cual.

Para probar contra staging, `API_URL` tiene que ser `https://stagingapiv2.olecams.com` y
el player también tiene que usar la API de staging (`sendMessage("enabledevbug-devapi=1")`
en el chat y recargar).

## Despliegue

En Vercel, con las mismas variables en el proyecto. Las server actions solo valen para el
build que las generó: tras un despliegue, una sala abierta antes tiene que recargarse para
enviar propinas.
