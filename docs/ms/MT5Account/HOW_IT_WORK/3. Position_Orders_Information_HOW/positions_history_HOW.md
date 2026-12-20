## positions_history — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah tak segerak peringkat rendah `positions_history()` untuk mendapatkan **sejarah posisi tertutup bagi tempoh tertentu** dan menggunakannya untuk **mengeksport data ke format luaran (CSV)**.

Dalam senario ini, kaedah berfungsi sebagai sumber data bersejarah, manakala semua logik pemformatan, pengiraan, dan penyimpanan hasil dilaksanakan di sisi kod pengguna.

---

## Tandatangan Kaedah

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

Perkara utama:

* kaedah ini tak segerak dan dipanggil dengan `await`
* `open_from` / `open_to` menentukan julat masa pembukaan posisi
* `size=0` bermaksud semua rekod dikembalikan dalam satu balasan
* kaedah ini mengembalikan hanya data bersejarah tanpa sebarang pengagregatan

---

## 🧩 Contoh Kod — Mengeksport Sejarah Posisi ke CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Eksport posisi tertutup ke CSV"""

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

    print(f"[OK] Dieksport {len(data.history_positions)} posisi ke {filename}")
```

Contoh ini menunjukkan senario eksport data peringkat pengguna yang lengkap yang dibina di atas kaedah peringkat rendah.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Memanggil Kaedah positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

Pada langkah ini:

* satu permintaan tak segerak dibuat ke pelayan
* pelayan menapis posisi bersejarah mengikut masa pembukaan
* data dikembalikan sebagai senarai `history_positions`

Kaedah ini tidak melakukan sebarang pengiraan atau mengubah data.

---

### 2️⃣ Menyediakan Fail CSV

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Ini sepenuhnya logik pengguna:

* pemilihan format (CSV)
* pengekodan
* kaedah penulisan data

API tidak mengambil bahagian dalam proses ini.

---

### 3️⃣ Menulis Pengepala

```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    'Volume', 'Open Price', 'Close Price',
    'Profit', 'Commission', 'Swap', 'Total'
])
```

Pengepala lajur:

* ditakrifkan oleh pengguna
* mencerminkan set medan yang dipilih

---

### 4️⃣ Mengulang Melalui Posisi Bersejarah

```python
for pos in data.history_positions:
```

Setiap elemen `pos` mewakili satu posisi tertutup dan mengandungi:

* pengecam
* harga pembukaan dan penutupan
* metrik kewangan

---

### 5️⃣ Penukaran Masa

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Nilai masa:

* tiba dalam format protobuf
* ditukar kepada `datetime` untuk pemformatan yang mudah

---

### 6️⃣ Pengiraan Pengguna

```python
total = pos.profit - pos.commission + pos.swap
```

Mengira hasil posisi akhir:

* dilakukan di sisi klien
* API tidak mengira nilai teragregat

---

### 7️⃣ Menulis Baris ke CSV

```python
writer.writerow([...])
```

Pada langkah ini:

* medan posisi yang diperlukan dipilih
* data ditukar kepada format string
* satu baris fail CSV dibentuk

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`positions_history()`**:

* mengembalikan sejarah posisi berdasarkan penapis yang ditentukan
* melakukan pengisihan dan penapisan masa
* tidak menganalisis atau memformat data

**Kod pengguna**:

* mentakrifkan format eksport
* melakukan pengiraan
* mengurus output data

---

## Ringkasan

Contoh ini menggambarkan corak standard untuk bekerja dengan data bersejarah:

> **dapatkan sejarah → transformasi data → simpan ke format luaran**

Kaedah `positions_history()` menyediakan akses kepada posisi bersejarah, manakala semua logik eksport dan pemprosesan data dilaksanakan sepenuhnya di sisi pengguna.
