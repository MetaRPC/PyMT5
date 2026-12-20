# Dapatkan Keuntungan Sejarah (`get_profit`)

> **Kaedah Sugar:** Mengira jumlah keuntungan/kerugian direalisasi untuk tempoh masa yang dinyatakan.

**Maklumat API:**

* **Kaedah:** `sugar.get_profit(period, from_date, to_date)`
* **Pulangan:** Jumlah keuntungan sebagai float
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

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

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Tidak | `Period.TODAY` | Enum tempoh masa (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Tidak | `None` | Tarikh mula (diperlukan jika period=CUSTOM) |
| `to_date` | `Optional[date]` | Tidak | `None` | Tarikh tamat (diperlukan jika period=CUSTOM) |

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `float` | Jumlah keuntungan/kerugian direalisasi dalam mata wang akaun (positif = keuntungan, negatif = kerugian) |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Mengambil posisi yang ditutup untuk tempoh
- Menjumlahkan medan profit daripada semua dagangan
- Mengembalikan jumlah P&L direalisasi
- Mengembalikan 0.0 jika tiada dagangan

**Tingkah laku utama:**

- Hanya posisi yang ditutup (keuntungan direalisasi)
- Termasuk kedua-dua keuntungan dan kerugian
- TIDAK menolak commission/swap (guna `get_daily_stats` untuk bersih)
- Mengembalikan 0.0 jika tiada dagangan (bukan None)

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_profit()
    ↓ memanggil
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ menjumlahkan order.profit untuk semua dagangan
    ↓ mengembalikan jumlah
```

**Rantaian panggilan:**

1. Sugar memanggil get_deals() untuk mengambil posisi
2. Sugar menjumlahkan medan order.profit daripada semua posisi
3. Mengembalikan jumlah keseluruhan

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Memanggil get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## Kaedah Mudah

Semua kaedah ini secara dalaman memanggil `get_profit()` dengan tempoh berbeza:

```python
# Keuntungan hari ini
profit = await sugar.get_profit_today()
# Sama seperti: await sugar.get_profit(Period.TODAY)

# Keuntungan minggu ini (Isnin hingga hari ini)
profit = await sugar.get_profit_this_week()
# Sama seperti: await sugar.get_profit(Period.THIS_WEEK)

# Keuntungan bulan ini
profit = await sugar.get_profit_this_month()
# Sama seperti: await sugar.get_profit(Period.THIS_MONTH)

# Julat tarikh tersuai
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Bila Hendak Guna

**Guna `get_profit()` apabila:**

- Semakan keuntungan pantas untuk tempoh
- Penjejakan prestasi harian/mingguan/bulanan
- Membandingkan keberuntungan merentasi tempoh
- Laporan prestasi

**Jangan guna apabila:**

- Perlu butiran dagangan (guna `get_deals()`)
- Perlu pecahan commission/swap (guna `get_daily_stats()`)
- Perlu keuntungan terapung (guna `get_total_profit()`)

---

## 🔗 Contoh

### Contoh 1: Prestasi Hari Ini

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

    # Dapatkan keuntungan hari ini
    profit = await sugar.get_profit(Period.TODAY)
    # Atau: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Keuntungan hari ini: ${profit:.2f}")
    elif profit < 0:
        print(f"Kerugian hari ini: ${abs(profit):.2f}")
    else:
        print("Breakeven atau tiada dagangan hari ini")

# Output:
# Keuntungan hari ini: $125.50
```

### Contoh 2: Penjejakan Kemajuan Mingguan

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

    # Dapatkan keuntungan minggu ini
    weekly = await sugar.get_profit_this_week()

    # Dapatkan baki untuk mengira peratusan
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"Prestasi Minggu Ini:")
    print(f"  Keuntungan: ${weekly:.2f}")
    print(f"  Pulangan: {weekly_pct:+.2f}%")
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
        ("Mac", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Prestasi Bulanan:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Output:
# Prestasi Bulanan:
#   Januari: $+250.30
#   Februari: $-45.20
#   Mac: $+180.50
```

---

## Perangkap Biasa

**Perangkap 1: Mengelirukan dengan keuntungan terapung**
```python
# get_profit() = keuntungan DIREALISASI (posisi yang ditutup)
realized = await sugar.get_profit_today()

# get_total_profit() = keuntungan TERAPUNG (posisi terbuka)
floating = await sugar.get_total_profit()

# Ia berbeza!
print(f"Direalisasi: ${realized:.2f}")
print(f"Terapung: ${floating:.2f}")
```

**Perangkap 2: Menjangka None bukannya 0**
```python
# Mengembalikan 0.0 jika tiada dagangan, bukan None
profit = await sugar.get_profit_today()

if profit:  # 0.0 adalah falsy, tetapi sah
    print("Ada keuntungan/kerugian")
```

**Penyelesaian:** Bandingkan secara eksplisit
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Keuntungan: ${profit:.2f}")
elif profit < 0:
    print(f"Kerugian: ${abs(profit):.2f}")
else:
    print("Tiada dagangan atau breakeven")
```

**Perangkap 3: Tidak mengambil kira commission/swap**
```python
# get_profit() hanya menjumlahkan medan order.profit
# Tidak menolak commission dan swap secara berasingan
profit = await sugar.get_profit_today()
# Ini keuntungan kasar, bukan bersih
```

**Penyelesaian:** Guna get_daily_stats untuk pecahan
```python
stats = await sugar.get_daily_stats()
print(f"Keuntungan kasar: ${stats.total_profit:.2f}")
print(f"Komisen: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Keuntungan bersih: ${stats.net_profit:.2f}")
```

---

## Petua Pro

**Petua 1: Sasaran keuntungan harian**
```python
# Tetapkan sasaran keuntungan harian
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Sasaran dicapai: ${profit:.2f}")

    # Berhenti berdagang untuk hari itu
    await sugar.close_all_positions()
```

**Petua 2: Bandingkan hari ini vs semalam**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Hari ini: ${today:.2f}")
print(f"Semalam: ${yesterday:.2f}")
print(f"Perubahan: ${change:+.2f}")
```

**Petua 3: Keuntungan setiap hari dalam minggu**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Kira purata keuntungan mengikut hari dalam minggu."""
    from collections import defaultdict

    # Dapatkan data bulan lepas
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=Isn, 6=Ahd
        by_weekday[weekday].append(deal.profit)

    days = ['Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} purata")
```

---

## 📚 Lihat Juga

- [get_deals](get_deals.md) - Dapatkan dagangan sejarah (posisi)
- [get_daily_stats](get_daily_stats.md) - Statistik harian menyeluruh dengan commission/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Keuntungan terapung (posisi terbuka)
