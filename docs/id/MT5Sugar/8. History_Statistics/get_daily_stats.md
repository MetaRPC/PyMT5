# Ambil Statistik Harian (`get_daily_stats`)

> **Method Sugar:** Mengembalikan statistik trading komprehensif untuk hari tertentu.

**Informasi API:**

* **Method:** `sugar.get_daily_stats(target_date)`
* **Mengembalikan:** Dataclass `DailyStats` dengan statistik lengkap
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | Tidak | `None` | Tanggal untuk mengambil statistik (None = hari ini) |

---

## Nilai yang Dikembalikan

Dataclass `DailyStats` dengan field berikut:

| Field | Tipe | Deskripsi |
|-------|------|-------------|
| `date` | `date` | Tanggal untuk statistik ini |
| `deals_count` | `int` | Jumlah posisi yang ditutup |
| `profit` | `float` | Total keuntungan/kerugian kotor |
| `commission` | `float` | Total komisi yang dibayar |
| `swap` | `float` | Total swap (rollover) |
| `volume` | `float` | Total volume yang diperdagangkan dalam lots |

**Field terhitung:**

- `net_profit = profit + commission + swap` (hitung secara manual)

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Mengambil semua posisi yang ditutup untuk hari yang ditentukan
- Menghitung statistik komprehensif
- Mengembalikan objek DailyStats terstruktur
- Mencakup rincian komisi dan swap

**Perilaku utama:**

- Default ke hari ini jika tidak ada tanggal yang ditentukan
- Mengambil hingga 10.000 posisi
- Komisi biasanya bernilai negatif
- Swap bisa positif atau negatif
- Mengembalikan statistik meskipun tidak ada Deal (semua nol)

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_daily_stats()
    ↓ mengonversi date menjadi rentang datetime
    ↓ memanggil
MT5Service.get_positions_history()
    ↓ melakukan iterasi posisi
    ↓ menjumlahkan profit, commission, swap, volume
    ↓ mengembalikan dataclass DailyStats
```

**Rantai pemanggilan:**

1. Sugar mengonversi date menjadi rentang datetime (00:00:00 hingga 23:59:59)
2. Sugar memanggil Service.get_positions_history() untuk hari tersebut
3. Sugar melakukan iterasi pada history_positions
4. Sugar menjumlahkan: profit, commission, swap, volume
5. Mengembalikan dataclass DailyStats dengan hasilnya

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Kapan Digunakan

**Gunakan `get_daily_stats()` ketika:**

- Perlu rincian harian lengkap
- Melacak biaya komisi
- Menganalisis keuntungan bersih setelah biaya
- Laporan performa harian
- Analisis volume

**Jangan gunakan ketika:**

- Hanya perlu keuntungan kotor (gunakan `get_profit()`)
- Perlu detail Deal (gunakan `get_deals()`)
- Perlu statistik beberapa hari (panggil beberapa kali)

---

## 🔗 Contoh

### Contoh 1: Statistik Lengkap Hari Ini

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ambil statistik hari ini
    stats = await sugar.get_daily_stats()

    # Hitung keuntungan bersih
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Laporan Harian untuk {stats.date}:")
    print(f"  Trade: {stats.deals_count}")
    print(f"  Volume: {stats.volume} lots")
    print(f"  Keuntungan Kotor: ${stats.profit:.2f}")
    print(f"  Komisi: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Keuntungan Bersih: ${net_profit:.2f}")

# Output:
# Laporan Harian untuk 2026-02-03:
#   Trade: 12
#   Volume: 1.5 lots
#   Keuntungan Kotor: $180.50
#   Komisi: $-15.30
#   Swap: $-2.10
#   Keuntungan Bersih: $163.10
```

### Contoh 2: Bandingkan Beberapa Hari

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ambil 5 hari terakhir
    print("Performa 5 Hari Terakhir:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} trade, "
              f"${net:+.2f} P&L bersih")

# Output:
# Performa 5 Hari Terakhir:
# 2026-02-03: 12 trade, $+163.10 P&L bersih
# 2026-02-02: 8 trade, $-45.20 P&L bersih
# 2026-02-01: 15 trade, $+220.50 P&L bersih
```

### Contoh 3: Analisis Biaya

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # Hitung biaya per trade
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Analisis Biaya:")
        print(f"  Rata-rata komisi per trade: ${avg_commission:.2f}")
        print(f"  Total biaya trading: ${total_costs:.2f}")
        print(f"  Biaya sebagai % dari keuntungan kotor: {costs_pct:.1f}%")
```

---

## Kesalahan Umum

**Kesalahan 1: Lupa bahwa komisi bernilai negatif**
```python
stats = await sugar.get_daily_stats()

# ERROR: Komisi sudah negatif, jangan dikurangi lagi
net_profit = stats.profit - stats.commission  # SALAH!

# BENAR: Komisi negatif, jadi tambahkan
net_profit = stats.profit + stats.commission  # BENAR
```

**Kesalahan 2: Tidak memeriksa deals_count**
```python
stats = await sugar.get_daily_stats()

# Menghitung rata-rata tanpa memeriksa nol
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError jika tidak ada Deal
```

**Solusi:** Selalu periksa deals_count terlebih dahulu
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Kesalahan 3: Mengharapkan data historis ada**
```python
# Meminta tanggal sebelum akun ada
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Mengembalikan semua nol, bukan error
```

**Solusi:** Periksa apakah data ada
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("Tidak ada trade pada tanggal ini")
```

---

## Tips Pro

**Tip 1: Helper penghitung keuntungan bersih**
```python
def calculate_net(stats):
    """Hitung keuntungan bersih dari DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Keuntungan bersih: ${net:.2f}")
```

**Tip 2: Ringkasan mingguan**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Agregasi statistik mingguan."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Ambil 7 hari terakhir
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Ringkasan Mingguan:")
    print(f"  Total trade: {total_deals}")
    print(f"  Total volume: {total_volume} lots")
    print(f"  Keuntungan bersih: ${net_profit:.2f}")
```

**Tip 3: Penghitungan profit factor**
```python
async def profit_factor():
    """Hitung profit factor (keuntungan kotor / kerugian kotor)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Ambil bulan ini
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"Profit Factor: {pf:.2f}")
    else:
        print("Tidak ada trade yang merugi")
```

---

## 📚 Lihat Juga

- [get_deals](get_deals.md) - Ambil Deal historis
- [get_profit](get_profit.md) - Ambil keuntungan kotor untuk periode
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Floating profit
