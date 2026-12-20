# Dapatkan Statistik Harian (`get_daily_stats`)

> **Kaedah Sugar:** Mengembalikan statistik dagangan yang menyeluruh untuk hari tertentu.

**Maklumat API:**

* **Kaedah:** `sugar.get_daily_stats(target_date)`
* **Pulangan:** Dataclass `DailyStats` dengan statistik lengkap
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | Tidak | `None` | Tarikh untuk mendapatkan statistik (None = hari ini) |

---

## Nilai Pulangan

Dataclass `DailyStats` dengan medan berikut:

| Medan | Jenis | Keterangan |
|-------|------|-------------|
| `date` | `date` | Tarikh untuk statistik ini |
| `deals_count` | `int` | Bilangan posisi yang ditutup |
| `profit` | `float` | Jumlah keuntungan/kerugian kasar |
| `commission` | `float` | Jumlah komisen dibayar |
| `swap` | `float` | Jumlah swap (rollover) |
| `volume` | `float` | Jumlah volume didagangkan dalam lots |

**Medan dikira:**

- `net_profit = profit + commission + swap` (kira secara manual)

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Mengambil semua posisi yang ditutup untuk hari yang dinyatakan
- Mengira statistik yang menyeluruh
- Mengembalikan objek DailyStats yang berstruktur
- Termasuk pecahan komisen dan swap

**Tingkah laku utama:**

- Lalai kepada hari ini jika tiada tarikh dinyatakan
- Mengambil sehingga 10,000 posisi
- Komisen biasanya negatif
- Swap boleh positif atau negatif
- Mengembalikan statistik walaupun tiada dagangan (semua sifar)

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_daily_stats()
    ↓ menukar tarikh kepada julat datetime
    ↓ memanggil
MT5Service.get_positions_history()
    ↓ mengulang posisi
    ↓ menjumlahkan profit, commission, swap, volume
    ↓ mengembalikan dataclass DailyStats
```

**Rantaian panggilan:**

1. Sugar menukar tarikh kepada julat datetime (00:00:00 hingga 23:59:59)
2. Sugar memanggil Service.get_positions_history() untuk hari itu
3. Sugar mengulang history_positions
4. Sugar menjumlahkan: profit, commission, swap, volume
5. Mengembalikan dataclass DailyStats dengan hasilnya

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Bila Hendak Guna

**Guna `get_daily_stats()` apabila:**

- Perlu pecahan harian yang lengkap
- Menjejak kos komisen
- Menganalisis keuntungan bersih selepas yuran
- Laporan prestasi harian
- Analisis volume

**Jangan guna apabila:**

- Hanya perlu keuntungan kasar (guna `get_profit()`)
- Perlu butiran dagangan (guna `get_deals()`)
- Perlu statistik berbilang hari (panggil beberapa kali)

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

    # Dapatkan statistik hari ini
    stats = await sugar.get_daily_stats()

    # Kira keuntungan bersih
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Laporan Harian untuk {stats.date}:")
    print(f"  Dagangan: {stats.deals_count}")
    print(f"  Volume: {stats.volume} lots")
    print(f"  Keuntungan Kasar: ${stats.profit:.2f}")
    print(f"  Komisen: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Keuntungan Bersih: ${net_profit:.2f}")

# Output:
# Laporan Harian untuk 2026-02-03:
#   Dagangan: 12
#   Volume: 1.5 lots
#   Keuntungan Kasar: $180.50
#   Komisen: $-15.30
#   Swap: $-2.10
#   Keuntungan Bersih: $163.10
```

### Contoh 2: Bandingkan Berbilang Hari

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

    # Dapatkan 5 hari terakhir
    print("Prestasi 5 Hari Terakhir:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} dagangan, "
              f"${net:+.2f} P&L bersih")

# Output:
# Prestasi 5 Hari Terakhir:
# 2026-02-03: 12 dagangan, $+163.10 P&L bersih
# 2026-02-02: 8 dagangan, $-45.20 P&L bersih
# 2026-02-01: 15 dagangan, $+220.50 P&L bersih
```

### Contoh 3: Analisis Kos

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
        # Kira kos setiap dagangan
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Analisis Kos:")
        print(f"  Purata komisen setiap dagangan: ${avg_commission:.2f}")
        print(f"  Jumlah kos dagangan: ${total_costs:.2f}")
        print(f"  Kos sebagai % keuntungan kasar: {costs_pct:.1f}%")
```

---

## Perangkap Biasa

**Perangkap 1: Lupa komisen adalah negatif**
```python
stats = await sugar.get_daily_stats()

# ERROR: Komisen sudah negatif, jangan tolak lagi
net_profit = stats.profit - stats.commission  # SALAH!

# BETUL: Komisen negatif, jadi tambahkannya
net_profit = stats.profit + stats.commission  # BETUL
```

**Perangkap 2: Tidak menyemak deals_count**
```python
stats = await sugar.get_daily_stats()

# Mengira purata tanpa menyemak sifar
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError jika tiada dagangan
```

**Penyelesaian:** Sentiasa semak deals_count dahulu
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Perangkap 3: Menjangka data sejarah wujud**
```python
# Meminta tarikh sebelum akaun wujud
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Mengembalikan semua sifar, bukan error
```

**Penyelesaian:** Semak sama ada data wujud
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("Tiada dagangan pada tarikh ini")
```

---

## Petua Pro

**Petua 1: Pembantu kira keuntungan bersih**
```python
def calculate_net(stats):
    """Kira keuntungan bersih daripada DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Keuntungan bersih: ${net:.2f}")
```

**Petua 2: Ringkasan mingguan**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Agregat statistik mingguan."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Dapatkan 7 hari terakhir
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
    print(f"  Jumlah dagangan: {total_deals}")
    print(f"  Jumlah volume: {total_volume} lots")
    print(f"  Keuntungan bersih: ${net_profit:.2f}")
```

**Petua 3: Pengiraan faktor keuntungan**
```python
async def profit_factor():
    """Kira faktor keuntungan (keuntungan kasar / kerugian kasar)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Dapatkan bulan ini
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
        print(f"Faktor Keuntungan: {pf:.2f}")
    else:
        print("Tiada dagangan rugi")
```

---

## 📚 Lihat Juga

- [get_deals](get_deals.md) - Dapatkan dagangan sejarah
- [get_profit](get_profit.md) - Dapatkan keuntungan kasar untuk tempoh
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Keuntungan terapung
