import { randomUUID } from 'node:crypto'
import { db, withTransaction } from './db.js'

export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

function bool(value) {
  return Boolean(Number(value))
}

function normalizePhone(value) {
  return String(value ?? '')
    .replace(/\D/g, '')
    .replace(/^62/, '')
    .replace(/^0/, '')
}

function productFromRow(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    shortName: row.short_name,
    description: row.description,
    price: row.price,
    category: row.category,
    image: row.image,
    badge: row.badge ?? undefined,
    rating: row.rating,
    stock: row.stock,
    minimumStock: row.minimum_stock,
    sku: row.sku,
    calories: row.calories ?? undefined,
    active: bool(row.active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function listProducts({ category, query, includeInactive = false } = {}) {
  const conditions = []
  const parameters = []

  if (!includeInactive) conditions.push('active = 1')
  if (category && category !== 'Semua') {
    conditions.push('category = ?')
    parameters.push(category)
  }
  if (query) {
    conditions.push('(LOWER(name) LIKE ? OR LOWER(short_name) LIKE ?)')
    const value = `%${String(query).toLowerCase()}%`
    parameters.push(value, value)
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
  return db
    .prepare(`SELECT * FROM products ${where} ORDER BY category, name`)
    .all(...parameters)
    .map(productFromRow)
}

export function getProduct(id) {
  return productFromRow(db.prepare('SELECT * FROM products WHERE id = ?').get(id))
}

const productCategories = new Set(['Kopi Susu', 'Espresso', 'Non Kopi', 'Pastry'])

function validatedProduct(input) {
  const name = String(input.name ?? '').trim()
  const shortName = String(input.shortName ?? name).trim()
  const description = String(input.description ?? '').trim().slice(0, 1000)
  const category = String(input.category ?? '')
  const image = String(input.image ?? '/images/kopi-susu.jpg').trim()
  const sku = String(input.sku ?? `KL-NEW-${randomUUID().slice(0, 8)}`)
    .trim()
    .toUpperCase()
  const price = Number(input.price)
  const stock = Number(input.stock ?? 0)
  const minimumStock = Number(input.minimumStock ?? 10)
  const rating = Number(input.rating ?? 0)
  const calories =
    input.calories === null || input.calories === undefined
      ? null
      : Number(input.calories)

  if (name.length < 2 || shortName.length < 2) {
    throw new ApiError(400, 'INVALID_PRODUCT_NAME', 'Nama produk tidak valid.')
  }
  if (!productCategories.has(category)) {
    throw new ApiError(400, 'INVALID_PRODUCT_CATEGORY', 'Kategori produk tidak valid.')
  }
  if (!Number.isInteger(price) || price < 0 || price > 100_000_000) {
    throw new ApiError(400, 'INVALID_PRODUCT_PRICE', 'Harga produk tidak valid.')
  }
  if (!Number.isInteger(stock) || stock < 0 || stock > 1_000_000) {
    throw new ApiError(400, 'INVALID_PRODUCT_STOCK', 'Stok produk tidak valid.')
  }
  if (!Number.isInteger(minimumStock) || minimumStock < 0 || minimumStock > 1_000_000) {
    throw new ApiError(
      400,
      'INVALID_MINIMUM_STOCK',
      'Batas minimum stok tidak valid.',
    )
  }
  if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
    throw new ApiError(400, 'INVALID_PRODUCT_RATING', 'Rating produk tidak valid.')
  }
  if (calories !== null && (!Number.isInteger(calories) || calories < 0)) {
    throw new ApiError(400, 'INVALID_PRODUCT_CALORIES', 'Kalori produk tidak valid.')
  }
  if (!sku || sku.length > 80) {
    throw new ApiError(400, 'INVALID_PRODUCT_SKU', 'SKU produk tidak valid.')
  }
  if (!image || image.length > 500) {
    throw new ApiError(400, 'INVALID_PRODUCT_IMAGE', 'Gambar produk tidak valid.')
  }

  return {
    name,
    shortName,
    description,
    price,
    category,
    image,
    badge: input.badge ? String(input.badge).trim().slice(0, 80) : null,
    rating,
    stock,
    minimumStock,
    sku,
    calories,
    active: input.active !== false,
  }
}

export function createProduct(input) {
  const now = new Date().toISOString()
  const product = validatedProduct(input)
  const id = String(
    input.id ??
      product.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, ''),
  )
  if (!id || id.length > 100) {
    throw new ApiError(400, 'INVALID_PRODUCT_ID', 'ID produk tidak valid.')
  }
  if (getProduct(id)) {
    throw new ApiError(409, 'PRODUCT_EXISTS', 'Produk dengan ID tersebut sudah ada.')
  }

  try {
    db.prepare(`
      INSERT INTO products (
        id, name, short_name, description, price, category, image, badge, rating,
        stock, minimum_stock, sku, calories, active, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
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
      Number(product.active),
      now,
      now,
    )
  } catch (error) {
    if (String(error.message).includes('UNIQUE')) {
      throw new ApiError(409, 'PRODUCT_CONFLICT', 'ID atau SKU produk sudah digunakan.')
    }
    throw error
  }
  return getProduct(id)
}

export function updateProduct(id, input) {
  const existing = getProduct(id)
  if (!existing) throw new ApiError(404, 'PRODUCT_NOT_FOUND', 'Produk tidak ditemukan.')

  const next = validatedProduct({ ...existing, ...input })
  const updatedAt = new Date().toISOString()
  try {
    db.prepare(`
      UPDATE products SET
        name = ?, short_name = ?, description = ?, price = ?, category = ?, image = ?,
        badge = ?, rating = ?, stock = ?, minimum_stock = ?, sku = ?, calories = ?,
        active = ?, updated_at = ?
      WHERE id = ?
    `).run(
      next.name,
      next.shortName,
      next.description,
      next.price,
      next.category,
      next.image,
      next.badge,
      next.rating,
      next.stock,
      next.minimumStock,
      next.sku,
      next.calories,
      Number(next.active),
      updatedAt,
      id,
    )
  } catch (error) {
    if (String(error.message).includes('UNIQUE')) {
      throw new ApiError(409, 'PRODUCT_CONFLICT', 'SKU produk sudah digunakan.')
    }
    throw error
  }
  return getProduct(id)
}

function itemProductFromRow(row) {
  return productFromRow({
    id: row.product_id,
    name: row.catalog_name ?? row.product_name,
    short_name: row.catalog_short_name ?? row.short_name,
    description: row.description ?? '',
    price: row.catalog_price ?? row.unit_price,
    category: row.category ?? 'Kopi Susu',
    image: row.image ?? '/images/kopi-susu.jpg',
    badge: row.badge,
    rating: row.rating ?? 0,
    stock: row.stock ?? 0,
    minimum_stock: row.minimum_stock ?? 0,
    sku: row.sku ?? '',
    calories: row.calories,
    active: row.active ?? 1,
    created_at: row.product_created_at ?? '',
    updated_at: row.product_updated_at ?? '',
  })
}

function orderItems(orderId) {
  return db
    .prepare(`
      SELECT
        oi.*,
        p.name AS catalog_name,
        p.short_name AS catalog_short_name,
        p.description,
        p.price AS catalog_price,
        p.category,
        p.image,
        p.badge,
        p.rating,
        p.stock,
        p.minimum_stock,
        p.sku,
        p.calories,
        p.active,
        p.created_at AS product_created_at,
        p.updated_at AS product_updated_at
      FROM order_items oi
      LEFT JOIN products p ON p.id = oi.product_id
      WHERE oi.order_id = ?
      ORDER BY oi.id
    `)
    .all(orderId)
    .map((row) => ({
      key: `${row.product_id}-${row.size}-${row.temperature}-${row.id}`,
      product: itemProductFromRow(row),
      quantity: row.quantity,
      unitPrice: row.unit_price,
      size: row.size,
      temperature: row.temperature,
      note: row.note ?? '',
      lineTotal: row.line_total,
    }))
}

function paymentForOrder(orderId) {
  const payment = db
    .prepare('SELECT * FROM payments WHERE order_id = ? ORDER BY created_at DESC LIMIT 1')
    .get(orderId)
  if (!payment) return null
  return {
    id: payment.id,
    method: payment.method,
    amount: payment.amount,
    status: payment.status,
    provider: payment.provider,
    reference: payment.external_reference,
    expiresAt: payment.expires_at,
    createdAt: payment.created_at,
    paidAt: payment.paid_at,
  }
}

function orderFromRow(row) {
  if (!row) return null
  return {
    code: row.code,
    sequence: row.sequence,
    customerId: row.customer_id,
    customerName: row.customer_name,
    phone: row.phone,
    orderType: row.order_type,
    table: row.table_number ? `Meja ${row.table_number}` : null,
    tableNumber: row.table_number,
    payment: row.payment_method,
    paymentStatus: row.payment_status,
    status: row.status,
    subtotal: row.subtotal,
    serviceFee: row.service_fee,
    total: row.total,
    note: row.note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    paidAt: row.paid_at,
    completedAt: row.completed_at,
    items: orderItems(row.id),
    paymentDetails: paymentForOrder(row.id),
  }
}

export function getOrder(code) {
  return orderFromRow(db.prepare('SELECT * FROM orders WHERE code = ?').get(code))
}

function elapsedLabel(createdAt) {
  const elapsedMinutes = Math.max(
    1,
    Math.round((Date.now() - new Date(createdAt).getTime()) / 60000),
  )
  if (elapsedMinutes < 60) return `${elapsedMinutes} mnt`
  return `${Math.floor(elapsedMinutes / 60)} jam`
}

export function toPosOrder(order) {
  return {
    id: `#KL-${String(order.sequence).padStart(3, '0')}`,
    code: order.code,
    customer: order.customerName,
    type: order.orderType === 'dine-in' ? 'Dine in' : 'Takeaway',
    table: order.table ?? undefined,
    items: order.items.map((item) => `${item.quantity}× ${item.product.shortName}`),
    total: order.total,
    payment: order.payment === 'qris' ? 'QRIS' : 'Tunai',
    paid: order.paymentStatus === 'paid',
    time: elapsedLabel(order.createdAt),
    status: order.status,
    note:
      order.note ||
      order.items
        .map((item) => item.note)
        .filter(Boolean)
        .join(', ') ||
      undefined,
  }
}

export function listOrders({
  status,
  type,
  query,
  includeCompleted = true,
  customerId,
  limit = 100,
} = {}) {
  const conditions = []
  const parameters = []
  if (!includeCompleted) {
    conditions.push("status IN ('new', 'processing', 'ready')")
    conditions.push("(payment_status = 'paid' OR payment_method = 'cash')")
  }
  if (status) {
    conditions.push('status = ?')
    parameters.push(status)
  }
  if (type) {
    conditions.push('order_type = ?')
    parameters.push(type)
  }
  if (customerId) {
    conditions.push('customer_id = ?')
    parameters.push(customerId)
  }
  if (query) {
    conditions.push('(LOWER(code) LIKE ? OR LOWER(customer_name) LIKE ?)')
    const value = `%${String(query).toLowerCase()}%`
    parameters.push(value, value)
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
  const rows = db
    .prepare(`SELECT * FROM orders ${where} ORDER BY created_at DESC LIMIT ?`)
    .all(...parameters, Number(limit))
  return rows.map(orderFromRow)
}

function validateOrderItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'EMPTY_ORDER', 'Pesanan harus memiliki minimal satu item.')
  }
  if (items.length > 30) {
    throw new ApiError(400, 'TOO_MANY_ITEMS', 'Terlalu banyak jenis item dalam pesanan.')
  }
  return items.map((item) => {
    const product = getProduct(String(item.productId))
    if (!product || !product.active) {
      throw new ApiError(
        404,
        'PRODUCT_NOT_FOUND',
        `Produk ${item.productId} tidak tersedia.`,
      )
    }
    const quantity = Number(item.quantity)
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      throw new ApiError(400, 'INVALID_QUANTITY', 'Jumlah produk tidak valid.')
    }
    if (product.stock < quantity) {
      throw new ApiError(
        409,
        'INSUFFICIENT_STOCK',
        `Stok ${product.name} hanya tersisa ${product.stock}.`,
        { productId: product.id, available: product.stock },
      )
    }
    const size = item.size === 'Large' ? 'Large' : 'Regular'
    const temperature = item.temperature === 'Hot' ? 'Hot' : 'Ice'
    const unitPrice = product.price + (size === 'Large' ? 5000 : 0)
    return {
      product,
      quantity,
      size,
      temperature,
      note: String(item.note ?? '').trim().slice(0, 160),
      unitPrice,
      lineTotal: unitPrice * quantity,
    }
  })
}

