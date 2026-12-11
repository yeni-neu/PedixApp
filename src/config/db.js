import mongoose from 'mongoose';
import { env } from './env.js';

import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);

/**
 * Conecta la aplicación al clúster de MongoDB Atlas usando Mongoose.
 */
export async function connectDB() {
  try {
    const conn = await mongoose.connect(env.MONGODB_URI);
    console.log(`MongoDB Atlas conectado: ${conn.connection.host}`);
  } catch (error) {
    console.error('Error al conectar con MongoDB Atlas:', error.message);
    throw error;
  }
}
