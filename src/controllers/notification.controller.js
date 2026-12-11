import { Notification } from '../models/Notification.js';
import { AppError, asyncHandler } from '../utils/appError.js';
import { getPaginationParams } from '../utils/pagination.js';

export const getMyNotifications = asyncHandler(async (req, res) => {
  const { unreadOnly, type } = req.query;
  const { page, limit, skip } = getPaginationParams(req.query);

  const filter = { recipient: req.user._id };
  if (unreadOnly === 'true') {
    filter.read = false;
  }
  if (type) {
    filter.type = type;
  }

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipient: req.user._id, read: false }),
  ]);

  res.status(200).json({
    status: 'success',
    unreadCount,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
    data: { notifications },
  });
});

export const markNotificationAsRead = asyncHandler(async (req, res, next) => {
  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    return next(new AppError('Notificación no encontrada.', 404));
  }

  if (notification.recipient.toString() !== req.user._id.toString()) {
    return next(new AppError('No tienes permiso para modificar esta notificación.', 403));
  }

  notification.read = true;
  notification.readAt = new Date();
  await notification.save();

  res.status(200).json({
    status: 'success',
    message: 'Notificación marcada como leída.',
    data: { notification },
  });
});

export const markAllNotificationsAsRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    { recipient: req.user._id, read: false },
    { $set: { read: true, readAt: new Date() } },
  );

  res.status(200).json({
    status: 'success',
    message: 'Todas las notificaciones fueron marcadas como leídas.',
    modifiedCount: result.modifiedCount,
  });
});