function nextOrderIdentity() {
  const row = db.prepare("SELECT value FROM sequences WHERE name = 'order'").get()
  const sequence = Number(row?.value ?? 0) + 1
  db.prepare(
    "INSERT INTO sequences (name, value) VALUES ('order', ?) ON CONFLICT(name) DO UPDATE SET value = excluded.value",
  ).run(sequence)
  const date = new Date()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return {
    sequence,
    code: `KL-${month}${day}-${String(sequence).padStart(3, '0')}`,
  }
}

export function createOrder(input) {
  const customerName = String(input.customerName ?? '').trim()
  const phone = normalizePhone(input.phone)
  const orderType = input.orderType === 'takeaway' ? 'takeaway' : 'dine-in'
  const paymentMethod = input.payment === 'cash' ? 'cash' : 'qris'

  if (customerName.length < 2) {
    throw new ApiError(400, 'INVALID_CUSTOMER_NAME', 'Nama pemesan minimal 2 karakter.')
  }
  if (phone.length < 9 || phone.length > 15) {
    throw new ApiError(400, 'INVALID_PHONE', 'Nomor WhatsApp tidak valid.')
  }

  return withTransaction(() => {
    const items = validateOrderItems(input.items)
    const customer = db.prepare('SELECT id FROM customers WHERE phone = ?').get(phone)
    const identity = nextOrderIdentity()
    const now = new Date().toISOString()
    const subtotal = items.reduce((total, item) => total + item.lineTotal, 0)
    const serviceFee = orderType === 'dine-in' ? 3000 : 0
    const total = subtotal + serviceFee
    const tableNumber =
      orderType === 'dine-in' ? String(input.tableNumber ?? '07').padStart(2, '0') : null

    if (tableNumber) {
      const table = db
        .prepare('SELECT * FROM cafe_tables WHERE number = ? AND active = 1')
        .get(tableNumber)
      if (!table) throw new ApiError(404, 'TABLE_NOT_FOUND', 'Meja tidak ditemukan.')
    }

    const result = db.prepare(`
      INSERT INTO orders (
        code, sequence, customer_id, customer_name, phone, order_type, table_number,
        payment_method, payment_status, status, subtotal, service_fee, total, note,
        loyalty_awarded, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'new', ?, ?, ?, ?, 0, ?, ?)
    `).run(
      identity.code,
      identity.sequence,
      customer?.id ?? null,
      customerName,
      phone,
      orderType,
      tableNumber,
      paymentMethod,
      subtotal,
      serviceFee,
      total,
      String(input.note ?? '').trim().slice(0, 160) || null,
      now,
      now,
    )
    const orderId = Number(result.lastInsertRowid)

    const insertItem = db.prepare(`
      INSERT INTO order_items (
        order_id, product_id, product_name, short_name, quantity, size,
        temperature, note, unit_price, line_total
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    const updateStock = db.prepare(
      'UPDATE products SET stock = ?, updated_at = ? WHERE id = ?',
    )
    const insertMovement = db.prepare(`
      INSERT INTO stock_movements (
        product_id, quantity, stock_before, stock_after, reason, order_id, created_at
      ) VALUES (?, ?, ?, ?, 'Pesanan baru', ?, ?)
    `)

    for (const item of items) {
      insertItem.run(
        orderId,
        item.product.id,
        item.product.name,
        item.product.shortName,
        item.quantity,
        item.size,
        item.temperature,
        item.note || null,
        item.unitPrice,
        item.lineTotal,
      )
      const nextStock = item.product.stock - item.quantity
      updateStock.run(nextStock, now, item.product.id)
      insertMovement.run(
        item.product.id,
        -item.quantity,
        item.product.stock,
        nextStock,
        orderId,
        now,
      )
    }

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString()
    db.prepare(`
      INSERT INTO payments (
        id, order_id, method, amount, status, provider, external_reference,
        expires_at, created_at
      ) VALUES (?, ?, ?, ?, 'pending', 'prototype', ?, ?, ?)
    `).run(
      `pay-${randomUUID()}`,
      orderId,
      paymentMethod,
      total,
      identity.code,
      expiresAt,
      now,
    )

    if (tableNumber) {
      db.prepare(
        "UPDATE cafe_tables SET status = 'occupied', updated_at = ? WHERE number = ?",
      ).run(now, tableNumber)
    }

    return getOrder(identity.code)
  })
}

function awardLoyalty(orderRow, now) {
  if (!orderRow.customer_id || orderRow.loyalty_awarded) return
  const points = Math.floor(orderRow.total / 1000)
  db.prepare(`
    UPDATE customers
    SET points = points + ?, visits = visits + 1,
        loyalty_stamps = CASE WHEN loyalty_stamps >= 7 THEN 0 ELSE loyalty_stamps + 1 END,
        updated_at = ?
    WHERE id = ?
  `).run(points, now, orderRow.customer_id)
  db.prepare('UPDATE orders SET loyalty_awarded = 1 WHERE id = ?').run(orderRow.id)
}

function markOrderPaid(orderRow, now) {
  if (orderRow.payment_status === 'paid') return
  db.prepare(`
    UPDATE orders
    SET payment_status = 'paid', paid_at = ?, updated_at = ?
    WHERE id = ?
  `).run(now, now, orderRow.id)
  db.prepare(`
    UPDATE payments
    SET status = 'paid', paid_at = ?
    WHERE order_id = ?
  `).run(now, orderRow.id)
  awardLoyalty(orderRow, now)
}

export function confirmPayment(code) {
  return withTransaction(() => {
    const row = db.prepare('SELECT * FROM orders WHERE code = ?').get(code)
    if (!row) throw new ApiError(404, 'ORDER_NOT_FOUND', 'Pesanan tidak ditemukan.')
    if (row.status === 'cancelled') {
      throw new ApiError(409, 'ORDER_CANCELLED', 'Pesanan sudah dibatalkan.')
    }
    const now = new Date().toISOString()
    markOrderPaid(row, now)
    return getOrder(code)
  })
}

export function advanceOrder(code) {
  return withTransaction(() => {
    const row = db.prepare('SELECT * FROM orders WHERE code = ?').get(code)
    if (!row) throw new ApiError(404, 'ORDER_NOT_FOUND', 'Pesanan tidak ditemukan.')
    const now = new Date().toISOString()

    if (row.payment_status !== 'paid') {
      if (row.payment_method !== 'cash') {
        throw new ApiError(409, 'PAYMENT_REQUIRED', 'Pembayaran belum dikonfirmasi.')
      }
      markOrderPaid(row, now)
      return getOrder(code)
    }

    const nextStatus = {
      new: 'processing',
      processing: 'ready',
      ready: 'completed',
    }[row.status]
    if (!nextStatus) {
      throw new ApiError(409, 'INVALID_ORDER_STATE', 'Status pesanan tidak dapat dilanjutkan.')
    }

    db.prepare(`
      UPDATE orders
      SET status = ?, updated_at = ?, completed_at = ?
      WHERE id = ?
    `).run(nextStatus, now, nextStatus === 'completed' ? now : null, row.id)

    if (nextStatus === 'completed' && row.table_number) {
      const otherActiveOrders = db
        .prepare(`
          SELECT COUNT(*) AS count
          FROM orders
          WHERE table_number = ?
            AND id != ?
            AND status IN ('new', 'processing', 'ready')
        `)
        .get(row.table_number, row.id).count
      db.prepare(
        'UPDATE cafe_tables SET status = ?, updated_at = ? WHERE number = ?',
      ).run(otherActiveOrders > 0 ? 'occupied' : 'available', now, row.table_number)
    }

    return getOrder(code)
  })
}

export function adjustStock(productId, quantity, reason = 'Penyesuaian manual') {
  const delta = Number(quantity)
  if (!Number.isInteger(delta) || delta === 0 || Math.abs(delta) > 10000) {
    throw new ApiError(400, 'INVALID_ADJUSTMENT', 'Jumlah penyesuaian stok tidak valid.')
  }

  return withTransaction(() => {
    const product = getProduct(productId)
    if (!product) throw new ApiError(404, 'PRODUCT_NOT_FOUND', 'Produk tidak ditemukan.')
    const nextStock = Math.max(0, product.stock + delta)
    const appliedDelta = nextStock - product.stock
    const now = new Date().toISOString()
    db.prepare('UPDATE products SET stock = ?, updated_at = ? WHERE id = ?').run(
      nextStock,
      now,
      productId,
    )
    db.prepare(`
      INSERT INTO stock_movements (
        product_id, quantity, stock_before, stock_after, reason, created_at
      ) VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      productId,
      appliedDelta,
      product.stock,
      nextStock,
      String(reason).slice(0, 120),
      now,
    )
    return getProduct(productId)
  })
}

