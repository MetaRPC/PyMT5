## order_history — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode asynchronous tingkat rendah `order_history()` untuk mengambil **data trading historis untuk rentang waktu tertentu** dan melakukan **analisis trade kustom** di sisi klien.

Dalam skenario ini, metode digunakan sebagai sumber data mentah untuk menghitung:

* jumlah trade yang menang
* jumlah trade yang kalah
* win rate
* total keuntungan dan kerugian

Semua logika analitis diimplementasikan dalam kode pengguna.

---

## Method Signature

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* Metode ini bersifat asynchronous dan dipanggil dengan `await`
* `from_dt` / `to_dt` mendefinisikan rentang waktu untuk pengambilan riwayat
* `items_per_page=0` menonaktifkan paginasi dan mengembalikan semua data sekaligus
* Metode mengembalikan record historis tanpa analisis apa pun

---

## 🧩 Contoh Kode — Analisis Trade Menang vs Kalah

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Menganalisis trade menang vs kalah"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("Statistik Trading:")
    print(f"  Total trade: {total_trades}")
    print(f"  Menang: {wins} ({win_rate:.1f}%)")
    print(f"  Kalah: {losses}")
    print(f"  Keuntungan menang: ${total_win_profit:.2f}")
    print(f"  Keuntungan kalah: ${total_loss_profit:.2f}")
    print(f"  Keuntungan bersih: ${result['net_profit']:+.2f}")

    return result
```

Contoh ini mendemonstrasikan alur kerja analisis lengkap di tingkat pengguna yang dibangun di atas data historis mentah.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Memanggil Metode order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

Pada langkah ini:

* satu permintaan asynchronous dilakukan
* server mengembalikan semua record historis dalam rentang waktu yang diberikan
* tidak ada pemfilteran, agregasi, atau klasifikasi yang diterapkan

Hasilnya merepresentasikan **data trading historis mentah**.

---

### 2️⃣ Menginisialisasi Penghitung dan Akumulator

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Variabel-variabel ini adalah bagian dari logika pengguna:

* API tidak melacak statistik menang/kalah
* semua penghitung diinisialisasi secara manual

---

### 3️⃣ Beriterasi Melalui Record Historis

```python
for item in data.history_data:
```

`history_data` adalah daftar record riwayat.

Setiap record dapat merepresentasikan entitas yang berbeda (order, Deal, dll.), sehingga kode pengguna harus memutuskan apa yang akan diproses.

---

### 4️⃣ Memfilter Hanya Deal yang Dieksekusi

```python
if item.history_deal:
```

Dalam contoh ini:

* hanya Deal yang dieksekusi yang dianalisis
* record tanpa Deal dilewati

Aturan pemfilteran ini sepenuhnya ditentukan oleh pengguna.

---

### 5️⃣ Mengklasifikasikan Trade berdasarkan Keuntungan

```python
profit = item.history_deal.profit
```

Nilai keuntungan kemudian diklasifikasikan:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API tidak mendefinisikan apa yang merupakan kemenangan atau kekalahan.

---

### 6️⃣ Menghitung Statistik Akhir

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Semua perhitungan statistik dilakukan dalam kode pengguna, termasuk penanganan kasus tepi.

---

### 7️⃣ Membangun Objek Hasil

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

Hasil analitis akhir adalah konstruksi murni di sisi klien.

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`order_history()`**:

* mengambil record trading historis
* memfilter berdasarkan rentang waktu
* mendukung pengurutan dan paginasi
* tidak menganalisis atau mengagregasi data

**Kode pengguna**:

* memilih record mana yang akan diproses
* mendefinisikan logika menang/kalah
* menghitung statistik
* menghasilkan output analitis

---

## Ringkasan

Contoh ini mengilustrasikan pola standar untuk bekerja dengan data historis:

> **ambil riwayat mentah → filter record → analisis hasil → bangun statistik**

Metode `order_history()` menyediakan akses data historis, sementara semua logika analitis dan pengambilan keputusan tetap berada di sisi pengguna.
