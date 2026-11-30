import assert from 'node:assert/strict'
import { rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { after, before, test } from 'node:test'

const databasePath = resolve(
  'server',
  'data',
  `kopilaju-api-test-${process.pid}-${Date.now()}.sqlite`,
)

process.env.NODE_ENV = 'test'
process.env.KOPILAJU_DB_PATH = databasePath

let baseUrl
let db
let server

before(async () => {
  ;({ server } = await import('./index.js'))
  ;({ db } = await import('./db.js'))

  await new Promise((resolveListen, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolveListen)
  })

  const address = server.address()
  assert.ok(address && typeof address === 'object')
  baseUrl = `http://127.0.0.1:${address.port}`
})

after(async () => {
  await new Promise((resolveClose) => server.close(resolveClose))
  db.close()
  for (const suffix of ['', '-shm', '-wal']) {
    rmSync(`${databasePath}${suffix}`, { force: true })
  }
})

async function request(path, { method = 'GET', json, body, headers = {} } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(json === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...headers,
    },
    body: json === undefined ? body : JSON.stringify(json),
  })
  const contentType = response.headers.get('content-type') ?? ''
  const text = await response.text()
  const payload = contentType.includes('application/json') && text ? JSON.parse(text) : text

  return {
    status: response.status,
    headers: response.headers,
    payload,
    data: payload?.data,
    error: payload?.error,
  }
}