function customerFromRow(row) {
  if (!row) return null
  const favoriteProduct = row.favorite_product_id
    ? getProduct(row.favorite_product_id)
    : null
  const monthlyCups =
    db
      .prepare(`
        SELECT COALESCE(SUM(oi.quantity), 0) AS total
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.id
        WHERE o.customer_id = ?
          AND o.payment_status = 'paid'
          AND strftime('%Y-%m', o.created_at) = strftime('%Y-%m', 'now', 'localtime')
      `)
      .get(row.id).total ?? 0

  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    memberSince: row.member_since,
    points: row.points,
    visits: row.visits,
    monthlyCups,
    favoriteProduct,
    notifications: {
      orders: bool(row.order_notifications),
      promos: bool(row.promo_notifications),
    },
    loyalty: {
      stamps: row.loyalty_stamps,
      goal: 8,
      remaining: Math.max(0, 8 - row.loyalty_stamps),
    },
  }
}

export function getProfile(id = 'cust-001') {
  return customerFromRow(db.prepare('SELECT * FROM customers WHERE id = ?').get(id))
}

export function updateProfile(id = 'cust-001', input) {
  const existing = db.prepare('SELECT * FROM customers WHERE id = ?').get(id)
  if (!existing) throw new ApiError(404, 'PROFILE_NOT_FOUND', 'Profil tidak ditemukan.')

  const name = String(input.name ?? existing.name).trim()
  const phone = normalizePhone(input.phone ?? existing.phone)
  const email = String(input.email ?? existing.email).trim().toLowerCase()
  if (name.length < 2) throw new ApiError(400, 'INVALID_NAME', 'Nama tidak valid.')
  if (phone.length < 9) throw new ApiError(400, 'INVALID_PHONE', 'Nomor tidak valid.')
  if (!email.includes('@')) throw new ApiError(400, 'INVALID_EMAIL', 'Email tidak valid.')

  try {
    db.prepare(`
      UPDATE customers
      SET name = ?, phone = ?, email = ?, order_notifications = ?,
          promo_notifications = ?, updated_at = ?
      WHERE id = ?
    `).run(
      name,
      phone,
      email,
      input.orderNotifications === undefined
        ? existing.order_notifications
        : Number(Boolean(input.orderNotifications)),
      input.promoNotifications === undefined
        ? existing.promo_notifications
        : Number(Boolean(input.promoNotifications)),
      new Date().toISOString(),
      id,
    )
  } catch (error) {
    if (String(error.message).includes('UNIQUE')) {
      throw new ApiError(409, 'PROFILE_CONFLICT', 'Email atau nomor sudah digunakan.')
    }
    throw error
  }
  return getProfile(id)
}

