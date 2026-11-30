/*
  Kopi Laju - Amazon RDS for Microsoft SQL Server
  Membuat database, 10 tabel berelasi, indeks, dan data awal.

  Jalankan menggunakan master user RDS melalui SSMS.
  Skrip aman dijalankan ulang karena setiap objek dan data diperiksa terlebih dahulu.
*/

USE [master];
GO

IF DB_ID(N'kopilaju') IS NULL
BEGIN
  EXEC(N'CREATE DATABASE [kopilaju]');
END;
GO

USE [kopilaju];
GO

IF OBJECT_ID(N'dbo.products', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.products (
    id NVARCHAR(64) NOT NULL CONSTRAINT PK_products PRIMARY KEY,
    name NVARCHAR(120) NOT NULL,
    short_name NVARCHAR(80) NOT NULL,
    description NVARCHAR(1000) NOT NULL,
    price INT NOT NULL CONSTRAINT CK_products_price CHECK (price >= 0),
    category NVARCHAR(50) NOT NULL,
    image NVARCHAR(255) NOT NULL,
    badge NVARCHAR(50) NULL,
    rating DECIMAL(2, 1) NOT NULL CONSTRAINT DF_products_rating DEFAULT (0),
    stock INT NOT NULL CONSTRAINT DF_products_stock DEFAULT (0)
      CONSTRAINT CK_products_stock CHECK (stock >= 0),
    minimum_stock INT NOT NULL CONSTRAINT DF_products_minimum_stock DEFAULT (0)
      CONSTRAINT CK_products_minimum_stock CHECK (minimum_stock >= 0),
    sku NVARCHAR(40) NOT NULL CONSTRAINT UQ_products_sku UNIQUE,
    calories INT NULL,
    active BIT NOT NULL CONSTRAINT DF_products_active DEFAULT (1),
    created_at DATETIME2(3) NOT NULL CONSTRAINT DF_products_created_at DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2(3) NOT NULL CONSTRAINT DF_products_updated_at DEFAULT SYSUTCDATETIME()
  );
END;
GO

IF OBJECT_ID(N'dbo.customers', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.customers (
    id NVARCHAR(64) NOT NULL CONSTRAINT PK_customers PRIMARY KEY,
    name NVARCHAR(120) NOT NULL,
    phone NVARCHAR(32) NOT NULL CONSTRAINT UQ_customers_phone UNIQUE,
    email NVARCHAR(255) NOT NULL CONSTRAINT UQ_customers_email UNIQUE,
    member_since DATE NOT NULL,
    points INT NOT NULL CONSTRAINT DF_customers_points DEFAULT (0),
    visits INT NOT NULL CONSTRAINT DF_customers_visits DEFAULT (0),
    loyalty_stamps INT NOT NULL CONSTRAINT DF_customers_loyalty_stamps DEFAULT (0),
    favorite_product_id NVARCHAR(64) NULL,
    order_notifications BIT NOT NULL CONSTRAINT DF_customers_order_notifications DEFAULT (1),
    promo_notifications BIT NOT NULL CONSTRAINT DF_customers_promo_notifications DEFAULT (0),
    created_at DATETIME2(3) NOT NULL CONSTRAINT DF_customers_created_at DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2(3) NOT NULL CONSTRAINT DF_customers_updated_at DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_customers_favorite_product
      FOREIGN KEY (favorite_product_id) REFERENCES dbo.products(id)
  );
END;
GO

IF OBJECT_ID(N'dbo.cafe_tables', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.cafe_tables (
    id NVARCHAR(64) NOT NULL CONSTRAINT PK_cafe_tables PRIMARY KEY,
    number NVARCHAR(10) NOT NULL CONSTRAINT UQ_cafe_tables_number UNIQUE,
    qr_code NVARCHAR(255) NOT NULL CONSTRAINT UQ_cafe_tables_qr_code UNIQUE,
    status NVARCHAR(30) NOT NULL CONSTRAINT DF_cafe_tables_status DEFAULT (N'available'),
    active BIT NOT NULL CONSTRAINT DF_cafe_tables_active DEFAULT (1),
    created_at DATETIME2(3) NOT NULL CONSTRAINT DF_cafe_tables_created_at DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2(3) NOT NULL CONSTRAINT DF_cafe_tables_updated_at DEFAULT SYSUTCDATETIME()
  );
END;
GO

IF OBJECT_ID(N'dbo.orders', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.orders (
    id BIGINT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_orders PRIMARY KEY,
    code NVARCHAR(40) NOT NULL CONSTRAINT UQ_orders_code UNIQUE,
    sequence INT NOT NULL CONSTRAINT UQ_orders_sequence UNIQUE,
    customer_id NVARCHAR(64) NULL,
    customer_name NVARCHAR(120) NOT NULL,
    phone NVARCHAR(32) NOT NULL,
    order_type NVARCHAR(30) NOT NULL,
    table_number NVARCHAR(10) NULL,
    payment_method NVARCHAR(30) NOT NULL,
    payment_status NVARCHAR(30) NOT NULL CONSTRAINT DF_orders_payment_status DEFAULT (N'pending'),
    status NVARCHAR(30) NOT NULL CONSTRAINT DF_orders_status DEFAULT (N'new'),
    subtotal INT NOT NULL CONSTRAINT CK_orders_subtotal CHECK (subtotal >= 0),
    service_fee INT NOT NULL CONSTRAINT DF_orders_service_fee DEFAULT (0),
    total INT NOT NULL CONSTRAINT CK_orders_total CHECK (total >= 0),
    note NVARCHAR(500) NULL,
    loyalty_awarded BIT NOT NULL CONSTRAINT DF_orders_loyalty_awarded DEFAULT (0),
    created_at DATETIME2(3) NOT NULL CONSTRAINT DF_orders_created_at DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2(3) NOT NULL CONSTRAINT DF_orders_updated_at DEFAULT SYSUTCDATETIME(),
    paid_at DATETIME2(3) NULL,
    completed_at DATETIME2(3) NULL,
    CONSTRAINT FK_orders_customer FOREIGN KEY (customer_id) REFERENCES dbo.customers(id)
  );
END;
GO

IF OBJECT_ID(N'dbo.order_items', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.order_items (
    id BIGINT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_order_items PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id NVARCHAR(64) NOT NULL,
    product_name NVARCHAR(120) NOT NULL,
    short_name NVARCHAR(80) NOT NULL,
    quantity INT NOT NULL CONSTRAINT CK_order_items_quantity CHECK (quantity > 0),
    size NVARCHAR(30) NOT NULL,
    temperature NVARCHAR(30) NOT NULL,
    note NVARCHAR(500) NULL,
    unit_price INT NOT NULL CONSTRAINT CK_order_items_unit_price CHECK (unit_price >= 0),
    line_total INT NOT NULL CONSTRAINT CK_order_items_line_total CHECK (line_total >= 0),
    CONSTRAINT FK_order_items_order FOREIGN KEY (order_id)
      REFERENCES dbo.orders(id) ON DELETE CASCADE,
    CONSTRAINT FK_order_items_product FOREIGN KEY (product_id)
      REFERENCES dbo.products(id)
  );
END;
GO

IF OBJECT_ID(N'dbo.payments', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.payments (
    id NVARCHAR(64) NOT NULL CONSTRAINT PK_payments PRIMARY KEY,
    order_id BIGINT NOT NULL,
    method NVARCHAR(30) NOT NULL,
    amount INT NOT NULL CONSTRAINT CK_payments_amount CHECK (amount >= 0),
    status NVARCHAR(30) NOT NULL CONSTRAINT DF_payments_status DEFAULT (N'pending'),
    provider NVARCHAR(50) NOT NULL CONSTRAINT DF_payments_provider DEFAULT (N'prototype'),
    external_reference NVARCHAR(120) NULL,
    expires_at DATETIME2(3) NULL,
    created_at DATETIME2(3) NOT NULL CONSTRAINT DF_payments_created_at DEFAULT SYSUTCDATETIME(),
    paid_at DATETIME2(3) NULL,
    CONSTRAINT FK_payments_order FOREIGN KEY (order_id)
      REFERENCES dbo.orders(id) ON DELETE CASCADE
  );
END;
GO

IF OBJECT_ID(N'dbo.stock_movements', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.stock_movements (
    id BIGINT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_stock_movements PRIMARY KEY,
    product_id NVARCHAR(64) NOT NULL,
    quantity INT NOT NULL,
    stock_before INT NOT NULL,
    stock_after INT NOT NULL,
    reason NVARCHAR(255) NOT NULL,
    order_id BIGINT NULL,
    created_at DATETIME2(3) NOT NULL CONSTRAINT DF_stock_movements_created_at DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_stock_movements_product FOREIGN KEY (product_id)
      REFERENCES dbo.products(id),
    CONSTRAINT FK_stock_movements_order FOREIGN KEY (order_id)
      REFERENCES dbo.orders(id)
  );
END;
GO

IF OBJECT_ID(N'dbo.staff', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.staff (
    id NVARCHAR(64) NOT NULL CONSTRAINT PK_staff PRIMARY KEY,
    name NVARCHAR(120) NOT NULL,
    role NVARCHAR(50) NOT NULL,
    email NVARCHAR(255) NOT NULL CONSTRAINT UQ_staff_email UNIQUE,
    active BIT NOT NULL CONSTRAINT DF_staff_active DEFAULT (1),
    created_at DATETIME2(3) NOT NULL CONSTRAINT DF_staff_created_at DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2(3) NOT NULL CONSTRAINT DF_staff_updated_at DEFAULT SYSUTCDATETIME()
  );
END;
GO

IF OBJECT_ID(N'dbo.settings', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.settings (
    [key] NVARCHAR(80) NOT NULL CONSTRAINT PK_settings PRIMARY KEY,
    value NVARCHAR(MAX) NOT NULL,
    updated_at DATETIME2(3) NOT NULL CONSTRAINT DF_settings_updated_at DEFAULT SYSUTCDATETIME()
  );
END;
GO

IF OBJECT_ID(N'dbo.sequences', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.sequences (
    name NVARCHAR(80) NOT NULL CONSTRAINT PK_sequences PRIMARY KEY,
    value INT NOT NULL
  );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_orders_created_at')
  CREATE INDEX IX_orders_created_at ON dbo.orders(created_at);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_orders_status')
  CREATE INDEX IX_orders_status ON dbo.orders(status);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_orders_customer_id')
  CREATE INDEX IX_orders_customer_id ON dbo.orders(customer_id);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_order_items_order_id')
  CREATE INDEX IX_order_items_order_id ON dbo.order_items(order_id);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_stock_movements_product_id')
  CREATE INDEX IX_stock_movements_product_id ON dbo.stock_movements(product_id);
GO

SET XACT_ABORT ON;
BEGIN TRANSACTION;

DECLARE @now DATETIME2(3) = SYSUTCDATETIME();

IF NOT EXISTS (SELECT 1 FROM dbo.products)
BEGIN
  INSERT INTO dbo.products
    (id, name, short_name, description, price, category, image, badge, rating,
     stock, minimum_stock, sku, calories, active, created_at, updated_at)
  VALUES
    (N'laju-signature', N'Kopi Susu Laju', N'Kopi Laju',
     N'Espresso house blend, susu segar, dan gula aren pilihan.', 24000,
     N'Kopi Susu', N'/images/kopi-susu.jpg', N'Best seller', 4.9, 24, 10,
     N'KL-KO-001', 180, 1, @now, @now),
    (N'aren-velocity', N'Aren Velocity', N'Aren Velocity',
     N'Double ristretto dengan racikan aren dan sentuhan sea salt.', 27000,
     N'Kopi Susu', N'/images/hero-coffee.jpg', N'Signature', 4.8, 18, 10,
     N'KL-KO-002', 195, 1, @now, @now),
    (N'sea-salt-cloud', N'Sea Salt Cloud', N'Sea Salt',
     N'Cold brew lembut dengan foam sea salt.', 29000,
     N'Kopi Susu', N'/images/kopi-susu.jpg', N'Baru', 4.8, 12, 10,
     N'KL-KO-003', 160, 1, @now, @now),
    (N'americano', N'Laju Americano', N'Americano',
     N'House blend arabika dengan karakter cokelat dan roasted nuts.', 20000,
     N'Espresso', N'/images/americano.jpg', NULL, 4.7, 30, 10,
     N'KL-ES-004', 15, 1, @now, @now),
    (N'cappuccino', N'Classic Cappuccino', N'Cappuccino',
     N'Espresso, steamed milk, dan microfoam halus.', 25000,
     N'Espresso', N'/images/hero-coffee.jpg', NULL, 4.7, 16, 10,
     N'KL-ES-005', 135, 1, @now, @now),
    (N'matcha-cloud', N'Matcha Cloud', N'Matcha Cloud',
     N'Ceremonial matcha, susu segar, dan vanilla cloud.', 28000,
     N'Non Kopi', N'/images/tea.jpg', N'Favorit', 4.9, 9, 10,
     N'KL-NO-006', 170, 1, @now, @now),
    (N'choco-sprint', N'Choco Sprint', N'Choco Sprint',
     N'Dark chocolate premium dengan susu segar.', 27000,
     N'Non Kopi', N'/images/chocolate-cake.jpg', NULL, 4.6, 14, 10,
     N'KL-NO-007', 220, 1, @now, @now),
    (N'citrus-tea', N'Citrus Rush Tea', N'Citrus Tea',
     N'Teh melati, lemon, dan madu.', 22000,
     N'Non Kopi', N'/images/tea.jpg', NULL, 4.7, 21, 10,
     N'KL-NO-008', 95, 1, @now, @now),
    (N'butter-croissant', N'Butter Croissant', N'Croissant',
     N'Croissant butter berlapis dengan bagian luar renyah.', 22000,
     N'Pastry', N'/images/croissant.jpg', N'Fresh daily', 4.8, 7, 5,
     N'KL-PA-009', 260, 1, @now, @now),
    (N'pain-au-chocolat', N'Pain au Chocolat', N'Choco Pastry',
     N'Pastry buttery dengan isian dark chocolate.', 24000,
     N'Pastry', N'/images/chocolate-cake.jpg', NULL, 4.7, 5, 5,
     N'KL-PA-010', 290, 1, @now, @now);
END;

IF NOT EXISTS (SELECT 1 FROM dbo.customers WHERE id = N'cust-001')
BEGIN
  INSERT INTO dbo.customers
    (id, name, phone, email, member_since, points, visits, loyalty_stamps,
     favorite_product_id, order_notifications, promo_notifications, created_at, updated_at)
  VALUES
    (N'cust-001', N'Alya Putri', N'81234567890', N'alya@contoh.id',
     '2026-08-17', 280, 12, 6, N'laju-signature', 1, 0, @now, @now);
END;

IF NOT EXISTS (SELECT 1 FROM dbo.cafe_tables)
BEGIN
  INSERT INTO dbo.cafe_tables (id, number, qr_code, status, active, created_at, updated_at)
  VALUES
    (N'table-01', N'01', N'kopilaju://table/01', N'available', 1, @now, @now),
    (N'table-02', N'02', N'kopilaju://table/02', N'available', 1, @now, @now),
    (N'table-03', N'03', N'kopilaju://table/03', N'occupied', 1, @now, @now),
    (N'table-04', N'04', N'kopilaju://table/04', N'available', 1, @now, @now),
    (N'table-05', N'05', N'kopilaju://table/05', N'available', 1, @now, @now),
    (N'table-06', N'06', N'kopilaju://table/06', N'available', 1, @now, @now),
    (N'table-07', N'07', N'kopilaju://table/07', N'occupied', 1, @now, @now),
    (N'table-08', N'08', N'kopilaju://table/08', N'available', 1, @now, @now),
    (N'table-09', N'09', N'kopilaju://table/09', N'available', 1, @now, @now),
    (N'table-10', N'10', N'kopilaju://table/10', N'available', 1, @now, @now),
    (N'table-11', N'11', N'kopilaju://table/11', N'occupied', 1, @now, @now),
    (N'table-12', N'12', N'kopilaju://table/12', N'available', 1, @now, @now);
END;

IF NOT EXISTS (SELECT 1 FROM dbo.staff)
BEGIN
  INSERT INTO dbo.staff (id, name, role, email, active, created_at, updated_at)
  VALUES
    (N'staff-001', N'Ari Pratama', N'Pemilik', N'ari@kopilaju.id', 1, @now, @now),
    (N'staff-002', N'Nadia Putri', N'Kasir', N'nadia@kopilaju.id', 1, @now, @now),
    (N'staff-003', N'Bima Saputra', N'Kasir', N'bima@kopilaju.id', 1, @now, @now),
    (N'staff-004', N'Raka Aditama', N'Admin', N'raka@kopilaju.id', 0, @now, @now);
END;

IF NOT EXISTS (SELECT 1 FROM dbo.settings)
BEGIN
  INSERT INTO dbo.settings ([key], value, updated_at)
  VALUES
    (N'storeName', N'"Kopi Laju"', @now),
    (N'address', N'"Jl. Rasa Cepat No. 17, Bandung"', @now),
    (N'whatsapp', N'"+62 812 3456 7890"', @now),
    (N'opensAt', N'"07.00"', @now),
    (N'closesAt', N'"22.00"', @now),
    (N'preparationEstimate', N'"8—12 menit"', @now),
    (N'dailySalesTarget', N'3000000', @now);
END;

IF NOT EXISTS (SELECT 1 FROM dbo.sequences WHERE name = N'order')
  INSERT INTO dbo.sequences (name, value) VALUES (N'order', 47);

IF NOT EXISTS (SELECT 1 FROM dbo.orders)
BEGIN
  INSERT INTO dbo.orders
    (code, sequence, customer_id, customer_name, phone, order_type, table_number,
     payment_method, payment_status, status, subtotal, service_fee, total, note,
     loyalty_awarded, created_at, updated_at, paid_at, completed_at)
  VALUES
    (N'KL-DEMO-047', 47, N'cust-001', N'Alya', N'81234567890', N'dine-in', N'07',
     N'qris', N'paid', N'new', 70000, 3000, 73000, N'Kopi less ice',
     0, DATEADD(MINUTE, -15, @now), @now, DATEADD(MINUTE, -15, @now), NULL),
    (N'KL-DEMO-046', 46, NULL, N'Raka', N'81200000046', N'takeaway', NULL,
     N'cash', N'pending', N'new', 55000, 0, 55000, NULL,
     0, DATEADD(MINUTE, -18, @now), @now, NULL, NULL),
    (N'KL-DEMO-041', 41, N'cust-001', N'Alya Putri', N'81234567890', N'takeaway', NULL,
     N'qris', N'paid', N'completed', 49000, 0, 49000, NULL,
     1, DATEADD(DAY, -2, @now), DATEADD(DAY, -2, @now),
     DATEADD(DAY, -2, @now), DATEADD(DAY, -2, @now));
END;

DECLARE @order47 BIGINT = (SELECT id FROM dbo.orders WHERE sequence = 47);
DECLARE @order46 BIGINT = (SELECT id FROM dbo.orders WHERE sequence = 46);
DECLARE @order41 BIGINT = (SELECT id FROM dbo.orders WHERE sequence = 41);

IF NOT EXISTS (SELECT 1 FROM dbo.order_items)
BEGIN
  INSERT INTO dbo.order_items
    (order_id, product_id, product_name, short_name, quantity, size,
     temperature, note, unit_price, line_total)
  VALUES
    (@order47, N'laju-signature', N'Kopi Susu Laju', N'Kopi Laju', 2,
     N'Regular', N'Ice', N'Less ice', 24000, 48000),
    (@order47, N'butter-croissant', N'Butter Croissant', N'Croissant', 1,
     N'Regular', N'Hot', NULL, 22000, 22000),
    (@order46, N'aren-velocity', N'Aren Velocity', N'Aren Velocity', 1,
     N'Regular', N'Ice', NULL, 27000, 27000),
    (@order46, N'matcha-cloud', N'Matcha Cloud', N'Matcha Cloud', 1,
     N'Regular', N'Ice', NULL, 28000, 28000),
    (@order41, N'aren-velocity', N'Aren Velocity', N'Aren Velocity', 1,
     N'Regular', N'Ice', NULL, 27000, 27000),
    (@order41, N'butter-croissant', N'Butter Croissant', N'Croissant', 1,
     N'Regular', N'Hot', NULL, 22000, 22000);
END;

IF NOT EXISTS (SELECT 1 FROM dbo.payments)
BEGIN
  INSERT INTO dbo.payments
    (id, order_id, method, amount, status, provider, external_reference,
     expires_at, created_at, paid_at)
  VALUES
    (N'pay-47', @order47, N'qris', 73000, N'paid', N'prototype', N'KL-47',
     DATEADD(MINUTE, 15, @now), DATEADD(MINUTE, -15, @now), DATEADD(MINUTE, -15, @now)),
    (N'pay-46', @order46, N'cash', 55000, N'pending', N'prototype', N'KL-46',
     DATEADD(MINUTE, 15, @now), DATEADD(MINUTE, -18, @now), NULL),
    (N'pay-41', @order41, N'qris', 49000, N'paid', N'prototype', N'KL-41',
     DATEADD(DAY, -2, DATEADD(MINUTE, 15, @now)), DATEADD(DAY, -2, @now),
     DATEADD(DAY, -2, @now));
END;

IF NOT EXISTS (SELECT 1 FROM dbo.stock_movements)
BEGIN
  INSERT INTO dbo.stock_movements
    (product_id, quantity, stock_before, stock_after, reason, order_id, created_at)
  VALUES
    (N'laju-signature', -2, 26, 24, N'Penjualan pesanan KL-DEMO-047', @order47, @now),
    (N'butter-croissant', -1, 8, 7, N'Penjualan pesanan KL-DEMO-047', @order47, @now),
    (N'matcha-cloud', 4, 5, 9, N'Restock bahan dan produk', NULL, DATEADD(HOUR, -2, @now));
END;

COMMIT TRANSACTION;
GO

PRINT N'Database Kopi Laju, tabel, relasi, indeks, dan data awal berhasil disiapkan.';
GO
