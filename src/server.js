import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

let server;

async function startServer() {
  await connectDB();

  server = app.listen(env.PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${env.PORT}`);
    console.log(`Documentación Swagger disponible en http://localhost:${env.PORT}/api-docs`);
  });
}

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

startServer().catch((err) => {
  console.error('No se pudo iniciar el servidor:', err);
  process.exit(1);
});
