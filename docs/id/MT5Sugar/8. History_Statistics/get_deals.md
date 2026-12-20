# Ambil Deal Historis (`get_deals`)

> **Method Sugar:** Mengambil posisi yang ditutup (Deal) untuk periode waktu tertentu.

**Informasi API:**

* **Method:** `sugar.get_deals(period, from_date, to_date)`
* **Mengembalikan:** Daftar objek posisi yang ditutup
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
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
| `List` | Daftar objek posisi yang ditutup (daftar kosong jika tidak ada Deal) |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Mengambil posisi yang ditutup dari history
- Mendukung periode yang telah ditentukan melalui enum Period
- Mengembalikan detail posisi lengkap (ticket, simbol, profit, commission, swap, dll.)
- Mengambil hingga 10.000 posisi per request

**Perilaku utama:**

- Menggunakan positions_history (mencakup profit/commission/swap)
- Diurutkan berdasarkan open time menaik
- Mengembalikan daftar kosong jika tidak ada Deal
- Periode CUSTOM memerlukan from_date dan to_date

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_deals()
    ↓ mengonversi period menjadi rentang datetime
MT5Sugar._get_period_range()
    ↓ memanggil
MT5Service.get_positions_history()
    ↓ memanggil
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ Terminal MT5
```

**Rantai pemanggilan:**

1. Sugar mengonversi enum Period menjadi rentang datetime
2. Sugar memanggil Service.get_positions_history() dengan rentang tanggal
3. Service meneruskan ke Account.positions_history()
4. Account mengirim request gRPC ke terminal
5. Mengembalikan daftar history_positions (hingga 10.000)

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Method Praktis

Semua method ini secara internal memanggil `get_deals()` dengan periode yang berbeda:

```python
# Deal hari ini
deals = await sugar.get_deals_today()
# Sama dengan: await sugar.get_deals(Period.TODAY)

# Deal kemarin
deals = await sugar.get_deals_yesterday()
# Sama dengan: await sugar.get_deals(Period.YESTERDAY)

# Deal minggu ini (Senin hingga hari ini)
deals = await sugar.get_deals_this_week()
# Sama dengan: await sugar.get_deals(Period.THIS_WEEK)

# Deal bulan ini
deals = await sugar.get_deals_this_month()
# Sama dengan: await sugar.get_deals(Period.THIS_MONTH)

# Rentang tanggal kustom
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Sama dengan: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Kapan Digunakan

**Gunakan `get_deals()` ketika:**

- Menganalisis history trading
- Menghitung statistik (Win rate, keuntungan rata-rata, dll.)
- Meninjau trade masa lalu
- Membangun jurnal trading

**Jangan gunakan ketika:**

- Hanya perlu total keuntungan (gunakan `get_profit()`)
- Perlu posisi terbuka saat ini (gunakan `get_open_positions()`)
- Perlu data real-time (ini adalah data historis)

---

## 🔗 Contoh

### Contoh 1: Deal Hari Ini

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ambil Deal hari ini
    deals = await sugar.get_deals(Period.TODAY)
    # Atau: deals = await sugar.get_deals_today()

    print(f"Deal hari ini: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"Keuntungan: ${deal.profit:.2f}")

# Output:
# Deal hari ini: 5
# #123456: EURUSD 0.1 lots, Keuntungan: $12.50
# #123457: GBPUSD 0.05 lots, Keuntungan: -$3.20
```

### Contoh 2: Performa Minggu Ini

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ambil Deal minggu ini
    deals = await sugar.get_deals_this_week()

    if deals:
        # Hitung statistik
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"Performa Minggu Ini:")
        print(f"  Total trade: {total_trades}")
        print(f"  Win rate: {win_rate:.1f}%")
        print(f"  Total P&L: ${total_profit:.2f}")
```

### Contoh 3: Analisis Rentang Tanggal Kustom

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ambil Deal Januari 2024
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Atau: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Analisis berdasarkan simbol
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Januari 2024 berdasarkan Simbol:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} trade, ${profit:.2f}")
```

---

## Kesalahan Umum

**Kesalahan 1: from_date/to_date hilang untuk periode CUSTOM**
```python
# ERROR: CUSTOM memerlukan tanggal
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Solusi:** Selalu sediakan tanggal untuk CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Kesalahan 2: Mengasumsikan daftar tidak pernah kosong**
```python
# ERROR: Crash jika tidak ada Deal
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError jika kosong
```

**Solusi:** Periksa apakah daftar kosong
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("Tidak ada Deal hari ini")
```

**Kesalahan 3: Melebihi batas 10.000 posisi**
```python
# Ambil Deal untuk setahun penuh
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Mengembalikan maksimum 10.000 posisi
```

**Solusi:** Bagi rentang tanggal yang besar
```python
# Ambil Deal bulan demi bulan untuk rentang besar
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## Tips Pro

**Tip 1: Hitung Win rate**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Win rate: {win_rate:.1f}%")
```

**Tip 2: Temukan trade terbaik/terburuk**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Trade terbaik: #{best.ticket} ${best.profit:.2f}")
    print(f"Trade terburuk: #{worst.ticket} ${worst.profit:.2f}")
```

**Tip 3: Keuntungan rata-rata per trade**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Rata-rata per trade: ${avg_profit:.2f}")
```

---

## 📚 Lihat Juga

- [get_profit](get_profit.md) - Ambil total keuntungan untuk periode
- [get_daily_stats](get_daily_stats.md) - Statistik harian komprehensif
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - Posisi saat ini