test('REST API supports every Kopi Laju backend flow', async (t) => {
  let qrisOrderCode
  let cashOrderCode

  await t.test('health, CORS, and unknown routes', async () => {
    const health = await request('/api/health')
    assert.equal(health.status, 200)
    assert.equal(health.data.status, 'ok')
    assert.equal(health.data.service, 'kopi-laju-api')

    const options = await request('/api/orders', { method: 'OPTIONS' })
    assert.equal(options.status, 204)
    assert.equal(options.headers.get('access-control-allow-origin'), '*')
    assert.match(options.headers.get('access-control-allow-methods'), /POST/)

    const missing = await request('/api/not-a-route')
    assert.equal(missing.status, 404)
    assert.equal(missing.error.code, 'ROUTE_NOT_FOUND')

    const malformed = await request('/api/orders', {
      method: 'POST',
      body: '{"broken":',
      headers: { 'Content-Type': 'application/json' },
    })
    assert.equal(malformed.status, 400)
    assert.equal(malformed.error.code, 'INVALID_JSON')
  })

  await t.test('product catalog, filtering, creation, validation, and updates', async () => {
    const products = await request('/api/products')
    assert.equal(products.status, 200)
    assert.equal(products.data.length, 10)

    const category = await request(
      `/api/products?category=${encodeURIComponent('Kopi Susu')}`,
    )
    assert.equal(category.data.length, 3)
    assert.ok(category.data.every((product) => product.category === 'Kopi Susu'))

    const search = await request('/api/products?query=matcha')
    assert.deepEqual(
      search.data.map((product) => product.id),
      ['matcha-cloud'],
    )

    const detail = await request('/api/products/laju-signature')
    assert.equal(detail.status, 200)
    assert.equal(detail.data.price, 24000)
    assert.equal(detail.data.sku, 'KL-KO-001')

    const missing = await request('/api/products/not-found')
    assert.equal(missing.status, 404)
    assert.equal(missing.error.code, 'PRODUCT_NOT_FOUND')

    const invalid = await request('/api/products', {
      method: 'POST',
      json: {
        name: 'X',
        price: -1,
        category: 'Tidak Ada',
      },
    })
    assert.equal(invalid.status, 400)
    assert.equal(invalid.error.code, 'INVALID_PRODUCT_NAME')

    const created = await request('/api/products', {
      method: 'POST',
      json: {
        id: 'api-test-drink',
        name: 'API Test Drink',
        shortName: 'Test Drink',
        description: 'Produk dari pengujian API.',
        price: 31000,
        category: 'Non Kopi',
        image: '/images/tea.jpg',
        stock: 6,
        minimumStock: 3,
        sku: 'KL-API-001',
        rating: 4.5,
      },
    })
    assert.equal(created.status, 201)
    assert.equal(created.data.stock, 6)

    const duplicate = await request('/api/products', {
      method: 'POST',
      json: {
        id: 'api-test-drink',
        name: 'API Test Drink',
        shortName: 'Test Drink',
        price: 31000,
        category: 'Non Kopi',
        sku: 'KL-API-002',
      },
    })
    assert.equal(duplicate.status, 409)
    assert.equal(duplicate.error.code, 'PRODUCT_EXISTS')

    const updated = await request('/api/products/api-test-drink', {
      method: 'PATCH',
      json: { price: 33000, active: false },
    })
    assert.equal(updated.status, 200)
    assert.equal(updated.data.price, 33000)
    assert.equal(updated.data.active, false)

    const activeProducts = await request('/api/products')
    assert.ok(!activeProducts.data.some((product) => product.id === 'api-test-drink'))
    const allProducts = await request('/api/products?includeInactive=true')
    assert.ok(allProducts.data.some((product) => product.id === 'api-test-drink'))
  })

  await t.test('inventory adjustments validate and persist stock', async () => {
    const before = await request('/api/products/matcha-cloud')

    const adjusted = await request('/api/inventory/matcha-cloud/adjust', {
      method: 'POST',
      json: { quantity: 4, reason: 'Pengujian restock' },
    })
    assert.equal(adjusted.status, 200)
    assert.equal(adjusted.data.stock, before.data.stock + 4)

    const invalid = await request('/api/inventory/matcha-cloud/adjust', {
      method: 'POST',
      json: { quantity: 0 },
    })
    assert.equal(invalid.status, 400)
    assert.equal(invalid.error.code, 'INVALID_ADJUSTMENT')

    const missing = await request('/api/inventory/not-found/adjust', {
      method: 'POST',
      json: { quantity: 1 },
    })
    assert.equal(missing.status, 404)
    assert.equal(missing.error.code, 'PRODUCT_NOT_FOUND')
  })

  await t.test('failed orders roll back without changing stock or order count', async () => {
    const ordersBefore = await request('/api/orders')
    const productBefore = await request('/api/products/americano')

    const failed = await request('/api/orders', {
      method: 'POST',
      json: {
        customerName: 'Rollback Test',
        phone: '081299999999',
        orderType: 'takeaway',
        payment: 'qris',
        items: [
          {
            productId: 'americano',
            quantity: 1,
            size: 'Regular',
            temperature: 'Hot',
          },
          {
            productId: 'pain-au-chocolat',
            quantity: 20,
            size: 'Regular',
            temperature: 'Hot',
          },
        ],
      },
    })
    assert.equal(failed.status, 409)
    assert.equal(failed.error.code, 'INSUFFICIENT_STOCK')

    const ordersAfter = await request('/api/orders')
    const productAfter = await request('/api/products/americano')
    assert.equal(ordersAfter.data.length, ordersBefore.data.length)
    assert.equal(productAfter.data.stock, productBefore.data.stock)
  })

  await t.test('QRIS checkout trusts server prices and payment is idempotent', async () => {
    const profileBefore = await request('/api/profile')
    const productBefore = await request('/api/products/laju-signature')

    const created = await request('/api/orders', {
      method: 'POST',
      json: {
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
      },
    })
    assert.equal(created.status, 201)
    qrisOrderCode = created.data.code
    assert.match(qrisOrderCode, /^KL-\d{4}-\d{3}$/)
    assert.equal(created.data.subtotal, 58000)
    assert.equal(created.data.serviceFee, 3000)
    assert.equal(created.data.total, 61000)
    assert.equal(created.data.paymentStatus, 'pending')
    assert.equal(created.data.items[0].unitPrice, 29000)

    const productAfter = await request('/api/products/laju-signature')
    assert.equal(productAfter.data.stock, productBefore.data.stock - 2)

    const blocked = await request(
      `/api/orders/${encodeURIComponent(qrisOrderCode)}/advance`,
      { method: 'POST' },
    )
    assert.equal(blocked.status, 409)
    assert.equal(blocked.error.code, 'PAYMENT_REQUIRED')

    const paid = await request(
      `/api/orders/${encodeURIComponent(qrisOrderCode)}/pay`,
      { method: 'POST' },
    )
    assert.equal(paid.status, 200)
    assert.equal(paid.data.paymentStatus, 'paid')
    assert.ok(paid.data.paidAt)

    const profilePaid = await request('/api/profile')
    assert.equal(profilePaid.data.points, profileBefore.data.points + 61)
    assert.equal(profilePaid.data.visits, profileBefore.data.visits + 1)
    assert.equal(profilePaid.data.loyalty.stamps, 7)

    const paidAgain = await request(
      `/api/orders/${encodeURIComponent(qrisOrderCode)}/pay`,
      { method: 'POST' },
    )
    assert.equal(paidAgain.status, 200)
    const profileAfterSecondConfirmation = await request('/api/profile')
    assert.equal(profileAfterSecondConfirmation.data.points, profilePaid.data.points)
    assert.equal(profileAfterSecondConfirmation.data.visits, profilePaid.data.visits)

    const detail = await request(
      `/api/orders/${encodeURIComponent(qrisOrderCode)}`,
    )
    assert.equal(detail.status, 200)
    assert.equal(detail.data.items[0].note, 'Less ice')
    assert.equal(detail.data.paymentDetails.status, 'paid')

    const missing = await request('/api/orders/KL-0000-999')
    assert.equal(missing.status, 404)
    assert.equal(missing.error.code, 'ORDER_NOT_FOUND')
  })

  await t.test('POS lists and advances paid orders through completion', async () => {
    const initialPos = await request('/api/pos/orders')
    assert.ok(initialPos.data.some((order) => order.code === qrisOrderCode))

    const processing = await request(
      `/api/orders/${encodeURIComponent(qrisOrderCode)}/advance`,
      { method: 'POST' },
    )
    assert.equal(processing.data.status, 'processing')

    const ready = await request(
      `/api/orders/${encodeURIComponent(qrisOrderCode)}/advance`,
      { method: 'POST' },
    )
    assert.equal(ready.data.status, 'ready')

    const completed = await request(
      `/api/orders/${encodeURIComponent(qrisOrderCode)}/advance`,
      { method: 'POST' },
    )
    assert.equal(completed.data.status, 'completed')
    assert.ok(completed.data.completedAt)

    const finalPos = await request('/api/pos/orders')
    assert.ok(!finalPos.data.some((order) => order.code === qrisOrderCode))

    const tables = await request('/api/tables')
    const tableSeven = tables.data.find((table) => table.number === '07')
    assert.equal(
      tableSeven.status,
      'occupied',
      'Meja tetap digunakan karena seed order lain masih aktif di meja 07',
    )

    const invalidAdvance = await request(
      `/api/orders/${encodeURIComponent(qrisOrderCode)}/advance`,
      { method: 'POST' },
    )
    assert.equal(invalidAdvance.status, 409)
    assert.equal(invalidAdvance.error.code, 'INVALID_ORDER_STATE')
  })

  await t.test('cash orders are paid before preparation advances', async () => {
    const created = await request('/api/orders', {
      method: 'POST',
      json: {
        customerName: 'Cash API',
        phone: '081200009999',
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
      },
    })
    assert.equal(created.status, 201)
    cashOrderCode = created.data.code
    assert.equal(created.data.paymentStatus, 'pending')

    const paid = await request(
      `/api/orders/${encodeURIComponent(cashOrderCode)}/advance`,
      { method: 'POST' },
    )
    assert.equal(paid.data.paymentStatus, 'paid')
    assert.equal(paid.data.status, 'new')

    const processing = await request(
      `/api/orders/${encodeURIComponent(cashOrderCode)}/advance`,
      { method: 'POST' },
    )
    assert.equal(processing.data.status, 'processing')

    const pos = await request('/api/pos/orders?type=takeaway&query=Cash')
    assert.ok(pos.data.some((order) => order.code === cashOrderCode))
  })

  await t.test('profile, loyalty history, and preference validation persist', async () => {
    const history = await request('/api/profile/orders')
    assert.ok(history.data.some((order) => order.code === qrisOrderCode))

    const invalid = await request('/api/profile', {
      method: 'PATCH',
      json: { email: 'bukan-email' },
    })
    assert.equal(invalid.status, 400)
    assert.equal(invalid.error.code, 'INVALID_EMAIL')

    const updated = await request('/api/profile', {
      method: 'PATCH',
      json: {
        name: 'Alya API',
        email: 'alya.api@contoh.id',
        promoNotifications: true,
        orderNotifications: false,
      },
    })
    assert.equal(updated.status, 200)
    assert.equal(updated.data.name, 'Alya API')
    assert.equal(updated.data.notifications.promos, true)
    assert.equal(updated.data.notifications.orders, false)

    const persisted = await request('/api/profile')
    assert.equal(persisted.data.email, 'alya.api@contoh.id')
  })

  await t.test('dashboard and every report format return calculated data', async () => {
    const dashboard = await request('/api/dashboard')
    assert.equal(dashboard.status, 200)
    assert.equal(dashboard.data.weekly.length, 7)
    assert.ok(dashboard.data.metrics.revenue >= 0)
    assert.ok(Array.isArray(dashboard.data.recentOrders))
    assert.ok(Array.isArray(dashboard.data.lowStock))

    for (const period of ['day', 'week', 'month']) {
      const report = await request(`/api/reports?period=${period}`)
      assert.equal(report.status, 200)
      assert.equal(report.data.period, period)
      assert.ok(report.data.summary.completedTransactions > 0)
      assert.ok(Array.isArray(report.data.categories))
      assert.equal(typeof report.data.insights.qrisShare, 'number')
    }

    const csv = await request('/api/reports/export?period=week')
    assert.equal(csv.status, 200)
    assert.match(csv.headers.get('content-type'), /text\/csv/)
    assert.match(csv.headers.get('content-disposition'), /laporan-kopi-laju\.csv/)
    assert.match(csv.payload, /Pendapatan kotor/)
    assert.match(csv.payload, /Kategori/)
  })

  await t.test('table and QR resources create rows and reject duplicates', async () => {
    const before = await request('/api/tables')
    assert.equal(before.data.length, 12)
    assert.ok(before.data.every((table) => table.qrCode.startsWith('kopilaju://table/')))

    const created = await request('/api/tables', {
      method: 'POST',
      json: {},
    })
    assert.equal(created.status, 201)
    assert.equal(created.data.number, '13')
    assert.equal(created.data.status, 'available')

    const duplicate = await request('/api/tables', {
      method: 'POST',
      json: { number: '13' },
    })
    assert.equal(duplicate.status, 409)
    assert.equal(duplicate.error.code, 'TABLE_EXISTS')
  })

  await t.test('staff resources create users and reject duplicate emails', async () => {
    const before = await request('/api/staff')
    assert.equal(before.data.length, 4)

    const created = await request('/api/staff', {
      method: 'POST',
      json: {
        name: 'Dewi API',
        role: 'Admin',
        email: 'dewi.api@kopilaju.id',
      },
    })
    assert.equal(created.status, 201)
    assert.equal(created.data.role, 'Admin')
    assert.equal(created.data.active, true)

    const duplicate = await request('/api/staff', {
      method: 'POST',
      json: {
        name: 'Dewi Duplikat',
        role: 'Kasir',
        email: 'dewi.api@kopilaju.id',
      },
    })
    assert.equal(duplicate.status, 409)
    assert.equal(duplicate.error.code, 'STAFF_EXISTS')
  })

  await t.test('store settings read and persist allowed values', async () => {
    const before = await request('/api/settings')
    assert.equal(before.data.storeName, 'Kopi Laju')
    assert.equal(before.data.dailySalesTarget, 3000000)

    const updated = await request('/api/settings', {
      method: 'PATCH',
      json: {
        storeName: 'Kopi Laju API',
        dailySalesTarget: 4500000,
        ignoredKey: 'tidak disimpan',
      },
    })
    assert.equal(updated.status, 200)
    assert.equal(updated.data.storeName, 'Kopi Laju API')
    assert.equal(updated.data.dailySalesTarget, 4500000)
    assert.equal(updated.data.ignoredKey, undefined)

    const persisted = await request('/api/settings')
    assert.equal(persisted.data.dailySalesTarget, 4500000)
  })
})
