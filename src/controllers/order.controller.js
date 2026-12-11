import { MenuItem } from '../models/MenuItem.js';
import { ORDER_STATUSES, Order } from '../models/Order.js';
import { AppError, asyncHandler } from '../utils/appError.js';
import { createOrderNotification } from '../utils/notificationHelper.js';
import { getPaginationParams } from '../utils/pagination.js';

const STAFF_ROLES = new Set(['restaurante', 'admin']);

export const createOrder = asyncHandler(async (req, res, next) => {
  const { items, deliveryAddress, customerNotes } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return next(new AppError('Debes incluir al menos un producto en tu pedido.', 400));
  }

  const resolvedAddress = deliveryAddress || req.user.address;
  if (!resolvedAddress) {
    return next(new AppError('Debes indicar una dirección de entrega.', 400));
  }

  const menuIds = items.map((item) => item.menuItemId);
  const menuItems = await MenuItem.find({ _id: { $in: menuIds } });
  const menuById = new Map(menuItems.map((m) => [m._id.toString(), m]));

  const orderItems = [];
  let totalAmount = 0;

  for (const requested of items) {
    const product = menuById.get(String(requested.menuItemId));
    if (!product) {
      return next(new AppError(`El plato ${requested.menuItemId} no existe.`, 404));
    }
    if (!product.available) {
      return next(new AppError(`El plato "${product.name}" no está disponible actualmente.`, 400));
    }

    const quantity = Number.parseInt(requested.quantity, 10) || 1;
    if (quantity < 1) {
      return next(new AppError('La cantidad por producto debe ser al menos 1.', 400));
    }

    const subtotal = product.price * quantity;
    totalAmount += subtotal;

    orderItems.push({
      menuItem: product._id,
      name: product.name,
      unitPrice: product.price,
      quantity,
      subtotal,
      notes: requested.notes || '',
    });
  }

  const order = await Order.create({
    customer: req.user._id,
    items: orderItems,
    totalAmount,
    deliveryAddress: resolvedAddress,
    customerNotes: customerNotes || '',
    status: 'pendiente',
    statusHistory: [
      {
        status: 'pendiente',
        note: 'Pedido enviado al restaurante',
        changedBy: req.user._id,
      },
    ],
  });

  const notification = await createOrderNotification(order);

  res.status(201).json({
    status: 'success',
    message: 'Comanda creada y enviada al restaurante.',
    data: { order, notification },
  });
});

export const getOrders = asyncHandler(async (req, res) => {
  const { status, orderNumber } = req.query;
  const { page, limit, skip } = getPaginationParams(req.query);

  const filter = {};
  if (!STAFF_ROLES.has(req.user.role)) {
    filter.customer = req.user._id;
  }
  if (status) {
    filter.status = status;
  }
  if (orderNumber) {
    filter.orderNumber = new RegExp(orderNumber, 'i');
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
    data: { orders },
  });
});

export const getOrderById = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id).populate('customer', 'name email phone');

  if (!order) {
    return next(new AppError('Comanda no encontrada.', 404));
  }

  const isOwner = order.customer._id.toString() === req.user._id.toString();
  if (!isOwner && !STAFF_ROLES.has(req.user.role)) {
    return next(new AppError('No tienes permiso para ver este pedido.', 403));
  }

  res.status(200).json({
    status: 'success',
    data: { order },
  });
});

export const updateOrderStatus = asyncHandler(async (req, res, next) => {
  const { status, note } = req.body;

  if (!status || !ORDER_STATUSES.includes(status)) {
    return next(
      new AppError(
        `Estado inválido. Valores permitidos: ${ORDER_STATUSES.join(', ')}.`,
        400,
      ),
    );
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    return next(new AppError('Comanda no encontrada.', 404));
  }

  if (order.status === 'entregado' || order.status === 'cancelado') {
    return next(
      new AppError(`No se puede modificar un pedido que ya está ${order.status}.`, 400),
    );
  }

  order.status = status;
  order.statusHistory.push({
    status,
    note: note || `Estado actualizado a ${status}`,
    changedBy: req.user._id,
  });

  await order.save();

  const notification = await createOrderNotification(order, note || '');

  res.status(200).json({
    status: 'success',
    message: `Comanda actualizada a "${status}" y aviso generado para el cliente.`,
    data: { order, notification },
  });
});

export const cancelOrder = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new AppError('Comanda no encontrada.', 404));
  }

  const isOwner = order.customer.toString() === req.user._id.toString();
  const isStaff = STAFF_ROLES.has(req.user.role);

  if (!isOwner && !isStaff) {
    return next(new AppError('No tienes permiso para cancelar este pedido.', 403));
  }

  if (isOwner && !isStaff && !['pendiente', 'confirmado'].includes(order.status)) {
    return next(
      new AppError(
        'Solo puedes cancelar un pedido mientras esté pendiente o confirmado.',
        400,
      ),
    );
  }

  if (order.status === 'entregado' || order.status === 'cancelado') {
    return next(new AppError(`El pedido ya se encuentra ${order.status}.`, 400));
  }

  const reason = req.body?.note || 'Cancelado por el usuario';
  order.status = 'cancelado';
  order.statusHistory.push({
    status: 'cancelado',
    note: reason,
    changedBy: req.user._id,
  });

  await order.save();
  const notification = await createOrderNotification(order, reason);

  res.status(200).json({
    status: 'success',
    message: 'Pedido cancelado correctamente.',
    data: { order, notification },
  });
});
