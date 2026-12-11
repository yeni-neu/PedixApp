import { Notification } from '../models/Notification.js';

const STATUS_NOTIFICATION_MAP = {
  pendiente: {
    type: 'pedido_recibido',
    title: 'Pedido recibido',
    buildMessage: (orderNumber) =>
      `Recibimos tu pedido ${orderNumber}. El restaurante lo revisará en breve.`,
  },
  confirmado: {
    type: 'confirmado',
    title: 'Pedido confirmado',
    buildMessage: (orderNumber) =>
      `El restaurante confirmó tu comanda ${orderNumber}.`,
  },
  en_preparacion: {
    type: 'en_preparacion',
    title: 'Tu comida se está preparando',
    buildMessage: (orderNumber) =>
      `La cocina ya está preparando tu pedido ${orderNumber}.`,
  },
  listo: {
    type: 'pedido_listo',
    title: '¡Tu pedido ya está listo!',
    buildMessage: (orderNumber) =>
      `Tu pedido ${orderNumber} ya está listo en el restaurante.`,
  },
  en_camino: {
    type: 'en_camino',
    title: '¡Tu pedido va en camino!',
    buildMessage: (orderNumber) =>
      `Tu pedido ${orderNumber} salió del restaurante y va en camino hacia tu domicilio.`,
  },
  entregado: {
    type: 'entregado',
    title: 'Pedido entregado',
    buildMessage: (orderNumber) =>
      `Tu pedido ${orderNumber} fue marcado como entregado. ¡Buen provecho!`,
  },
  cancelado: {
    type: 'cancelado',
    title: 'Pedido cancelado',
    buildMessage: (orderNumber) =>
      `Tu pedido ${orderNumber} fue cancelado.`,
  },
};

/**
 * Genera y guarda una notificación en MongoDB para avisar al usuario sobre su pedido.
 */
export async function createOrderNotification(order, customNote = '') {
  const template = STATUS_NOTIFICATION_MAP[order.status];
  if (!template) {
    return null;
  }

  const baseMessage = template.buildMessage(order.orderNumber);
  const fullMessage = customNote ? `${baseMessage} Nota: ${customNote}` : baseMessage;

  return Notification.create({
    recipient: order.customer._id ? order.customer._id : order.customer,
    order: order._id,
    orderNumber: order.orderNumber,
    type: template.type,
    title: template.title,
    message: fullMessage,
  });
}
