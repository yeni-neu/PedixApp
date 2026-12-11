import { MenuItem } from '../models/MenuItem.js';
import { AppError, asyncHandler } from '../utils/appError.js';
import { getPaginationParams } from '../utils/pagination.js';

const SORT_OPTIONS = {
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  newest: { createdAt: -1 },
  name_asc: { name: 1 },
};

export const getMenuItems = asyncHandler(async (req, res) => {
  const { category, available, search, minPrice, maxPrice, sort } = req.query;
  const { page, limit, skip } = getPaginationParams(req.query);

  const filter = {};
  if (category) {
    filter.category = category;
  }
  if (available !== undefined) {
    filter.available = available === 'true';
  }
  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [{ name: regex }, { description: regex }];
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && !Number.isNaN(Number(minPrice))) {
      filter.price.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && !Number.isNaN(Number(maxPrice))) {
      filter.price.$lte = Number(maxPrice);
    }
  }

  const sortOrder = SORT_OPTIONS[sort] || { createdAt: -1 };

  const [items, total] = await Promise.all([
    MenuItem.find(filter).sort(sortOrder).skip(skip).limit(limit),
    MenuItem.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
    data: { items },
  });
});

export const getMenuItemById = asyncHandler(async (req, res, next) => {
  const item = await MenuItem.findById(req.params.id);

  if (!item) {
    return next(new AppError('Plato no encontrado en el menú.', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { item },
  });
});

export const createMenuItem = asyncHandler(async (req, res) => {
  const { name, description, price, category, imageUrl, available, preparationTimeMinutes } =
    req.body;

  const item = await MenuItem.create({
    name,
    description,
    price,
    category,
    imageUrl,
    available,
    preparationTimeMinutes,
    createdBy: req.user._id,
  });

  res.status(201).json({
    status: 'success',
    message: 'Plato agregado al menú correctamente.',
    data: { item },
  });
});

export const updateMenuItem = asyncHandler(async (req, res, next) => {
  const allowedUpdates = [
    'name',
    'description',
    'price',
    'category',
    'imageUrl',
    'available',
    'preparationTimeMinutes',
  ];

  const updates = {};
  for (const field of allowedUpdates) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  const item = await MenuItem.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!item) {
    return next(new AppError('Plato no encontrado en el menú.', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'Plato actualizado correctamente.',
    data: { item },
  });
});

export const deleteMenuItem = asyncHandler(async (req, res, next) => {
  const item = await MenuItem.findByIdAndDelete(req.params.id);

  if (!item) {
    return next(new AppError('Plato no encontrado en el menú.', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'Plato eliminado del menú.',
  });
});