export function profileOrders(id = 'cust-001') {
  return listOrders({ customerId: id, limit: 50 })
}

export function listTables() {
  return db
    .prepare('SELECT * FROM cafe_tables WHERE active = 1 ORDER BY number')
    .all()
    .map((table) => ({
      id: table.id,
      number: table.number,
      qrCode: table.qr_code,
      status: table.status,
      occupied: table.status === 'occupied',
      active: bool(table.active),
    }))
}

export function createTable(input) {
  const highest = db
    .prepare('SELECT MAX(CAST(number AS INTEGER)) AS highest FROM cafe_tables')
    .get().highest
  const number = String(input.number ?? Number(highest ?? 0) + 1).padStart(2, '0')
  const now = new Date().toISOString()
  try {
    db.prepare(`
      INSERT INTO cafe_tables (id, number, qr_code, status, active, created_at, updated_at)
      VALUES (?, ?, ?, 'available', 1, ?, ?)
    `).run(
      `table-${number}`,
      number,
      `kopilaju://table/${number}`,
      now,
      now,
    )
  } catch (error) {
    if (String(error.message).includes('UNIQUE')) {
      throw new ApiError(409, 'TABLE_EXISTS', 'Nomor meja sudah tersedia.')
    }
    throw error
  }
  return listTables().find((table) => table.number === number)
}

