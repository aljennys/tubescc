import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import {
  buildSeedOrders,
  seedCustomer,
  seedProducts,
  seedSettings,
  seedStaff,
} from './seed.js'

const currentDirectory = dirname(fileURLToPath(import.meta.url))
const dataDirectory = resolve(currentDirectory, 'data')
const databasePath = process.env.KOPILAJU_DB_PATH
  ? resolve(process.env.KOPILAJU_DB_PATH)
  : resolve(dataDirectory, 'kopilaju.sqlite')

mkdirSync(dirname(databasePath), { recursive: true })

export const db = new DatabaseSync(databasePath)

db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    short_name TEXT NOT NULL,
    description TEXT NOT NULL,
    price INTEGER NOT NULL CHECK (price >= 0),
    category TEXT NOT NULL,
    image TEXT NOT NULL,
    badge TEXT,
    rating REAL NOT NULL DEFAULT 0,
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    minimum_stock INTEGER NOT NULL DEFAULT 0 CHECK (minimum_stock >= 0),
    sku TEXT NOT NULL UNIQUE,
    calories INTEGER,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    member_since TEXT NOT NULL,
    points INTEGER NOT NULL DEFAULT 0,
    visits INTEGER NOT NULL DEFAULT 0,
    loyalty_stamps INTEGER NOT NULL DEFAULT 0,
    favorite_product_id TEXT REFERENCES products(id),
    order_notifications INTEGER NOT NULL DEFAULT 1,
    promo_notifications INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS cafe_tables (
    id TEXT PRIMARY KEY,
    number TEXT NOT NULL UNIQUE,
    qr_code TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'available',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    sequence INTEGER NOT NULL UNIQUE,
    customer_id TEXT REFERENCES customers(id),
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    order_type TEXT NOT NULL,
    table_number TEXT,
    payment_method TEXT NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'pending',
    status TEXT NOT NULL DEFAULT 'new',
    subtotal INTEGER NOT NULL,
    service_fee INTEGER NOT NULL DEFAULT 0,
    total INTEGER NOT NULL,
    note TEXT,
    loyalty_awarded INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    paid_at TEXT,
    completed_at TEXT
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL REFERENCES products(id),
    product_name TEXT NOT NULL,
    short_name TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    size TEXT NOT NULL,
    temperature TEXT NOT NULL,
    note TEXT,
    unit_price INTEGER NOT NULL,
    line_total INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    method TEXT NOT NULL,
    amount INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    provider TEXT NOT NULL DEFAULT 'prototype',
    external_reference TEXT,
    expires_at TEXT,
    created_at TEXT NOT NULL,
    paid_at TEXT
  );

  CREATE TABLE IF NOT EXISTS stock_movements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id TEXT NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL,
    stock_before INTEGER NOT NULL,
    stock_after INTEGER NOT NULL,
    reason TEXT NOT NULL,
    order_id INTEGER REFERENCES orders(id),
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS staff (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sequences (
    name TEXT PRIMARY KEY,
    value INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
  CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
  CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);
  CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
  CREATE INDEX IF NOT EXISTS idx_stock_movements_product_id ON stock_movements(product_id);
`)

function seedDatabase() {
  const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count
  if (productCount > 0) return

  const now = new Date().toISOString()

  db.exec('BEGIN IMMEDIATE')
  try {
    const insertProduct = db.prepare(`
      INSERT INTO products (
        id, name, short_name, description, price, category, image, badge, rating,
        stock, minimum_stock, sku, calories, active, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `)

    for (const product of seedProducts) {
      insertProduct.run(
        product.id,
        product.name,
        product.shortName,
        product.description,
        product.price,
        product.category,
        product.image,
        product.badge,
        product.rating,
        product.stock,
        product.minimumStock,
        product.sku,
        product.calories,
        now,
        now,
      )
    }

    db.prepare(`
      INSERT INTO customers (
        id, name, phone, email, member_since, points, visits, loyalty_stamps,
        favorite_product_id, order_notifications, promo_notifications, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      seedCustomer.id,
      seedCustomer.name,
      seedCustomer.phone,
      seedCustomer.email,
      seedCustomer.memberSince,
      seedCustomer.points,
      seedCustomer.visits,
      seedCustomer.loyaltyStamps,
      seedCustomer.favoriteProductId,
      Number(seedCustomer.orderNotifications),
      Number(seedCustomer.promoNotifications),
      now,
      now,
    )

    const insertTable = db.prepare(`
      INSERT INTO cafe_tables (id, number, qr_code, status, active, created_at, updated_at)
      VALUES (?, ?, ?, 'available', 1, ?, ?)
    `)
    for (let index = 1; index <= 12; index += 1) {
      const number = String(index).padStart(2, '0')
      insertTable.run(`table-${number}`, number, `kopilaju://table/${number}`, now, now)
    }

    const insertStaff = db.prepare(`
      INSERT INTO staff (id, name, role, email, active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    for (const member of seedStaff) {
      insertStaff.run(
        member.id,
        member.name,
        member.role,
        member.email,
        Number(member.active),
        now,
        now,
      )
    }

    const insertSetting = db.prepare(
      'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)',
    )
    for (const [key, value] of Object.entries(seedSettings)) {
      insertSetting.run(key, JSON.stringify(value), now)
    }

    const productById = new Map(
      db.prepare('SELECT id, name, short_name, price FROM products').all().map((product) => [
        product.id,
        product,
      ]),
    )
    const insertOrder = db.prepare(`
      INSERT INTO orders (
        code, sequence, customer_id, customer_name, phone, order_type, table_number,
        payment_method, payment_status, status, subtotal, service_fee, total, note,
        loyalty_awarded, created_at, updated_at, paid_at, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    const insertItem = db.prepare(`
      INSERT INTO order_items (
        order_id, product_id, product_name, short_name, quantity, size,
        temperature, note, unit_price, line_total
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    const insertPayment = db.prepare(`
      INSERT INTO payments (
        id, order_id, method, amount, status, provider, external_reference,
        expires_at, created_at, paid_at
      ) VALUES (?, ?, ?, ?, ?, 'prototype', ?, ?, ?, ?)
    `)

    for (const order of buildSeedOrders()) {
      const itemRows = order.items.map((item) => {
        const product = productById.get(item.productId)
        const unitPrice = product.price + (item.size === 'Large' ? 5000 : 0)
        return { ...item, product, unitPrice, lineTotal: unitPrice * item.quantity }
      })
      const subtotal = itemRows.reduce((total, item) => total + item.lineTotal, 0)
      const serviceFee = order.orderType === 'dine-in' ? 3000 : 0
      const total = subtotal + serviceFee
      const paidAt = order.paymentStatus === 'paid' ? order.createdAt : null
      const completedAt = order.status === 'completed' ? order.createdAt : null
      const result = insertOrder.run(
        order.code,
        order.sequence,
        order.customerId ?? null,
        order.customerName,
        order.phone,
        order.orderType,
        order.tableNumber,
        order.paymentMethod,
        order.paymentStatus,
        order.status,
        subtotal,
        serviceFee,
        total,
        order.note ?? null,
        order.status === 'completed' && order.customerId ? 1 : 0,
        order.createdAt,
        order.createdAt,
        paidAt,
        completedAt,
      )
      const orderId = Number(result.lastInsertRowid)

      for (const item of itemRows) {
        insertItem.run(
          orderId,
          item.product.id,
          item.product.name,
          item.product.short_name,
          item.quantity,
          item.size,
          item.temperature,
          item.note ?? null,
          item.unitPrice,
          item.lineTotal,
        )
      }

      const expiresAt = new Date(new Date(order.createdAt).getTime() + 15 * 60 * 1000).toISOString()
      insertPayment.run(
        `pay-${order.sequence}`,
        orderId,
        order.paymentMethod,
        total,
        order.paymentStatus,
        `KL-${order.sequence}`,
        expiresAt,
        order.createdAt,
        paidAt,
      )
    }

    db.prepare("INSERT INTO sequences (name, value) VALUES ('order', 47)").run()

    for (const tableNumber of ['03', '07', '11']) {
      db.prepare(
        "UPDATE cafe_tables SET status = 'occupied', updated_at = ? WHERE number = ?",
      ).run(now, tableNumber)
    }

    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

seedDatabase()

export function withTransaction(callback) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = callback()
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function resetDatabase() {
  db.exec(`
    DELETE FROM stock_movements;
    DELETE FROM payments;
    DELETE FROM order_items;
    DELETE FROM orders;
    DELETE FROM cafe_tables;
    DELETE FROM customers;
    DELETE FROM staff;
    DELETE FROM settings;
    DELETE FROM sequences;
    DELETE FROM products;
  `)
  seedDatabase()
}

export { databasePath }
