# AdonisJS with AppSignal integration

This is a minimal reproduction setup of an AdonisJS application with AppSignal integration.

It includes the AppSignal agent, and the pino transport for logs.

The [`tracer_middleware.ts`](app/middleware/tracer_middleware.ts) is registered in [`start/kernel.ts`](start/kernel.ts) and creates a span for each request.

The [`logger_middleware.ts`](app/middleware/logger_middleware.ts) is registered in the same file and logs the request.

To run the application locally and push data to AppSignal, you need to create a `.env` file with your AppSignal push API key.

Then, build the application and start the server:

```bash
npm run build
cp .env build/.env
cd build
npm ci --omit="dev"
npm run start
```

It will run on `http://localhost:3333`, you can query the endpoints defined in `start/routes.ts`.