export function listStaff() {
  return db
    .prepare('SELECT * FROM staff ORDER BY active DESC, name')
    .all()
    .map((member) => ({
      id: member.id,
      name: member.name,
      role: member.role,
      email: member.email,
      active: bool(member.active),
    }))
}

export function createStaff(input) {
  const name = String(input.name ?? '').trim()
  const email = String(input.email ?? '').trim().toLowerCase()
  if (name.length < 2 || !email.includes('@')) {
    throw new ApiError(400, 'INVALID_STAFF', 'Nama dan email pengguna wajib diisi.')
  }
  const now = new Date().toISOString()
  const id = `staff-${randomUUID()}`
  try {
    db.prepare(`
      INSERT INTO staff (id, name, role, email, active, created_at, updated_at)
      VALUES (?, ?, ?, ?, 1, ?, ?)
    `).run(id, name, input.role ?? 'Kasir', email, now, now)
  } catch (error) {
    if (String(error.message).includes('UNIQUE')) {
      throw new ApiError(409, 'STAFF_EXISTS', 'Email pengguna sudah terdaftar.')
    }
    throw error
  }
  return listStaff().find((member) => member.id === id)
}

export function getSettings() {
  return Object.fromEntries(
    db
      .prepare('SELECT key, value FROM settings ORDER BY key')
      .all()
      .map((row) => [row.key, JSON.parse(row.value)]),
  )
}

