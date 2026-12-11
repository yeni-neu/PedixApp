import { Router } from 'express';
import { getMe, login, logout, register } from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Registro, inicio de sesión con cookie HTTPOnly y cierre de sesión
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Registrar un nuevo usuario cliente
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: Yenifer Neubauer
 *               email:
 *                 type: string
 *                 format: email
 *                 example: yenifer@ejemplo.com
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 example: MiClave123
 *               phone:
 *                 type: string
 *                 example: "+54 9 11 1234-5678"
 *               address:
 *                 type: string
 *                 example: Av. Corrientes 1234, CABA
 *     responses:
 *       201:
 *         description: Usuario registrado y cookie HTTPOnly establecida
 *       400:
 *         description: Datos inválidos o faltantes
 *       409:
 *         description: El correo ya está registrado
 */
router.post('/register', register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Iniciar sesión y almacenar token JWT en cookie HTTPOnly
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: yenifer@ejemplo.com
 *               password:
 *                 type: string
 *                 example: MiClave123
 *     responses:
 *       200:
 *         description: Inicio de sesión exitoso (cookie HTTPOnly seteada)
 *       401:
 *         description: Credenciales inválidas
 */
router.post('/login', login);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Cerrar sesión eliminando la cookie HTTPOnly
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Sesión cerrada correctamente
 */
router.post('/logout', logout);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Obtener el perfil del usuario autenticado
 *     tags: [Auth]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Datos del usuario actual
 *       401:
 *         description: No autenticado
 */
router.get('/me', authenticate, getMe);

export default router;
