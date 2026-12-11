import mongoose from 'mongoose';

const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre del plato es obligatorio.'],
      trim: true,
      maxlength: [100, 'El nombre del plato no puede superar los 100 caracteres.'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'La descripción no puede superar los 500 caracteres.'],
    },
    price: {
      type: Number,
      required: [true, 'El precio es obligatorio.'],
      min: [0, 'El precio no puede ser negativo.'],
    },
    category: {
      type: String,
      enum: {
        values: ['hamburguesas', 'pizzas', 'empanadas', 'bebidas', 'postres', 'otros'],
        message: 'Categoría inválida.',
      },
      default: 'otros',
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    available: {
      type: Boolean,
      default: true,
    },
    preparationTimeMinutes: {
      type: Number,
      min: [1, 'El tiempo de preparación debe ser al menos 1 minuto.'],
      default: 15,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  },
);

export const MenuItem = mongoose.model('MenuItem', menuItemSchema);
