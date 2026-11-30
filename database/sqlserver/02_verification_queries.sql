/*
  Verifikasi tugas mandiri Modul 2.
  Jalankan per blok dan ambil screenshot Results di SSMS.
*/

USE [kopilaju];
GO

-- Memastikan database aktif dan engine berasal dari SQL Server.
SELECT
  DB_NAME() AS database_name,
  @@SERVERNAME AS server_name,
  @@VERSION AS sql_server_version;
GO

-- Daftar tabel dan jumlah baris. Cocok untuk screenshot ringkasan.
SELECT N'products' AS table_name, COUNT(*) AS row_count FROM dbo.products
UNION ALL SELECT N'customers', COUNT(*) FROM dbo.customers
UNION ALL SELECT N'cafe_tables', COUNT(*) FROM dbo.cafe_tables
UNION ALL SELECT N'orders', COUNT(*) FROM dbo.orders
UNION ALL SELECT N'order_items', COUNT(*) FROM dbo.order_items
UNION ALL SELECT N'payments', COUNT(*) FROM dbo.payments
UNION ALL SELECT N'stock_movements', COUNT(*) FROM dbo.stock_movements
UNION ALL SELECT N'staff', COUNT(*) FROM dbo.staff
UNION ALL SELECT N'settings', COUNT(*) FROM dbo.settings
UNION ALL SELECT N'sequences', COUNT(*) FROM dbo.sequences;
GO

-- Sesuai instruksi modul: SELECT * untuk setiap tabel.
SELECT * FROM dbo.products;
SELECT * FROM dbo.customers;
SELECT * FROM dbo.cafe_tables;
SELECT * FROM dbo.orders;
SELECT * FROM dbo.order_items;
SELECT * FROM dbo.payments;
SELECT * FROM dbo.stock_movements;
SELECT * FROM dbo.staff;
SELECT * FROM dbo.settings;
SELECT * FROM dbo.sequences;
GO

-- Membuktikan foreign key/relasi antar tabel.
SELECT
  fk.name AS foreign_key,
  OBJECT_NAME(fk.parent_object_id) AS child_table,
  COL_NAME(fkc.parent_object_id, fkc.parent_column_id) AS child_column,
  OBJECT_NAME(fk.referenced_object_id) AS parent_table,
  COL_NAME(fkc.referenced_object_id, fkc.referenced_column_id) AS parent_column
FROM sys.foreign_keys AS fk
JOIN sys.foreign_key_columns AS fkc
  ON fkc.constraint_object_id = fk.object_id
ORDER BY child_table, foreign_key;
GO
