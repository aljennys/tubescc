import assert from 'node:assert/strict'
import { rmSync } from 'node:fs'
import { after, before, test } from 'node:test'
import { resolve } from 'node:path'

const databasePath = resolve(
  'server',
  'data',
  `kopilaju-test-${process.pid}-${Date.now()}.sqlite`,
)
process.env.KOPILAJU_DB_PATH = databasePath

let db
let repository

before(async () => {
  const databaseModule = await import('./db.js')
  db = databaseModule.db
  repository = await import('./repository.js')
})

after(() => {
  db.close()
  for (const suffix of ['', '-shm', '-wal']) {
    rmSync(`${databasePath}${suffix}`, { force: true })
  }
})

test('database is seeded with the complete catalog and order history', () => {
  assert.equal(repository.listProducts().length, 10)
  assert.ok(repository.listOrders().length >= 39)
  assert.equal(repository.listTables().length, 12)
})

test('placing and paying an order calculates totals and deducts stock on the server', () => {
  const beforeProduct = repository.getProduct('laju-signature')
  const order = repository.createOrder({
    customerName: 'Alya Putri',
    phone: '081234567890',
    orderType: 'dine-in',
    payment: 'qris',
    tableNumber: '07',
    items: [
      {
        productId: 'laju-signature',
        quantity: 2,
        size: 'Large',
        temperature: 'Ice',
        note: 'Less ice',
        unitPrice: 1,
      },
    ],
  })

  assert.equal(order.subtotal, (beforeProduct.price + 5000) * 2)
  assert.equal(order.serviceFee, 3000)
  assert.equal(order.paymentStatus, 'pending')
  assert.equal(repository.getProduct('laju-signature').stock, beforeProduct.stock - 2)

  const paid = repository.confirmPayment(order.code)
  assert.equal(paid.paymentStatus, 'paid')
  assert.ok(paid.paidAt)
})

test('POS progression confirms cash before changing preparation status', () => {
  const order = repository.createOrder({
    customerName: 'Kasir Test',
    phone: '081200001234',
    orderType: 'takeaway',
    payment: 'cash',
    items: [
      {
        productId: 'americano',
        quantity: 1,
        size: 'Regular',
        temperature: 'Hot',
      },
    ],
  })

  const paid = repository.advanceOrder(order.code)
  assert.equal(paid.paymentStatus, 'paid')
  assert.equal(paid.status, 'new')

  const processing = repository.advanceOrder(order.code)
  assert.equal(processing.status, 'processing')
  assert.equal(repository.advanceOrder(order.code).status, 'ready')
  assert.equal(repository.advanceOrder(order.code).status, 'completed')
})

test('inventory, dashboard, profile, and reports are backed by persisted data', () => {
  const adjusted = repository.adjustStock('matcha-cloud', 5, 'Test restock')
  assert.ok(adjusted.stock >= 5)

  const dashboard = repository.getDashboard()
  assert.ok(dashboard.metrics.revenue >= 0)
  assert.equal(dashboard.weekly.length, 7)

  const profile = repository.updateProfile('cust-001', {
    name: 'Alya Backend',
    promoNotifications: true,
  })
  assert.equal(profile.name, 'Alya Backend')
  assert.equal(profile.notifications.promos, true)

  const report = repository.getReport('week')
  assert.ok(report.summary.completedTransactions > 0)
  assert.ok(repository.reportCsv('week').includes('Pendapatan kotor'))
})

test('admin resources support persisted create and update operations', () => {
  const product = repository.createProduct({
    name: 'Manual Brew Test',
    shortName: 'Manual Brew',
    description: 'Produk khusus pengujian.',
    price: 30000,
    category: 'Espresso',
    image: '/images/americano.jpg',
    stock: 8,
    minimumStock: 4,
    sku: 'KL-TEST-001',
  })
  assert.equal(product.price, 30000)
  assert.equal(repository.updateProduct(product.id, { price: 32000 }).price, 32000)

  const tableCount = repository.listTables().length
  repository.createTable({})
  assert.equal(repository.listTables().length, tableCount + 1)

  const member = repository.createStaff({
    name: 'Dewi Test',
    role: 'Admin',
    email: 'dewi.test@kopilaju.id',
  })
  assert.equal(member.role, 'Admin')

  const settings = repository.updateSettings({ dailySalesTarget: 4_000_000 })
  assert.equal(settings.dailySalesTarget, 4_000_000)
})
