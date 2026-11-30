# Bagian Laporan — Konfigurasi Database Server Amazon RDS

## 3.2 Konfigurasi Database Server

Database server aplikasi Kopi Laju dibuat menggunakan Amazon Relational Database
Service (Amazon RDS) dengan engine Microsoft SQL Server. Amazon RDS dipilih
karena menyediakan database relasional terkelola, endpoint jaringan, backup,
monitoring, serta pengelolaan infrastruktur tanpa memasang sistem operasi dan
SQL Server secara manual pada virtual machine.

SQL Server Management Studio (SSMS) digunakan sebagai aplikasi klien untuk
menghubungkan komputer lokal ke instance RDS, membuat database, menjalankan
skrip, dan memeriksa hasil query. SSMS bukan database server; database server
tetap berjalan pada Amazon RDS.

### 3.2.1 Persiapan

Tools yang digunakan:

| Tools | Fungsi |
|---|---|
| AWS Management Console | Membuat dan mengonfigurasi instance RDS |
| Amazon RDS SQL Server | Menjalankan database Microsoft SQL Server di cloud |
| SSMS 22 | Mengelola database dan menjalankan query |
| Skrip SQL Kopi Laju | Membuat tabel, relasi, indeks, dan data awal |

SSMS 22 telah tersedia pada komputer praktikum sehingga tidak dilakukan
instalasi ulang. Koneksi ke RDS tidak mewajibkan SQL Server Developer lokal.

> **Bukti yang dimasukkan:** screenshot aplikasi SSMS yang sudah dapat dibuka.

### 3.2.2 Pembuatan Instance RDS

Pada AWS Management Console dibuka layanan **Aurora and RDS**, kemudian dipilih
**Databases → Create database → Full configuration**. Konfigurasi yang digunakan:

| Parameter | Nilai |
|---|---|
| AWS Region | Asia Pacific (Singapore), `ap-southeast-1` |
| Engine type | Microsoft SQL Server |
| Database management type | Amazon RDS |
| Edition | SQL Server Express Edition |
| Template | Free tier, jika tersedia pada akun |
| DB instance identifier | `kopilaju-sqlserver` |
| Credentials management | Self managed |
| Master username | `admin` |
| DB instance class | `db.t3.micro` |
| Storage | General Purpose SSD (`gp2`) |
| Allocated storage | 20 GiB |
| Compute resource | Don't connect to an EC2 compute resource |
| VPC | Default VPC |
| DB subnet group | Default |
| Public access | Yes |
| VPC security group | `kopilaju-sqlserver-sg` |
| Availability Zone | No preference |
| RDS Proxy | Tidak digunakan |
| Database port | 1433 |
| Monitoring | Database Insights — Standard |

Nama instance dan password harus unik serta disimpan secara pribadi. Password,
connection string, dan token tidak ditampilkan dalam laporan atau repository.

> **Bukti yang dimasukkan:** screenshot pilihan engine, identitas instance,
> kelas instance, storage, connectivity, security group, dan estimasi biaya
> sebelum menekan **Create database**.

### 3.2.3 Konfigurasi Jaringan dan Keamanan

Public access diaktifkan agar SSMS pada komputer praktikum dapat terhubung ke
endpoint RDS. Security group hanya membuka inbound TCP port 1433 dari IP publik
komputer praktikum (**My IP**), bukan dari `0.0.0.0/0`. Pembatasan sumber koneksi
ini mengurangi risiko akses tidak sah ke SQL Server.

Koneksi aplikasi Vercel akan diatur secara terpisah. Vercel Functions memiliki
alamat keluar dinamis pada paket umum, sehingga akses production memerlukan
strategi jaringan yang aman, misalnya static egress/Secure Compute atau lapisan
API pada AWS. Port database tidak dibuka ke seluruh internet tanpa kontrol.

### 3.2.4 Pembuatan Database, Tabel, dan Relasi

Setelah status instance menjadi **Available**, endpoint dan port dicatat dari
tab **Connectivity & security**. SSMS dihubungkan dengan konfigurasi:

| Parameter SSMS | Nilai |
|---|---|
| Server name | `<endpoint-rds>,1433` |
| Authentication | SQL Server Authentication |
| User name | Master username RDS |
| Password | Master password RDS |
| Encrypt | Mandatory |
| Trust Server Certificate | Sesuai kebutuhan praktikum |

Skrip `database/sqlserver/01_schema_and_seed.sql` dijalankan untuk membuat
database `kopilaju`, 10 tabel, foreign key, indeks, dan data awal.

