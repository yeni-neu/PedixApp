import { Router } from 'express';
import {
  createMenuItem,
  deleteMenuItem,
  getMenuItemById,
  getMenuItems,
  updateMenuItem,
} from '../controllers/menu.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Menu
 *   description: Catálogo de comidas (lectura pública; escritura protegida para restaurante/admin)
 */

/**
 * @swagger
 * /api/menu:
 *   get:
 *     summary: Listar platos del menú con filtros por query (público)
 *     tags: [Menu]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [hamburguesas, pizzas, empanadas, bebidas, postres, otros]
 *       - in: query
 *         name: available
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Búsqueda por nombre o descripción
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [price_asc, price_desc, newest, name_asc]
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
 *         description: Lista paginada de platos disponibles
 */
router.get('/', getMenuItems);

/**
 * @swagger
 * /api/menu/{id}:
 *   get:
 *     summary: Obtener detalle de un plato por ID (público)
 *     tags: [Menu]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Plato encontrado
 *       404:
 *         description: Plato no encontrado
 */
router.get('/:id', getMenuItemById);

/**
 * @swagger
 * /api/menu:
 *   post:
 *     summary: Crear un nuevo plato en el menú (solo restaurante o admin)
 *     tags: [Menu]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - price
 *             properties:
 *               name:
 *                 type: string
 *                 example: Pizza Napolitana
 *               description:
 *                 type: string
 *                 example: Salsa de tomate, mozzarella y rodajas de tomate fresco con ajo.
 *               price:
 *                 type: number
 *                 example: 11500
 *               category:
 *                 type: string
 *                 enum: [hamburguesas, pizzas, empanadas, bebidas, postres, otros]
 *                 example: pizzas
 *               imageUrl:
 *                 type: string
 *               available:
 *                 type: boolean
 *                 default: true
 *               preparationTimeMinutes:
 *                 type: integer
 *                 default: 15
 *     responses:
 *       201:
 *         description: Plato creado
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Requiere rol restaurante o admin
 */
router.post('/', authenticate, authorize('restaurante', 'admin'), createMenuItem);

/**
 * @swagger
 * /api/menu/{id}:
 *   patch:
 *     summary: Modificar un plato existente (solo restaurante o admin)
 *     tags: [Menu]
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
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               category:
 *                 type: string
 *                 enum: [hamburguesas, pizzas, empanadas, bebidas, postres, otros]
 *               available:
 *                 type: boolean
 *               preparationTimeMinutes:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Plato actualizado
 *       403:
 *         description: Requiere rol restaurante o admin
 *       404:
 *         description: Plato no encontrado
 */
router.patch('/:id', authenticate, authorize('restaurante', 'admin'), updateMenuItem);

/**
 * @swagger
 * /api/menu/{id}:
 *   delete:
 *     summary: Eliminar un plato del menú (solo restaurante o admin)
 *     tags: [Menu]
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
 *         description: Plato eliminado
 *       403:
 *         description: Requiere rol restaurante o admin
 *       404:
 *         description: Plato no encontrado
 */
router.delete('/:id', authenticate, authorize('restaurante', 'admin'), deleteMenuItem);

export default router;
