import { Provider } from '@nestjs/common';
import { Pool } from 'pg';

export const PG_POOL = 'PG_POOL';

export const databaseProvider: Provider = {
  provide: PG_POOL,
  useFactory: async () => {
    if (!process.env.DATABASE_URL) return null;
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined });
    await pool.query(`
      CREATE TABLE IF NOT EXISTS clientes (id SERIAL PRIMARY KEY, nombre TEXT NOT NULL, email TEXT UNIQUE NOT NULL, empresa TEXT, telefono TEXT, activo BOOLEAN NOT NULL DEFAULT true);
      CREATE TABLE IF NOT EXISTS productos (id SERIAL PRIMARY KEY, nombre TEXT NOT NULL, categoria TEXT NOT NULL, precio NUMERIC(12,2) NOT NULL CHECK (precio >= 0), stock INTEGER NOT NULL CHECK (stock >= 0), stock_minimo INTEGER NOT NULL DEFAULT 10 CHECK (stock_minimo >= 0));
      CREATE TABLE IF NOT EXISTS pedidos (id SERIAL PRIMARY KEY, cliente_id INTEGER NOT NULL REFERENCES clientes(id), estado TEXT NOT NULL DEFAULT 'nuevo', fecha TIMESTAMPTZ NOT NULL DEFAULT NOW(), total NUMERIC(12,2) NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS pedido_items (id SERIAL PRIMARY KEY, pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE, producto_id INTEGER NOT NULL REFERENCES productos(id), cantidad INTEGER NOT NULL CHECK (cantidad > 0), precio_unitario NUMERIC(12,2) NOT NULL, subtotal NUMERIC(12,2) NOT NULL);
    `);
    return pool;
  },
};