export function updateSettings(input) {
  const now = new Date().toISOString()
  const statement = db.prepare(`
    INSERT INTO settings (key, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `)
  withTransaction(() => {
    for (const [key, value] of Object.entries(input)) {
      if (
        [
          'storeName',
          'address',
          'whatsapp',
          'opensAt',
          'closesAt',
          'preparationEstimate',
          'dailySalesTarget',
        ].includes(key)
      ) {
        statement.run(key, JSON.stringify(value), now)
      }
    }
  })
  return getSettings()
}

function percentChange(current, previous) {
  if (!previous) return current ? 100 : 0
  return Math.round(((current - previous) / previous) * 1000) / 10
}

function daySummary(offset = 0) {
  const modifier = offset === 0 ? '' : `, '-${offset} day'`
  return db
    .prepare(`
      SELECT
        COALESCE(SUM(total), 0) AS revenue,
        COUNT(*) AS transactions
      FROM orders
      WHERE payment_status = 'paid'
        AND date(created_at, 'localtime') = date('now'${modifier}, 'localtime')
    `)
    .get()
}

export function getDashboard() {
  const today = daySummary(0)
  const yesterday = daySummary(1)
  const productsSold =
    db
      .prepare(`
        SELECT COALESCE(SUM(oi.quantity), 0) AS total
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.id
        WHERE o.payment_status = 'paid'
          AND date(o.created_at, 'localtime') = date('now', 'localtime')
      `)
      .get().total ?? 0
  const yesterdayProducts =
    db
      .prepare(`
        SELECT COALESCE(SUM(oi.quantity), 0) AS total
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.id
        WHERE o.payment_status = 'paid'
          AND date(o.created_at, 'localtime') = date('now', '-1 day', 'localtime')
      `)
      .get().total ?? 0
  const weekly = db
    .prepare(`
      WITH RECURSIVE days(day) AS (
        VALUES(6)
        UNION ALL SELECT day - 1 FROM days WHERE day > 0
      )
      SELECT
        date('now', '-' || day || ' day', 'localtime') AS date,
        COALESCE(SUM(o.total), 0) AS revenue,
        COUNT(o.id) AS transactions
      FROM days
      LEFT JOIN orders o
        ON date(o.created_at, 'localtime') = date('now', '-' || day || ' day', 'localtime')
        AND o.payment_status = 'paid'
      GROUP BY day
      ORDER BY date
    `)
    .all()
  const bestSellers = db
    .prepare(`
      SELECT
        oi.product_id AS productId,
        oi.product_name AS name,
        SUM(oi.quantity) AS quantity,
        SUM(oi.line_total) AS revenue
      FROM orders o
      JOIN order_items oi ON oi.order_id = o.id
      WHERE o.payment_status = 'paid'
        AND date(o.created_at, 'localtime') = date('now', 'localtime')
      GROUP BY oi.product_id, oi.product_name
      ORDER BY revenue DESC
      LIMIT 5
    `)
    .all()
  const recentOrders = listOrders({ limit: 6 })
  const lowStock = listProducts({ includeInactive: false })
    .filter((product) => product.stock <= product.minimumStock)
    .slice(0, 5)
  const settings = getSettings()
  const target = Number(settings.dailySalesTarget ?? 3000000)

  return {
    date: new Date().toISOString(),
    metrics: {
      revenue: today.revenue,
      revenueChange: percentChange(today.revenue, yesterday.revenue),
      transactions: today.transactions,
      transactionChange: today.transactions - yesterday.transactions,
      averageOrder: today.transactions ? Math.round(today.revenue / today.transactions) : 0,
      averageOrderChange: percentChange(
        today.transactions ? today.revenue / today.transactions : 0,
        yesterday.transactions ? yesterday.revenue / yesterday.transactions : 0,
      ),
      productsSold,
      productsChange: productsSold - yesterdayProducts,
    },
    weekly,
    bestSellers,
    target: {
      current: today.revenue,
      target,
      remaining: Math.max(0, target - today.revenue),
      percentage: target ? Math.min(100, (today.revenue / target) * 100) : 0,
    },
    recentOrders,
    lowStock,
  }
}

