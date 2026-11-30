export const seedProducts = [
  {
    id: 'laju-signature',
    name: 'Kopi Susu Laju',
    shortName: 'Kopi Laju',
    description:
      'Espresso house blend, susu segar, dan gula aren pilihan. Creamy, seimbang, dengan aftertaste karamel.',
    price: 24000,
    category: 'Kopi Susu',
    image: '/images/kopi-susu.jpg',
    badge: 'Best seller',
    rating: 4.9,
    stock: 24,
    minimumStock: 10,
    sku: 'KL-KO-001',
    calories: 180,
  },
  {
    id: 'aren-velocity',
    name: 'Aren Velocity',
    shortName: 'Aren Velocity',
    description:
      'Double ristretto dengan racikan aren yang lebih bold dan sedikit sentuhan sea salt.',
    price: 27000,
    category: 'Kopi Susu',
    image: '/images/hero-coffee.jpg',
    badge: 'Signature',
    rating: 4.8,
    stock: 18,
    minimumStock: 10,
    sku: 'KL-KO-002',
    calories: 195,
  },
  {
    id: 'sea-salt-cloud',
    name: 'Sea Salt Cloud',
    shortName: 'Sea Salt',
    description:
      'Cold brew lembut dengan foam sea salt yang ringan, gurih, dan menyegarkan.',
    price: 29000,
    category: 'Kopi Susu',
    image: '/images/kopi-susu.jpg',
    badge: 'Baru',
    rating: 4.8,
    stock: 12,
    minimumStock: 10,
    sku: 'KL-KO-003',
    calories: 160,
  },
  {
    id: 'americano',
    name: 'Laju Americano',
    shortName: 'Americano',
    description:
      'House blend arabika dengan karakter cokelat, roasted nuts, dan clean finish.',
    price: 20000,
    category: 'Espresso',
    image: '/images/americano.jpg',
    badge: null,
    rating: 4.7,
    stock: 30,
    minimumStock: 10,
    sku: 'KL-ES-004',
    calories: 15,
  },
  {
    id: 'cappuccino',
    name: 'Classic Cappuccino',
    shortName: 'Cappuccino',
    description:
      'Espresso, steamed milk, dan microfoam halus dalam komposisi klasik.',
    price: 25000,
    category: 'Espresso',
    image: '/images/hero-coffee.jpg',
    badge: null,
    rating: 4.7,
    stock: 16,
    minimumStock: 10,
    sku: 'KL-ES-005',
    calories: 135,
  },
  {
    id: 'matcha-cloud',
    name: 'Matcha Cloud',
    shortName: 'Matcha Cloud',
    description:
      'Ceremonial matcha, susu segar, dan vanilla cloud yang lembut serta earthy.',
    price: 28000,
    category: 'Non Kopi',
    image: '/images/tea.jpg',
    badge: 'Favorit',
    rating: 4.9,
    stock: 9,
    minimumStock: 10,
    sku: 'KL-NO-006',
    calories: 170,
  },
  {
    id: 'choco-sprint',
    name: 'Choco Sprint',
    shortName: 'Choco Sprint',
    description: 'Dark chocolate premium dengan susu segar dan sedikit sea salt.',
    price: 27000,
    category: 'Non Kopi',
    image: '/images/chocolate-cake.jpg',
    badge: null,
    rating: 4.6,
    stock: 14,
    minimumStock: 10,
    sku: 'KL-NO-007',
    calories: 220,
  },
  {
    id: 'citrus-tea',
    name: 'Citrus Rush Tea',
    shortName: 'Citrus Tea',
    description: 'Teh melati, lemon, dan madu. Ringan, bright, dan menyegarkan.',
    price: 22000,
    category: 'Non Kopi',
    image: '/images/tea.jpg',
    badge: null,
    rating: 4.7,
    stock: 21,
    minimumStock: 10,
    sku: 'KL-NO-008',
    calories: 95,
  },
  {
    id: 'butter-croissant',
    name: 'Butter Croissant',
    shortName: 'Croissant',
    description:
      'Croissant butter berlapis dengan bagian luar renyah dan tengah yang lembut.',
    price: 22000,
    category: 'Pastry',
    image: '/images/croissant.jpg',
    badge: 'Fresh daily',
    rating: 4.8,
    stock: 7,
    minimumStock: 5,
    sku: 'KL-PA-009',
    calories: 260,
  },
  {
    id: 'pain-au-chocolat',
    name: 'Pain au Chocolat',
    shortName: 'Choco Pastry',
    description:
      'Pastry buttery dengan isian dark chocolate yang rich dan tidak terlalu manis.',
    price: 24000,
    category: 'Pastry',
    image: '/images/chocolate-cake.jpg',
    badge: null,
    rating: 4.7,
    stock: 5,
    minimumStock: 5,
    sku: 'KL-PA-010',
    calories: 290,
  },
]

