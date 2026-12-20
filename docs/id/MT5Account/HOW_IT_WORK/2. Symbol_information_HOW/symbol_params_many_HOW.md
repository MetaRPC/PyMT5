## symbol_params_many — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode asynchronous tingkat rendah `symbol_params_many()` untuk mengambil **parameter untuk semua simbol** menggunakan pemuatan paginasi.

Metode `symbol_params_many()` dirancang untuk pengambilan informasi secara batch untuk beberapa simbol sekaligus. Karena jumlah simbol bisa besar, API menggunakan **paginasi**.

---

## Method Signature

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* Metode ini bersifat asynchronous dan dipanggil dengan `await`
* Parameter permintaan diteruskan melalui objek `SymbolParamsManyRequest`
* Pengaturan paginasi ditentukan dalam permintaan
* Metode mengembalikan satu halaman data per panggilan

---

## 🧩 Contoh Kode — Beriterasi melalui semua halaman

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"Halaman {page_number}: Mengambil {len(data.symbol_infos)} simbol")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Total simbol yang diambil: {len(all_symbols)}")
    return all_symbols
```

Dalam contoh ini, metode `symbol_params_many()` digunakan di dalam sebuah loop untuk mengambil semua halaman secara berurutan.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Menginisialisasi Parameter Paginasi

```python
page_number = 0
items_per_page = 100
```

* `page_number` menentukan nomor halaman (penomoran dimulai dari `0`)
* `items_per_page` menentukan jumlah maksimum simbol per halaman

Ukuran halaman dipilih oleh pengguna berdasarkan keseimbangan antara kecepatan dan volume data.

---

### 2️⃣ Membentuk Permintaan

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

Pada setiap langkah loop:

* sebuah objek permintaan baru dibuat
* parameter halaman saat ini diatur di dalamnya

Metode tidak menyimpan keadaan paginasi — semua pengelolaan halaman berada di sisi kode pengguna.

---

### 3️⃣ Mengambil Satu Halaman Data

```python
data = await account.symbol_params_many(request)
```

Pada langkah ini:

* satu panggilan asynchronous dilakukan
* server mengembalikan satu halaman simbol
* balasan berisi:

  * daftar parameter simbol untuk halaman saat ini
  * jumlah total simbol (`symbols_total`)

---

### 4️⃣ Mengakumulasi Hasil

```python
all_symbols.extend(data.symbol_infos)
```

Data yang diambil ditambahkan ke daftar keseluruhan.

API tidak mengagregasi halaman secara otomatis — ini dilakukan secara manual dalam kode pengguna.

---

### 5️⃣ Kondisi Keluar Loop

```python
if len(all_symbols) >= data.symbols_total:
    break
```

Loop berhenti ketika:

* jumlah simbol yang terkumpul mencapai jumlah total

---

```python
if len(data.symbol_infos) == 0:
    break
```

Pemeriksaan keamanan tambahan:

* jika server mengembalikan halaman kosong
* permintaan lebih lanjut tidak masuk akal

---

### 6️⃣ Berpindah ke Halaman Berikutnya

```python
page_number += 1
```

Setelah memproses halaman saat ini, nomor dinaikkan dan loop berlanjut.

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`symbol_params_many()`**:

* mengembalikan satu halaman parameter simbol
* melaporkan jumlah total simbol
* tidak mengelola paginasi
* tidak mengagregasi data

**`get_all_symbols()`**:

* mengelola nomor halaman
* mengakumulasi hasil
* menentukan kondisi penghentian
* membentuk daftar akhir

---

## Ringkasan

Contoh ini mendemonstrasikan pola standar bekerja dengan metode tingkat rendah yang terpaginasi:

> **minta halaman → proses data → periksa kondisi → minta halaman berikutnya**

Metode `symbol_params_many()` menyediakan akses ke data berdasarkan halaman, sementara semua logika iterasi dan agregasi diimplementasikan di sisi kode pengguna.
