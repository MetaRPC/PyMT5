## opened_orders — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode asynchronous tingkat rendah `opened_orders()` untuk mendapatkan **snapshot keadaan akun trading saat ini**:

* daftar order tertunda
* daftar posisi terbuka

Metode ini digunakan untuk pemantauan akun, menampilkan keadaan trading, dan membuat keputusan selanjutnya.

---

## Method Signature

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* Metode ini bersifat asynchronous dan dipanggil dengan `await`
* `sort_mode` memengaruhi **hanya urutan order tertunda**
* posisi dikembalikan tanpa pengurutan
* Metode mengembalikan satu objek keadaan teragregasi

---

## 🧩 Contoh Kode — Mendapatkan Order dan Posisi yang Terbuka

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Order tertunda: {len(data.opened_orders)}")
print(f"Posisi terbuka: {len(data.position_infos)}")

# Menampilkan posisi
for pos in data.position_infos:
    print(
        f"Position #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Menampilkan order
for order in data.opened_orders:
    print(
        f"Order #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

Contoh ini mendemonstrasikan bekerja dengan hasil tanpa pemfilteran atau transformasi tambahan.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Memanggil Metode opened_orders

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

Pada langkah ini:

* satu permintaan asynchronous dilakukan
* server membentuk keadaan trading akun saat ini
* data dikembalikan sebagai satu objek

Objek ini merepresentasikan **snapshot keadaan pada saat tertentu**.

---

### 2️⃣ Struktur Hasil

Balasan berisi dua daftar yang independen:

```python
data.opened_orders     # order tertunda
data.position_infos    # posisi terbuka
```

Ini adalah entitas yang secara fundamental berbeda:

* posisi — trade yang sudah dibuka
* order — instruksi yang menunggu eksekusi

Keduanya dikembalikan bersama karena mencerminkan keadaan akun yang sama.

---

### 3️⃣ Menghitung Order dan Posisi

```python
len(data.opened_orders)
len(data.position_infos)
```

Di sini:

* daftar sudah dibentuk oleh server
* klien cukup menghitung elemen

Metode tidak memfilter atau menyembunyikan data.

---

### 4️⃣ Beriterasi Melalui Posisi Terbuka

```python
for pos in data.position_infos:
```

Setiap elemen dalam daftar posisi berisi satu set field, seperti:

* `ticket` — identifier posisi
* `symbol` — instrumen trading
* `volume` — volume posisi
* `price_open` — harga pembukaan
* `profit` — keuntungan atau kerugian saat ini

Kode pengguna:

* memilih field yang diperlukan
* memformat output
* memutuskan apa yang dianggap penting

---

### 5️⃣ Beriterasi Melalui Order Tertunda

```python
for order in data.opened_orders:
```

Order tertunda:

* tidak memiliki keuntungan saat ini
* menggunakan `volume_initial` alih-alih `volume`
* ada secara terpisah dari posisi

Ini menekankan mengapa metode mengembalikan dua daftar yang berbeda.

---

### 6️⃣ Peran Parameter sort_mode

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Penting:

* pengurutan berlaku **hanya untuk order tertunda**
* posisi tidak diurutkan
* pengurutan dilakukan di sisi server

Klien menerima daftar order yang sudah terurut.

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`opened_orders()`**:

* mengembalikan keadaan order dan posisi saat ini
* mengagregasi data di sisi server
* tidak memfilter atau menganalisisnya
* tidak membuat keputusan trading

**Kode pengguna**:

* memutuskan field mana yang akan digunakan
* bagaimana menampilkan data
* tindakan apa yang akan dilakukan selanjutnya

---

## Ringkasan

Contoh ini mengilustrasikan pola dasar bekerja dengan metode tingkat rendah yang mengagregasi:

> **dapatkan snapshot keadaan → urai data → buat keputusan**

Metode `opened_orders()` menyediakan keadaan trading saat ini, sementara semua logika analisis dan tindakan selanjutnya tetap berada di sisi kode pengguna.