export function getReport(period = 'month') {
  const dateCondition =
    period === 'day'
      ? "date(o.created_at, 'localtime') = date('now', 'localtime')"
      : period === 'week'
        ? "date(o.created_at, 'localtime') >= date('now', '-6 day', 'localtime')"
        : "strftime('%Y-%m', o.created_at, 'localtime') = strftime('%Y-%m', 'now', 'localtime')"

  const summary = db
    .prepare(`
      SELECT
        COALESCE(SUM(o.total), 0) AS grossRevenue,
        COUNT(o.id) AS completedTransactions,
        COALESCE(SUM(CASE WHEN o.payment_method = 'qris' THEN o.total ELSE 0 END), 0) AS qrisRevenue
      FROM orders o
      WHERE o.payment_status = 'paid' AND ${dateCondition}
    `)
    .get()
  const productsSold =
    db
      .prepare(`
        SELECT COALESCE(SUM(oi.quantity), 0) AS total
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.id
        WHERE o.payment_status = 'paid' AND ${dateCondition}
      `)
      .get().total ?? 0
  const categories = db
    .prepare(`
      SELECT p.category AS label, SUM(oi.line_total) AS revenue
      FROM orders o
      JOIN order_items oi ON oi.order_id = o.id
      JOIN products p ON p.id = oi.product_id
      WHERE o.payment_status = 'paid' AND ${dateCondition}
      GROUP BY p.category
      ORDER BY revenue DESC
    `)
    .all()
  const bestSeller = db
    .prepare(`
      SELECT oi.product_name AS name, SUM(oi.quantity) AS quantity
      FROM orders o
      JOIN order_items oi ON oi.order_id = o.id
      WHERE o.payment_status = 'paid' AND ${dateCondition}
      GROUP BY oi.product_id, oi.product_name
      ORDER BY quantity DESC
      LIMIT 1
    `)
    .get()
  const peakHour = db
    .prepare(`
      SELECT strftime('%H', o.created_at, 'localtime') AS hour, COUNT(*) AS total
      FROM orders o
      WHERE o.payment_status = 'paid' AND ${dateCondition}
      GROUP BY hour
      ORDER BY total DESC
      LIMIT 1
    `)
    .get()

  return {
    period,
    generatedAt: new Date().toISOString(),
    summary: { ...summary, productsSold },
    categories,
    insights: {
      peakHour: peakHour ? `${peakHour.hour}.00—${String(Number(peakHour.hour) + 1).padStart(2, '0')}.00` : '—',
      bestSeller: bestSeller?.name ?? '—',
      bestSellerQuantity: bestSeller?.quantity ?? 0,
      qrisShare: summary.grossRevenue
        ? Math.round((summary.qrisRevenue / summary.grossRevenue) * 1000) / 10
        : 0,
    },
  }
}

export function reportCsv(period = 'month') {
  const report = getReport(period)
  const rows = [
    ['Metrik', 'Nilai'],
    ['Pendapatan kotor', report.summary.grossRevenue],
    ['Transaksi', report.summary.completedTransactions],
    ['Pendapatan QRIS', report.summary.qrisRevenue],
    ['Produk terjual', report.summary.productsSold],
    [],
    ['Kategori', 'Pendapatan'],
    ...report.categories.map((category) => [category.label, category.revenue]),
  ]
  return rows.map((row) => row.map((cell) => `"${cell ?? ''}"`).join(',')).join('\n')
}
