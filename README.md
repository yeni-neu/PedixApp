# PedixApp API REST

API REST desarrollada con **Node.js**, **Express** y **Módulos ECMAScript (ESM)** para gestionar pedidos de comida (estilo PedixApp), recepción de comandas en restaurante y avisos automáticos al cliente cuando su pedido pasa a estado **listo** o **en camino**.

## Tecnologías y características principales

- **Node.js + JavaScript (ESM)**: uso estricto de `import` / `export` (`"type": "module"` en `package.json`).
- **MongoDB Atlas + Mongoose**: modelos para usuarios (`User`), platos (`MenuItem`), comandas (`Order`) y avisos (`Notification`).
- **Seguridad y autenticación**:
  - Contraseñas encriptadas con `bcryptjs` antes de guardarse en la base de datos.
  - Tokens **JWT** (`jsonwebtoken`) almacenados en **cookies HTTPOnly** (`cookie-parser`) para proteger frente a ataques XSS.
  - Middlewares de autenticación (`authenticate`) y autorización por rol (`authorize`).
  - Variables sensibles gestionadas mediante `.env` (`dotenv`).
- **Manejo estándar de errores en Node/Express**:
  - Manejador de rutas no encontradas (`404`).
  - Manejador global de errores de 4 argumentos `(err, req, res, next)`.
- **Parámetros URL (`req.params`) y Query (`req.query`)**: filtros, búsqueda, paginación y recursos por ID.
- **Documentación interactiva con Swagger** (`/api-docs`).

---

## Requisitos previos

- **Node.js** v18 o superior (recomendado v20+).
- **npm** v9 o superior.
- Una cuenta y un clúster gratuito en **MongoDB Atlas**.

---

## Cómo configurar MongoDB Atlas

