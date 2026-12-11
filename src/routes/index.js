import { Router } from 'express';
import authRoutes from './auth.routes.js';
import menuRoutes from './menu.routes.js';
import notificationRoutes from './notification.routes.js';
import orderRoutes from './order.routes.js';
import userRoutes from './user.routes.js';

const router = Router();

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Verificar que la API está en funcionamiento
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Servidor operativo
 */
router.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'PedixApp API operativa',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/menu', menuRoutes);
router.use('/orders', orderRoutes);
router.use('/notifications', notificationRoutes);

export default router;