| Tabel | Fungsi |
|---|---|
| `products` | Menyimpan menu dan stok produk |
| `customers` | Menyimpan profil dan loyalitas pelanggan |
| `cafe_tables` | Menyimpan meja dan kode QR |
| `orders` | Menyimpan transaksi pesanan |
| `order_items` | Menyimpan detail produk pada pesanan |
| `payments` | Menyimpan data pembayaran |
| `stock_movements` | Menyimpan histori perubahan stok |
| `staff` | Menyimpan data staf |
| `settings` | Menyimpan konfigurasi kedai |
| `sequences` | Menyimpan nomor urut pesanan |

Relasi utama:

- `customers.favorite_product_id → products.id`
- `orders.customer_id → customers.id`
- `order_items.order_id → orders.id`
- `order_items.product_id → products.id`
- `payments.order_id → orders.id`
- `stock_movements.product_id → products.id`
- `stock_movements.order_id → orders.id`

Diagram relasi:

```mermaid
erDiagram
  PRODUCTS ||--o{ CUSTOMERS : favorite_product
  CUSTOMERS ||--o{ ORDERS : places
  ORDERS ||--|{ ORDER_ITEMS : contains
  PRODUCTS ||--o{ ORDER_ITEMS : selected_as
  ORDERS ||--o{ PAYMENTS : paid_with
  PRODUCTS ||--o{ STOCK_MOVEMENTS : has
  ORDERS ||--o{ STOCK_MOVEMENTS : causes

  PRODUCTS {
    nvarchar id PK
    nvarchar sku UK
    nvarchar name
    int price
    int stock
  }
  CUSTOMERS {
    nvarchar id PK
    nvarchar favorite_product_id FK
    nvarchar email UK
  }
  ORDERS {
    bigint id PK
    nvarchar code UK
    nvarchar customer_id FK
    int total
  }
  ORDER_ITEMS {
    bigint id PK
    bigint order_id FK
    nvarchar product_id FK
    int quantity
  }
  PAYMENTS {
    nvarchar id PK
    bigint order_id FK
    int amount
  }
  STOCK_MOVEMENTS {
    bigint id PK
    nvarchar product_id FK
    bigint order_id FK
    int quantity
  }
```

> **Bukti yang dimasukkan:** screenshot pesan eksekusi berhasil dan Object
> Explorer yang menampilkan database `kopilaju` beserta tabelnya.

### 3.2.5 Pengujian Database

Skrip `database/sqlserver/02_verification_queries.sql` digunakan untuk:

1. Memeriksa nama database, server, dan versi SQL Server.
2. Menghitung jumlah baris setiap tabel.
3. Menjalankan `SELECT * FROM nama_tabel` pada seluruh tabel.
4. Menampilkan daftar foreign key untuk membuktikan relasi.

Hasil pengujian harus menampilkan data pada semua tabel tanpa error.

> **Bukti yang dimasukkan:** screenshot ringkasan jumlah data, hasil `SELECT`
> produk/pesanan, dan daftar foreign key.

### 3.2.6 Eksplorasi Query

Sebagai nilai tambahan, `database/sqlserver/03_bonus_queries.sql` berisi:

- Filter `WHERE` dengan operator `AND` dan `OR`.
- `JOIN` antara pesanan, detail pesanan, produk, dan pembayaran.
- `UNION` data pelanggan dan staf.
- Agregasi `COUNT`, `SUM`, dan `AVG`.
- Stored procedure `sp_product_stock_report`.
- Trigger `trg_stock_movements_consistency`.

> **Bukti yang dimasukkan:** screenshot hasil JOIN, agregasi penjualan, eksekusi
> stored procedure, dan daftar object procedure/trigger.

### 3.2.7 Refleksi

| Istilah | Penjelasan | Penggunaan |
|---|---|---|
| DB instance identifier | Nama resource instance pada AWS | `kopilaju-sqlserver` pada dashboard RDS |
| Nama database | Database logis di dalam SQL Server | `kopilaju` pada SSMS dan connection string |
| Endpoint | Alamat jaringan instance RDS | Diisi pada **Server name** SSMS dan konfigurasi backend |

Ketiganya berbeda: identifier digunakan AWS untuk mengelola resource, nama
database digunakan query SQL, dan endpoint digunakan klien untuk membuat
koneksi jaringan.

### 3.2.8 Integrasi dengan Aplikasi

Setelah pengujian melalui SSMS berhasil, backend Node.js akan dimigrasikan dari
SQLite ke Microsoft SQL Server. Kredensial disimpan pada environment variables,
bukan di source code:

```text
DB_SERVER=<endpoint-rds>
DB_PORT=1433
DB_NAME=kopilaju
DB_USER=<username>
DB_PASSWORD=<password>
DB_ENCRYPT=true
```

Integrasi dinyatakan selesai setelah endpoint `/api/health`, `/api/products`,
checkout, stok, dan laporan berhasil menggunakan RDS tanpa mengungkap
kredensial.
