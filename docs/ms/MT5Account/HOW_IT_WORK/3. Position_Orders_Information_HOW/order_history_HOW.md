## order_history — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah tak segerak peringkat rendah `order_history()` untuk mendapatkan **data dagangan bersejarah bagi julat masa tertentu** dan melakukan **analisis dagangan tersuai** di sisi klien.

Dalam senario ini, kaedah digunakan sebagai sumber data mentah untuk mengira:

* bilangan dagangan menang
* bilangan dagangan rugi
* kadar menang
* jumlah keuntungan dan kerugian

Semua logik analitik dilaksanakan dalam kod pengguna.

---

## Tandatangan Kaedah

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

Perkara utama:

* Kaedah ini tak segerak dan dipanggil dengan `await`
* `from_dt` / `to_dt` menentukan julat masa untuk mendapatkan sejarah
* `items_per_page=0` melumpuhkan penghalamanan dan mengembalikan semua data sekaligus
* Kaedah ini mengembalikan rekod bersejarah tanpa sebarang analisis

---

## 🧩 Contoh Kod — Analisis Dagangan Menang vs Rugi

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Menganalisis dagangan menang vs rugi"""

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

    print("Statistik Dagangan:")
    print(f"  Jumlah dagangan: {total_trades}")
    print(f"  Menang: {wins} ({win_rate:.1f}%)")
    print(f"  Rugi: {losses}")
    print(f"  Keuntungan menang: ${total_win_profit:.2f}")
    print(f"  Keuntungan rugi: ${total_loss_profit:.2f}")
    print(f"  Keuntungan bersih: ${result['net_profit']:+.2f}")

    return result
```

Contoh ini menunjukkan aliran kerja analisis peringkat pengguna yang lengkap yang dibina di atas data bersejarah mentah.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Memanggil Kaedah order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

Pada langkah ini:

* satu permintaan tak segerak dilakukan
* pelayan mengembalikan semua rekod bersejarah dalam julat masa yang diberikan
* tiada penapisan, pengagregatan, atau pengelasan dikenakan

Hasilnya mewakili **data dagangan bersejarah mentah**.

---

### 2️⃣ Memulakan Pembilang dan Pengumpul

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Pemboleh ubah ini ialah sebahagian daripada logik pengguna:

* API tidak menjejak statistik menang/rugi
* semua pembilang dimulakan secara manual

---

### 3️⃣ Mengulang Melalui Rekod Bersejarah

```python
for item in data.history_data:
```

`history_data` ialah senarai rekod sejarah.

Setiap rekod mungkin mewakili entiti yang berbeza (order, dagangan, dsb.), jadi kod pengguna mesti memutuskan apa yang perlu diproses.

---

### 4️⃣ Menapis Hanya Dagangan yang Dilaksanakan

```python
if item.history_deal:
```

Dalam contoh ini:

* hanya dagangan yang dilaksanakan dianalisis
* rekod tanpa dagangan dilangkau

Peraturan penapisan ini sepenuhnya ditakrifkan oleh pengguna.

---

### 5️⃣ Mengelaskan Dagangan mengikut Keuntungan

```python
profit = item.history_deal.profit
```

Nilai keuntungan kemudian dikelaskan:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API tidak menentukan apa yang membentuk kemenangan atau kerugian.

---

### 6️⃣ Mengira Statistik Akhir

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Semua pengiraan statistik dilakukan dalam kod pengguna, termasuk pengendalian kes tepi.

---

### 7️⃣ Membina Objek Hasil

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

Hasil analitik akhir ialah binaan tulen di sisi klien.

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`order_history()`**:

* mendapatkan rekod dagangan bersejarah
* menapis mengikut julat masa
* menyokong pengisihan dan penghalamanan
* tidak menganalisis atau mengagregat data

**Kod pengguna**:

* memilih rekod yang mana untuk diproses
* mentakrifkan logik menang/rugi
* mengira statistik
* menghasilkan output analitik

---

## Ringkasan

Contoh ini menggambarkan corak standard untuk bekerja dengan data bersejarah:

> **dapatkan sejarah mentah → tapis rekod → analisis hasil → bina statistik**

Kaedah `order_history()` menyediakan akses data bersejarah, manakala semua logik analitik dan membuat keputusan kekal di sisi pengguna.