export const seedCustomer = {
  id: 'cust-001',
  name: 'Alya Putri',
  phone: '81234567890',
  email: 'alya@contoh.id',
  memberSince: '2026-08-17',
  points: 280,
  visits: 12,
  loyaltyStamps: 6,
  favoriteProductId: 'laju-signature',
  orderNotifications: true,
  promoNotifications: false,
}

export const seedStaff = [
  {
    id: 'staff-001',
    name: 'Ari Pratama',
    role: 'Pemilik',
    email: 'ari@kopilaju.id',
    active: true,
  },
  {
    id: 'staff-002',
    name: 'Nadia Putri',
    role: 'Kasir',
    email: 'nadia@kopilaju.id',
    active: true,
  },
  {
    id: 'staff-003',
    name: 'Bima Saputra',
    role: 'Kasir',
    email: 'bima@kopilaju.id',
    active: true,
  },
  {
    id: 'staff-004',
    name: 'Raka Aditama',
    role: 'Admin',
    email: 'raka@kopilaju.id',
    active: false,
  },
]

export const seedSettings = {
  storeName: 'Kopi Laju',
  address: 'Jl. Rasa Cepat No. 17, Bandung',
  whatsapp: '+62 812 3456 7890',
  opensAt: '07.00',
  closesAt: '22.00',
  preparationEstimate: '8—12 menit',
  dailySalesTarget: 3000000,
}

