# Ambil Keuntungan Historis (`get_profit`)

> **Method Sugar:** Menghitung total keuntungan/kerugian terealisasi untuk periode waktu tertentu.

**Informasi API:**

* **Method:** `sugar.get_profit(period, from_date, to_date)`
* **Mengembalikan:** Total keuntungan sebagai float
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Tidak | `Period.TODAY` | Enum periode waktu (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Tidak | `None` | Tanggal mulai (wajib jika period=CUSTOM) |
| `to_date` | `Optional[date]` | Tidak | `None` | Tanggal akhir (wajib jika period=CUSTOM) |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `float` | Total keuntungan/kerugian terealisasi dalam mata uang akun (positif = keuntungan, negatif = kerugian) |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Mengambil posisi yang ditutup untuk periode
- Menjumlahkan field profit dari semua Deal
- Mengembalikan total P&L terealisasi
- Mengembalikan 0.0 jika tidak ada Deal

**Perilaku utama:**

- Hanya posisi yang ditutup (keuntungan terealisasi)
- Mencakup keuntungan dan kerugian keduanya
- TIDAK mengurangi commission/swap (gunakan `get_daily_stats` untuk nilai bersih)
- Mengembalikan 0.0 jika tidak ada Deal (bukan None)

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_profit()
    ↓ memanggil
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ menjumlahkan order.profit untuk semua Deal
    ↓ mengembalikan total
```

**Rantai pemanggilan:**

1. Sugar memanggil get_deals() untuk mengambil posisi
2. Sugar menjumlahkan field order.profit dari semua posisi
3. Mengembalikan total jumlah

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Memanggil get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## Method Praktis

Semua method ini secara internal memanggil `get_profit()` dengan periode yang berbeda:

```python
# Keuntungan hari ini
profit = await sugar.get_profit_today()
# Sama dengan: await sugar.get_profit(Period.TODAY)

# Keuntungan minggu ini (Senin hingga hari ini)
profit = await sugar.get_profit_this_week()
# Sama dengan: await sugar.get_profit(Period.THIS_WEEK)

# Keuntungan bulan ini
profit = await sugar.get_profit_this_month()
# Sama dengan: await sugar.get_profit(Period.THIS_MONTH)

# Rentang tanggal kustom
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Kapan Digunakan

**Gunakan `get_profit()` ketika:**

- Pemeriksaan keuntungan cepat untuk periode
- Pelacakan performa harian/mingguan/bulanan
- Membandingkan profitabilitas antar periode
- Laporan performa

**Jangan gunakan ketika:**

- Perlu detail Deal (gunakan `get_deals()`)
- Perlu rincian commission/swap (gunakan `get_daily_stats()`)
- Perlu floating profit (gunakan `get_total_profit()`)

---

## 🔗 Contoh

### Contoh 1: Performa Hari Ini

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ambil keuntungan hari ini
    profit = await sugar.get_profit(Period.TODAY)
    # Atau: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Keuntungan hari ini: ${profit:.2f}")
    elif profit < 0:
        print(f"Kerugian hari ini: ${abs(profit):.2f}")
    else:
        print("Breakeven atau tidak ada trade hari ini")

# Output:
# Keuntungan hari ini: $125.50
```

### Contoh 2: Pelacakan Kemajuan Mingguan

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ambil keuntungan minggu ini
    weekly = await sugar.get_profit_this_week()

    # Ambil saldo untuk menghitung persentase
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"Performa Minggu Ini:")
    print(f"  Keuntungan: ${weekly:.2f}")
    print(f"  Return: {weekly_pct:+.2f}%")
```

### Contoh 3: Perbandingan Bulanan

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Bandingkan 3 bulan terakhir
    months = [
        ("Januari", date(2024, 1, 1), date(2024, 1, 31)),
        ("Februari", date(2024, 2, 1), date(2024, 2, 29)),
        ("Maret", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Performa Bulanan:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Output:
# Performa Bulanan:
#   Januari: $+250.30
#   Februari: $-45.20
#   Maret: $+180.50
```

---

## Kesalahan Umum

**Kesalahan 1: Keliru dengan floating profit**
```python
# get_profit() = keuntungan TEREALISASI (posisi yang ditutup)
realized = await sugar.get_profit_today()

# get_total_profit() = FLOATING profit (posisi terbuka)
floating = await sugar.get_total_profit()

# Keduanya berbeda!
print(f"Terealisasi: ${realized:.2f}")
print(f"Floating: ${floating:.2f}")
```

**Kesalahan 2: Mengharapkan None alih-alih 0**
```python
# Mengembalikan 0.0 jika tidak ada trade, bukan None
profit = await sugar.get_profit_today()

if profit:  # 0.0 bernilai falsy, tetapi valid
    print("Mendapat keuntungan/kerugian")
```

**Solusi:** Bandingkan secara eksplisit
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Keuntungan: ${profit:.2f}")
elif profit < 0:
    print(f"Kerugian: ${abs(profit):.2f}")
else:
    print("Tidak ada trade atau breakeven")
```

**Kesalahan 3: Tidak memperhitungkan commission/swap**
```python
# get_profit() hanya menjumlahkan field order.profit
# Tidak mengurangi commission dan swap secara terpisah
profit = await sugar.get_profit_today()
# Ini adalah keuntungan kotor, bukan bersih
```

**Solusi:** Gunakan get_daily_stats untuk rincian
```python
stats = await sugar.get_daily_stats()
print(f"Keuntungan kotor: ${stats.total_profit:.2f}")
print(f"Komisi: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Keuntungan bersih: ${stats.net_profit:.2f}")
```

---

## Tips Pro

**Tip 1: Target keuntungan harian**
```python
# Atur target keuntungan harian
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Target tercapai: ${profit:.2f}")

    # Berhenti trading untuk hari ini
    await sugar.close_all_positions()
```

**Tip 2: Bandingkan hari ini vs kemarin**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Hari ini: ${today:.2f}")
print(f"Kemarin: ${yesterday:.2f}")
print(f"Perubahan: ${change:+.2f}")
```

**Tip 3: Keuntungan per hari dalam seminggu**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Hitung keuntungan rata-rata berdasarkan hari dalam seminggu."""
    from collections import defaultdict

    # Ambil data bulan lalu
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=Sen, 6=Min
        by_weekday[weekday].append(deal.profit)

    days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} rata-rata")
```

---

## 📚 Lihat Juga

- [get_deals](get_deals.md) - Ambil Deal historis (posisi)
- [get_daily_stats](get_daily_stats.md) - Statistik harian komprehensif dengan commission/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Floating profit (posisi terbuka)
