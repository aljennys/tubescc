# Amazon RDS SQL Server — Kopi Laju

Folder ini berisi skrip untuk tugas mandiri Modul 2 Database on Cloud.

## Urutan eksekusi

1. Buat instance **Amazon RDS for Microsoft SQL Server**.
2. Hubungkan SSMS ke endpoint RDS menggunakan SQL Server Authentication.
3. Buka `01_schema_and_seed.sql`, lalu klik **Execute**.
4. Jalankan `02_verification_queries.sql` per blok dan dokumentasikan hasilnya.
5. Jalankan `03_bonus_queries.sql` untuk query bonus.

## Isi database

- Database: `kopilaju`
- Tabel: 10
- Tabel berelasi: pelanggan, produk, pesanan, detail pesanan, pembayaran,
  dan pergerakan stok
- Data awal: produk, pelanggan, meja, staf, pengaturan, pesanan, pembayaran,
  serta pergerakan stok
- Bonus: `WHERE`, `JOIN`, `UNION`, agregasi, stored procedure, dan trigger

Jangan menyimpan endpoint, username, password, atau connection string asli di
repository. Kredensial aplikasi nantinya disimpan sebagai environment variables
Vercel.
