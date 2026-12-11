import { Router } from 'express';
import {
  cancelOrder,
  createOrder,
  getOrderById,
  getOrders,
  updateOrderStatus,
} from '../controllers/order.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: Pedidos de clientes y comandas del restaurante
 */

router.use(authenticate);

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Crear un pedido y enviar la comanda al restaurante
 *     tags: [Orders]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - items
 *             properties:
 *               deliveryAddress:
 *                 type: string
 *                 example: Av. Corrientes 1234, CABA
 *               customerNotes:
 *                 type: string
 *                 example: Tocar timbre 4B
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - menuItemId
 *                     - quantity
 *                   properties:
 *                     menuItemId:
 *                       type: string
 *                       example: 6757f9a1c3a1b2001234abce
 *                     quantity:
 *                       type: integer
 *                       example: 2
 *                     notes:
 *                       type: string
 *                       example: Sin cebolla
 *     responses:
 *       201:
 *         description: Comanda creada y notificación inicial enviada
 *       400:
 *         description: Pedido inválido o plato no disponible
 *       401:
 *         description: No autenticado
 */
router.post('/', createOrder);

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Listar comandas (clientes ven sus pedidos; restaurante/admin ven todas las comandas)
 *     tags: [Orders]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pendiente, confirmado, en_preparacion, listo, en_camino, entregado, cancelado]
 *       - in: query
 *         name: orderNumber
 *         schema:
 *           type: string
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
 *         description: Lista paginada de pedidos/comandas
 */
router.get('/', getOrders);

/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     summary: Ver el detalle de una comanda por ID
 *     tags: [Orders]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Detalle de la comanda
 *       403:
 *         description: No tienes permiso para ver este pedido
 *       404:
 *         description: Comanda no encontrada
 */
router.get('/:id', getOrderById);

/**
 * @swagger
 * /api/orders/{id}/status:
 *   patch:
 *     summary: Actualizar estado de la comanda y avisar al cliente (listo / en_camino / etc.)
 *     tags: [Orders]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pendiente, confirmado, en_preparacion, listo, en_camino, entregado, cancelado]
 *                 example: en_camino
 *               note:
 *                 type: string
 *                 example: Repartidor salió hace 2 minutos
 *     responses:
 *       200:
 *         description: Estado actualizado y notificación generada para el usuario
 *       403:
 *         description: Requiere rol restaurante o admin
 *       404:
 *         description: Comanda no encontrada
 */
router.patch('/:id/status', authorize('restaurante', 'admin'), updateOrderStatus);

/**
 * @swagger
 * /api/orders/{id}/cancel:
 *   patch:
 *     summary: Cancelar un pedido
 *     tags: [Orders]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               note:
 *                 type: string
 *                 example: Cambio de planes
 *     responses:
 *       200:
 *         description: Pedido cancelado y notificación creada
 *       400:
 *         description: No se puede cancelar en el estado actual
 *       403:
 *         description: Sin permisos
 */
router.patch('/:id/cancel', cancelOrder);

export default router;
