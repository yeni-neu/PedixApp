import { Router } from 'express';
import {
  getMyNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '../controllers/notification.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: Avisos al usuario sobre el estado de su pedido (listo, en camino, etc.)
 */

router.use(authenticate);

/**
 * @swagger
 * /api/notifications:
 *   get:
 *     summary: Obtener mis notificaciones de estado de pedidos
 *     tags: [Notifications]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: unreadOnly
 *         schema:
 *           type: boolean
 *         description: Si es true, devuelve solo las no leídas
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [pedido_recibido, confirmado, en_preparacion, pedido_listo, en_camino, entregado, cancelado]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Lista de notificaciones del usuario y contador de no leídas
 */
router.get('/', getMyNotifications);

/**
 * @swagger
 * /api/notifications/read-all:
 *   patch:
 *     summary: Marcar todas mis notificaciones como leídas
 *     tags: [Notifications]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Todas las notificaciones marcadas como leídas
 */
router.patch('/read-all', markAllNotificationsAsRead);

/**
 * @swagger
 * /api/notifications/{id}/read:
 *   patch:
 *     summary: Marcar una notificación específica como leída
 *     tags: [Notifications]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la notificación
 *     responses:
 *       200:
 *         description: Notificación marcada como leída
 *       403:
 *         description: No pertenece al usuario autenticado
 *       404:
 *         description: Notificación no encontrada
 */
router.patch('/:id/read', markNotificationAsRead);

export default router;