1. Ingresa a [MongoDB Atlas](https://www.mongodb.com/atlas) y crea un clúster (por ejemplo, `M0` gratuito).
2. En **Database Access**, crea un usuario de base de datos con contraseña y permisos de lectura/escritura.
3. En **Network Access**, agrega tu IP actual (o `0.0.0.0/0` temporalmente durante desarrollo).
4. En **Database -> Connect -> Drivers**, copia la cadena de conexión `mongodb+srv://...` y reemplaza `<usuario>`, `<password>` y el nombre de la base (por ejemplo `pedixapp`).

---

## Instalación y ejecución

1. **Instalar dependencias**:

   ```bash
   npm install
   ```

2. **Configurar variables de entorno**:

   Copia el archivo `.env.example` y renómbralo a `.env`:

   ```bash
   cp .env.example .env
   ```

   *(En Windows PowerShell puedes usar `Copy-Item .env.example .env`)*

   Edita `.env` con tus datos reales:

   ```env
   PORT=3000
   NODE_ENV=development
   MONGODB_URI=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/pedixapp?retryWrites=true&w=majority
   JWT_SECRET=una_clave_secreta_larga_y_segura
   JWT_EXPIRES_IN=7d
   COOKIE_NAME=pedix_token
   CORS_ORIGIN=http://localhost:5173
   ```

3. **Ejecutar el servidor**:

   - Modo desarrollo (con recarga automática usando `nodemon`):

     ```bash
     npm run dev
     ```

   - Modo producción:

     ```bash
     npm start
     ```

4. **Verificar funcionamiento y abrir Swagger**:

   - Healthcheck: `http://localhost:3000/api/health`
   - Documentación Swagger UI: `http://localhost:3000/api-docs`
   - Especificación OpenAPI JSON: `http://localhost:3000/api-docs.json`

---

## Roles y flujo de prueba recomendado

El sistema maneja tres roles:

- `cliente`: rol asignado por defecto al registrarse. Puede consultar el menú, crear pedidos, cancelar pedidos propios pendientes/confirmados y ver sus notificaciones.
- `restaurante`: puede crear, modificar y eliminar platos del menú, ver todas las comandas y actualizar su estado (`confirmado`, `en_preparacion`, `listo`, `en_camino`, `entregado`, `cancelado`), disparando notificaciones automáticas al cliente.
- `admin`: acceso completo a gestión de usuarios, roles, menú y comandas.

### Cómo habilitar el primer usuario `admin` o `restaurante`

Por seguridad, `POST /api/auth/register` siempre registra usuarios con rol `cliente`. Para probar endpoints de restaurante/admin:

1. Registra un usuario mediante `POST /api/auth/register`.
2. Desde **MongoDB Atlas -> Browse Collections** (o MongoDB Compass), busca ese documento en la colección `users` y cambia `"role": "cliente"` por `"role": "admin"` (o `"restaurante"`).
3. Inicia sesión nuevamente con `POST /api/auth/login` para que la cookie HTTPOnly reciba el nuevo rol en el token JWT.
4. A partir de ahí, un `admin` puede promover o cambiar roles de otros usuarios desde `PATCH /api/users/:id/role`.

### Flujo completo de pedido y aviso al cliente

1. **Lectura pública del menú**: `GET /api/menu?category=hamburguesas&available=true` (no requiere autenticación).
2. **Registro / Login**: `POST /api/auth/register` o `POST /api/auth/login` (guarda el JWT en cookie HTTPOnly `pedix_token`).
3. **Creación de comanda**: `POST /api/orders` con los `menuItemId` y cantidades. El servidor calcula precios y totales y genera la notificación `pedido_recibido`.
4. **Actualización en cocina (rol `restaurante` o `admin`)**: `PATCH /api/orders/:id/status` con `{"status": "listo"}` o `{"status": "en_camino"}`. Esto actualiza la comanda y crea automáticamente una notificación para el cliente (`¡Tu pedido ya está listo!` / `¡Tu pedido va en camino!`).
5. **Consulta de avisos por el cliente**: `GET /api/notifications?unreadOnly=true` y marcado como leída con `PATCH /api/notifications/:id/read`.

---

## Resumen de endpoints

| Recurso | Método | Ruta | Acceso |
| --- | --- | --- | --- |
| Salud | `GET` | `/api/health` | Público |
| Auth | `POST` | `/api/auth/register` | Público |
| Auth | `POST` | `/api/auth/login` | Público |
| Auth | `POST` | `/api/auth/logout` | Público |
| Auth | `GET` | `/api/auth/me` | Autenticado |
| Usuarios | `GET` | `/api/users` | `admin` |
| Usuarios | `GET` | `/api/users/:id` | Dueño o `admin` |
| Usuarios | `PATCH` | `/api/users/:id` | Dueño o `admin` |
| Usuarios | `PATCH` | `/api/users/:id/role` | `admin` |
| Usuarios | `DELETE` | `/api/users/:id` | Dueño o `admin` |
| Menú | `GET` | `/api/menu` | Público |
| Menú | `GET` | `/api/menu/:id` | Público |
| Menú | `POST` | `/api/menu` | `restaurante` / `admin` |
| Menú | `PATCH` | `/api/menu/:id` | `restaurante` / `admin` |
| Menú | `DELETE` | `/api/menu/:id` | `restaurante` / `admin` |
| Comandas | `POST` | `/api/orders` | Autenticado |
| Comandas | `GET` | `/api/orders` | Autenticado |
| Comandas | `GET` | `/api/orders/:id` | Dueño o `restaurante`/`admin` |
| Comandas | `PATCH` | `/api/orders/:id/status` | `restaurante` / `admin` |
| Comandas | `PATCH` | `/api/orders/:id/cancel` | Dueño o `restaurante`/`admin` |
| Notificaciones | `GET` | `/api/notifications` | Autenticado |
| Notificaciones | `PATCH` | `/api/notifications/read-all` | Autenticado |
| Notificaciones | `PATCH` | `/api/notifications/:id/read` | Dueño de la notificación |
