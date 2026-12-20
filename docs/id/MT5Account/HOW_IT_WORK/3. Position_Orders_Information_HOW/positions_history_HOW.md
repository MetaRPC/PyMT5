## positions_history — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode asynchronous tingkat rendah `positions_history()` untuk mengambil **riwayat posisi yang ditutup untuk periode tertentu** dan menggunakannya untuk **mengekspor data ke format eksternal (CSV)**.

Dalam skenario ini, metode berfungsi sebagai sumber data historis, sementara semua logika pemformatan, perhitungan, dan penyimpanan hasil diimplementasikan di sisi kode pengguna.

---

## Method Signature

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* metode ini bersifat asynchronous dan dipanggil dengan `await`
* `open_from` / `open_to` mendefinisikan rentang waktu pembukaan posisi
* `size=0` berarti semua record dikembalikan dalam satu balasan
* metode hanya mengembalikan data historis tanpa agregasi apa pun

---

## 🧩 Contoh Kode — Mengekspor Riwayat Posisi ke CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Mengekspor posisi yang ditutup ke CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] Mengekspor {len(data.history_positions)} posisi ke {filename}")
```

Contoh ini mendemonstrasikan skenario ekspor data lengkap di tingkat pengguna yang dibangun di atas metode tingkat rendah.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Memanggil Metode positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

Pada langkah ini:

* satu permintaan asynchronous dibuat ke server
* server memfilter posisi historis berdasarkan waktu pembukaan
* data dikembalikan sebagai daftar `history_positions`

Metode tidak melakukan perhitungan apa pun atau memodifikasi data.

---

### 2️⃣ Menyiapkan File CSV

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Ini sepenuhnya logika pengguna:

* pemilihan format (CSV)
* encoding
* metode penulisan data

API tidak berpartisipasi dalam proses ini.

---

### 3️⃣ Menulis Header

```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    'Volume', 'Open Price', 'Close Price',
    'Profit', 'Commission', 'Swap', 'Total'
])
```

Header kolom:

* ditentukan oleh pengguna
* mencerminkan set field yang dipilih

---

### 4️⃣ Beriterasi Melalui Posisi Historis

```python
for pos in data.history_positions:
```

Setiap elemen `pos` merepresentasikan satu posisi yang ditutup dan berisi:

* identifier
* harga pembukaan dan penutupan
* metrik finansial

---

### 5️⃣ Konversi Waktu

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Nilai waktu:

* tiba dalam format protobuf
* dikonversi ke `datetime` untuk pemformatan yang nyaman

---

### 6️⃣ Perhitungan Pengguna

```python
total = pos.profit - pos.commission + pos.swap
```

Menghitung hasil akhir posisi:

* dilakukan di sisi klien
* API tidak menghitung nilai teragregasi

---

### 7️⃣ Menulis Baris ke CSV

```python
writer.writerow([...])
```

Pada langkah ini:

* field posisi yang diperlukan dipilih
* data dikonversi ke format string
* satu baris file CSV dibentuk

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`positions_history()`**:

* mengembalikan riwayat posisi berdasarkan filter yang ditentukan
* melakukan pengurutan dan pemfilteran waktu
* tidak menganalisis atau memformat data

**Kode pengguna**:

* mendefinisikan format ekspor
* melakukan perhitungan
* mengelola output data

---

## Ringkasan

Contoh ini mengilustrasikan pola standar untuk bekerja dengan data historis:

> **ambil riwayat → transformasi data → simpan ke format eksternal**

Metode `positions_history()` menyediakan akses ke posisi historis, sementara semua logika ekspor dan pemrosesan data sepenuhnya diimplementasikan di sisi pengguna.
