import path from 'node:path';
import { fileURLToPath } from 'node:url';
import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'PedixApp API REST',
      version: '1.0.0',
      description:
        'API REST para gestión de pedidos de comida, comandas de restaurante y notificaciones de estado (listo / en camino). Autenticación con JWT en cookie HTTPOnly.',
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}`,
        description: 'Servidor local',
      },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: env.COOKIE_NAME,
          description: 'Token JWT almacenado automáticamente en cookie HTTPOnly tras iniciar sesión.',
        },
      },
      schemas: {
        ErrorResponse: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'fail' },
            message: { type: 'string', example: 'Descripción del error' },
          },
        },
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '6757f9a1c3a1b2001234abcd' },
            name: { type: 'string', example: 'Yenifer Neubauer' },
            email: { type: 'string', format: 'email', example: 'yenifer@ejemplo.com' },
            role: {
              type: 'string',
              enum: ['cliente', 'restaurante', 'admin'],
              example: 'cliente',
            },
            phone: { type: 'string', example: '+54 9 11 1234-5678' },
            address: { type: 'string', example: 'Av. Corrientes 1234, CABA' },
            isActive: { type: 'boolean', example: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        MenuItem: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '6757f9a1c3a1b2001234abce' },
            name: { type: 'string', example: 'Hamburguesa Clásica Doble' },
            description: { type: 'string', example: 'Doble medallón de carne, cheddar, lechuga y tomate.' },
            price: { type: 'number', example: 8500 },
            category: {
              type: 'string',
              enum: ['hamburguesas', 'pizzas', 'empanadas', 'bebidas', 'postres', 'otros'],
              example: 'hamburguesas',
            },
            imageUrl: { type: 'string', example: 'https://ejemplo.com/burger.jpg' },
            available: { type: 'boolean', example: true },
            preparationTimeMinutes: { type: 'integer', example: 15 },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        OrderItem: {
          type: 'object',
          properties: {
            menuItem: { type: 'string', example: '6757f9a1c3a1b2001234abce' },
            name: { type: 'string', example: 'Hamburguesa Clásica Doble' },
            unitPrice: { type: 'number', example: 8500 },
            quantity: { type: 'integer', example: 2 },
            subtotal: { type: 'number', example: 17000 },
            notes: { type: 'string', example: 'Sin cebolla' },
          },
        },
        Order: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '6757f9a1c3a1b2001234abcf' },
            orderNumber: { type: 'string', example: 'PED-20261210-4821' },
            customer: { type: 'string', example: '6757f9a1c3a1b2001234abcd' },
            items: {
              type: 'array',
              items: { $ref: '#/components/schemas/OrderItem' },
            },
            totalAmount: { type: 'number', example: 17000 },
            deliveryAddress: { type: 'string', example: 'Av. Corrientes 1234, CABA' },
            customerNotes: { type: 'string', example: 'Tocar timbre 4B' },
            status: {
              type: 'string',
              enum: [
                'pendiente',
                'confirmado',
                'en_preparacion',
                'listo',
                'en_camino',
                'entregado',
                'cancelado',
              ],
              example: 'listo',
            },
            statusHistory: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  status: { type: 'string', example: 'listo' },
                  note: { type: 'string', example: 'Pedido listo para retirar/despachar' },
                  changedBy: { type: 'string', example: '6757f9a1c3a1b2001234abd0' },
                  changedAt: { type: 'string', format: 'date-time' },
                },
              },
            },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Notification: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '6757f9a1c3a1b2001234abd1' },
            recipient: { type: 'string', example: '6757f9a1c3a1b2001234abcd' },
            order: { type: 'string', example: '6757f9a1c3a1b2001234abcf' },
            orderNumber: { type: 'string', example: 'PED-20261210-4821' },
            type: {
              type: 'string',
              enum: [
                'pedido_recibido',
                'confirmado',
                'en_preparacion',
                'pedido_listo',
                'en_camino',
                'entregado',
                'cancelado',
              ],
              example: 'pedido_listo',
            },
            title: { type: 'string', example: '¡Tu pedido está listo!' },
            message: {
              type: 'string',
              example: 'Tu pedido PED-20261210-4821 ya está listo en el restaurante.',
            },
            read: { type: 'boolean', example: false },
            readAt: { type: 'string', format: 'date-time', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  },
  apis: [path.resolve(__dirname, '../routes/*.js').replaceAll('\\', '/')],
};

export const swaggerSpec = swaggerJsdoc(options);