function isoAt(daysAgo, hour, minute) {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

function codeFor(sequence, createdAt) {
  const date = new Date(createdAt)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `KL-${month}${day}-${String(sequence).padStart(3, '0')}`
}

export function buildSeedOrders() {
  const active = [
    {
      sequence: 47,
      customerId: 'cust-001',
      customerName: 'Alya',
      phone: seedCustomer.phone,
      orderType: 'dine-in',
      tableNumber: '07',
      paymentMethod: 'qris',
      paymentStatus: 'paid',
      status: 'new',
      createdAt: isoAt(0, 10, 40),
      note: 'Kopi less ice',
      items: [
        { productId: 'laju-signature', quantity: 2, size: 'Regular', temperature: 'Ice' },
        { productId: 'butter-croissant', quantity: 1, size: 'Regular', temperature: 'Hot' },
      ],
    },
    {
      sequence: 46,
      customerName: 'Raka',
      phone: '81200000046',
      orderType: 'takeaway',
      tableNumber: null,
      paymentMethod: 'cash',
      paymentStatus: 'pending',
      status: 'new',
      createdAt: isoAt(0, 10, 37),
      items: [
        { productId: 'aren-velocity', quantity: 1, size: 'Regular', temperature: 'Ice' },
        { productId: 'matcha-cloud', quantity: 1, size: 'Regular', temperature: 'Ice' },
      ],
    },
    {
      sequence: 45,
      customerName: 'Nadia',
      phone: '81200000045',
      orderType: 'dine-in',
      tableNumber: '03',
      paymentMethod: 'qris',
      paymentStatus: 'paid',
      status: 'processing',
      createdAt: isoAt(0, 10, 34),
      items: [
        { productId: 'sea-salt-cloud', quantity: 1, size: 'Regular', temperature: 'Ice' },
        { productId: 'pain-au-chocolat', quantity: 2, size: 'Regular', temperature: 'Hot' },
      ],
    },
    {
      sequence: 44,
      customerName: 'Bima',
      phone: '81200000044',
      orderType: 'takeaway',
      tableNumber: null,
      paymentMethod: 'qris',
      paymentStatus: 'paid',
      status: 'processing',
      createdAt: isoAt(0, 10, 31),
      items: [
        { productId: 'americano', quantity: 2, size: 'Regular', temperature: 'Hot' },
      ],
    },
    {
      sequence: 43,
      customerName: 'Sinta',
      phone: '81200000043',
      orderType: 'dine-in',
      tableNumber: '11',
      paymentMethod: 'cash',
      paymentStatus: 'paid',
      status: 'ready',
      createdAt: isoAt(0, 10, 28),
      items: [
        { productId: 'laju-signature', quantity: 1, size: 'Regular', temperature: 'Ice' },
        { productId: 'citrus-tea', quantity: 1, size: 'Regular', temperature: 'Ice' },
      ],
    },
  ]

  const customerHistory = [
    {
      sequence: 41,
      customerId: 'cust-001',
      customerName: seedCustomer.name,
      phone: seedCustomer.phone,
      orderType: 'takeaway',
      tableNumber: null,
      paymentMethod: 'qris',
      paymentStatus: 'paid',
      status: 'completed',
      createdAt: isoAt(2, 8, 16),
      items: [
        { productId: 'aren-velocity', quantity: 1, size: 'Regular', temperature: 'Ice' },
        { productId: 'butter-croissant', quantity: 1, size: 'Regular', temperature: 'Hot' },
      ],
    },
    {
      sequence: 33,
      customerId: 'cust-001',
      customerName: seedCustomer.name,
      phone: seedCustomer.phone,
      orderType: 'dine-in',
      tableNumber: '04',
      paymentMethod: 'qris',
      paymentStatus: 'paid',
      status: 'completed',
      createdAt: isoAt(7, 15, 34),
      items: [
        { productId: 'matcha-cloud', quantity: 1, size: 'Regular', temperature: 'Ice' },
      ],
    },
    {
      sequence: 32,
      customerId: 'cust-001',
      customerName: seedCustomer.name,
      phone: seedCustomer.phone,
      orderType: 'takeaway',
      tableNumber: null,
      paymentMethod: 'cash',
      paymentStatus: 'paid',
      status: 'completed',
      createdAt: isoAt(14, 9, 3),
      items: [
        { productId: 'laju-signature', quantity: 2, size: 'Regular', temperature: 'Ice' },
      ],
    },
  ]

  const productIds = seedProducts.map((product) => product.id)
  const names = ['Dimas', 'Nisa', 'Fajar', 'Rani', 'Rizky', 'Tari', 'Bayu', 'Maya']
  const generated = []

  for (let sequence = 1; sequence <= 31; sequence += 1) {
    const daysAgo = sequence % 7
    const firstProduct = productIds[sequence % productIds.length]
    const secondProduct = productIds[(sequence + 3) % productIds.length]
    const createdAt = isoAt(daysAgo, 8 + (sequence % 12), (sequence * 7) % 60)
    generated.push({
      sequence,
      customerName: names[sequence % names.length],
      phone: `8121000${String(sequence).padStart(4, '0')}`,
      orderType: sequence % 3 === 0 ? 'dine-in' : 'takeaway',
      tableNumber: sequence % 3 === 0 ? String((sequence % 12) + 1).padStart(2, '0') : null,
      paymentMethod: sequence % 4 === 0 ? 'cash' : 'qris',
      paymentStatus: 'paid',
      status: 'completed',
      createdAt,
      items: [
        {
          productId: firstProduct,
          quantity: sequence % 5 === 0 ? 2 : 1,
          size: sequence % 4 === 0 ? 'Large' : 'Regular',
          temperature: firstProduct.includes('croissant') ? 'Hot' : 'Ice',
        },
        ...(sequence % 2 === 0
          ? [
              {
                productId: secondProduct,
                quantity: 1,
                size: 'Regular',
                temperature: secondProduct.includes('croissant') ? 'Hot' : 'Ice',
              },
            ]
          : []),
      ],
    })
  }

  return [...generated, ...customerHistory, ...active].map((order) => ({
    ...order,
    code: codeFor(order.sequence, order.createdAt),
  }))
}
