/*
  Eksplorasi query untuk bonus Modul 2:
  WHERE, JOIN, UNION, agregasi, stored procedure, dan trigger.
*/

USE [kopilaju];
GO

-- 1. WHERE dengan AND dan OR.
SELECT id, name, category, price, stock, minimum_stock
FROM dbo.products
WHERE (category = N'Kopi Susu' AND price <= 30000)
   OR stock <= minimum_stock
ORDER BY category, price;
GO

-- 2. JOIN empat tabel untuk detail transaksi.
SELECT
  o.code,
  o.customer_name,
  o.status AS order_status,
  p.name AS product_name,
  oi.quantity,
  oi.unit_price,
  oi.line_total,
  pay.method,
  pay.status AS payment_status
FROM dbo.orders AS o
JOIN dbo.order_items AS oi ON oi.order_id = o.id
JOIN dbo.products AS p ON p.id = oi.product_id
JOIN dbo.payments AS pay ON pay.order_id = o.id
ORDER BY o.created_at DESC, oi.id;
GO

-- 3. UNION untuk satu daftar orang dari pelanggan dan staf.
SELECT name, email, N'Pelanggan' AS person_type
FROM dbo.customers
UNION
SELECT name, email, N'Staf' AS person_type
FROM dbo.staff
ORDER BY person_type, name;
GO

-- 4. Fungsi agregasi untuk ringkasan penjualan per metode pembayaran.
SELECT
  payment_method,
  COUNT(*) AS total_orders,
  SUM(total) AS gross_sales,
  AVG(CAST(total AS DECIMAL(18, 2))) AS average_order_value
FROM dbo.orders
WHERE payment_status = N'paid'
GROUP BY payment_method
ORDER BY gross_sales DESC;
GO

-- 5. Stored procedure laporan stok.
CREATE OR ALTER PROCEDURE dbo.sp_product_stock_report
  @minimum_stock_only BIT = 0
AS
BEGIN
  SET NOCOUNT ON;

  SELECT
    id,
    sku,
    name,
    category,
    stock,
    minimum_stock,
    stock - minimum_stock AS stock_margin,
    CASE WHEN stock <= minimum_stock THEN N'Perlu restock' ELSE N'Aman' END AS stock_status
  FROM dbo.products
  WHERE @minimum_stock_only = 0 OR stock <= minimum_stock
  ORDER BY stock_margin, name;
END;
GO

EXEC dbo.sp_product_stock_report @minimum_stock_only = 1;
GO

-- 6. Trigger untuk menjaga konsistensi catatan pergerakan stok.
CREATE OR ALTER TRIGGER dbo.trg_stock_movements_consistency
ON dbo.stock_movements
AFTER INSERT, UPDATE
AS
BEGIN
  SET NOCOUNT ON;

  IF EXISTS (
    SELECT 1
    FROM inserted
    WHERE stock_after <> stock_before + quantity
  )
  BEGIN
    THROW 51000, 'stock_after harus sama dengan stock_before + quantity.', 1;
  END;
END;
GO

-- Memeriksa bahwa stored procedure dan trigger sudah tersedia.
SELECT name, type_desc
FROM sys.objects
WHERE name IN (N'sp_product_stock_report', N'trg_stock_movements_consistency');
GO
