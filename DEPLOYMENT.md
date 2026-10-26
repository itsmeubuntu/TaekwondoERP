# Deployment

The application has two deployable parts: the Express API in `server/` and the
Vite frontend in `client/`. MongoDB must be reachable from the API host.

## Render backend

Create a Render Blueprint from the repository root using `render.yaml`. It
configures the API service, health check, and a 1 GB persistent disk for
`server/uploads/`. The service and disk use Render's paid Starter plan; check
the current price before confirming.

Set `MONGO_URI` to the production MongoDB connection string and set `CLIENT_URL`
to the Vercel site's exact origin. The Blueprint generates `JWT_SECRET`.

The service runs `npm ci` and `npm start` from `server/`. Its required
environment variables are:

- `MONGO_URI`: production MongoDB connection string.
- `JWT_SECRET`: random secret of at least 32 characters. Generate one with
  `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`.
- `CLIENT_URL`: exact frontend origin(s), comma-separated if needed, for CORS.
- `PORT`: supplied by Render; the server reads it automatically.

Before first use, create the initial super-admin with `SUPER_ADMIN_EMAIL` and
`SUPER_ADMIN_PASSWORD` set in the backend environment, then run
`npm run seed:superadmin` once from `server/` (or from the Render Shell, where
the service root is already `server/`). The password must be at least 12
characters and include uppercase, lowercase, numeric, and special characters.
Keep these values private and remove the bootstrap password from the Render
environment after the account is created.

## Vercel frontend

Create a Vercel project with `client/` as its root directory. The included
`client/vercel.json` routes client-side URLs to the SPA entry point. Vercel
installs with `npm ci`, builds with `npm run build`, and publishes `dist/`.
Set `VITE_API_BASE_URL` in Vercel's production environment to the Render API
origin, for example `https://taekwondo-erp-api.onrender.com`, then redeploy.
Do not include a trailing slash.

For a same-origin deployment behind a reverse proxy, leave
`VITE_API_BASE_URL` unset and route `/api` and `/uploads` to the backend. The
production frontend no longer falls back to `localhost`.

After the first API deployment, add the Vercel site's exact origin to the
Render `CLIENT_URL` setting and redeploy the API if needed. `CLIENT_URL` is
intentionally not guessed by the Blueprint.

The API saves student images under `server/uploads/`; the Render disk is mounted
there so uploads survive restarts and redeploys.

## Before going live

- Use HTTPS for both frontend and API.
- Restrict MongoDB network access to the API host.
- Verify the deployed API root responds and test login, password change, image
  upload, and image retrieval.
- Never commit `.env` files or use local development credentials in production.
