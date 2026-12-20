# Dapatkan Dagangan Sejarah (`get_deals`)

> **Kaedah Sugar:** Mendapatkan posisi yang ditutup (dagangan) untuk tempoh masa yang dinyatakan.

**Maklumat API:**

* **Kaedah:** `sugar.get_deals(period, from_date, to_date)`
* **Pulangan:** Senarai objek posisi yang ditutup
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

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

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Tidak | `Period.TODAY` | Enum tempoh masa (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Tidak | `None` | Tarikh mula (diperlukan jika period=CUSTOM) |
| `to_date` | `Optional[date]` | Tidak | `None` | Tarikh tamat (diperlukan jika period=CUSTOM) |

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `List` | Senarai objek posisi yang ditutup (senarai kosong jika tiada dagangan) |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Mengambil posisi yang ditutup daripada sejarah
- Menyokong tempoh pratakrif melalui enum Period
- Mengembalikan butiran posisi penuh (ticket, symbol, profit, commission, swap, dll.)
- Mengambil sehingga 10,000 posisi setiap permintaan

**Tingkah laku utama:**

- Menggunakan positions_history (termasuk profit/commission/swap)
- Diisih mengikut masa buka menaik
- Mengembalikan senarai kosong jika tiada dagangan
- Tempoh CUSTOM memerlukan from_date dan to_date

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_deals()
    ↓ menukar tempoh kepada julat datetime
MT5Sugar._get_period_range()
    ↓ memanggil
MT5Service.get_positions_history()
    ↓ memanggil
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ Terminal MT5
```

**Rantaian panggilan:**

1. Sugar menukar enum Period kepada julat datetime
2. Sugar memanggil Service.get_positions_history() dengan julat tarikh
3. Service menghantar ke Account.positions_history()
4. Account menghantar permintaan gRPC ke terminal
5. Mengembalikan senarai history_positions (sehingga 10,000)

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Kaedah Mudah

Semua kaedah ini secara dalaman memanggil `get_deals()` dengan tempoh berbeza:

```python
# Dagangan hari ini
deals = await sugar.get_deals_today()
# Sama seperti: await sugar.get_deals(Period.TODAY)

# Dagangan semalam
deals = await sugar.get_deals_yesterday()
# Sama seperti: await sugar.get_deals(Period.YESTERDAY)

# Dagangan minggu ini (Isnin hingga hari ini)
deals = await sugar.get_deals_this_week()
# Sama seperti: await sugar.get_deals(Period.THIS_WEEK)

# Dagangan bulan ini
deals = await sugar.get_deals_this_month()
# Sama seperti: await sugar.get_deals(Period.THIS_MONTH)

# Julat tarikh tersuai
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Sama seperti: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Bila Hendak Guna

**Guna `get_deals()` apabila:**

- Menganalisis sejarah dagangan
- Mengira statistik (kadar menang, purata keuntungan, dll.)
- Menyemak dagangan lalu
- Membina jurnal dagangan

**Jangan guna apabila:**

- Hanya perlu jumlah keuntungan (guna `get_profit()`)
- Perlu posisi terbuka semasa (guna `get_open_positions()`)
- Perlu data masa nyata (ini adalah sejarah)

---

## 🔗 Contoh

### Contoh 1: Dagangan Hari Ini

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

    # Dapatkan dagangan hari ini
    deals = await sugar.get_deals(Period.TODAY)
    # Atau: deals = await sugar.get_deals_today()

    print(f"Dagangan hari ini: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"Keuntungan: ${deal.profit:.2f}")

# Output:
# Dagangan hari ini: 5
# #123456: EURUSD 0.1 lots, Keuntungan: $12.50
# #123457: GBPUSD 0.05 lots, Keuntungan: -$3.20
```

### Contoh 2: Prestasi Minggu Ini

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

    # Dapatkan dagangan minggu ini
    deals = await sugar.get_deals_this_week()

    if deals:
        # Kira statistik
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"Prestasi Minggu Ini:")
        print(f"  Jumlah dagangan: {total_trades}")
        print(f"  Kadar menang: {win_rate:.1f}%")
        print(f"  Jumlah P&L: ${total_profit:.2f}")
```

### Contoh 3: Analisis Julat Tarikh Tersuai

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

    # Dapatkan dagangan Januari 2024
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Atau: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Analisis mengikut simbol
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Januari 2024 mengikut Simbol:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} dagangan, ${profit:.2f}")
```

---

## Perangkap Biasa

**Perangkap 1: Hilang from_date/to_date untuk tempoh CUSTOM**
```python
# ERROR: CUSTOM memerlukan tarikh
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Penyelesaian:** Sentiasa berikan tarikh untuk CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Perangkap 2: Menganggap senarai tidak pernah kosong**
```python
# ERROR: Terhempas jika tiada dagangan
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError jika kosong
```

**Penyelesaian:** Semak sama ada senarai kosong
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("Tiada dagangan hari ini")
```

**Perangkap 3: Melebihi had 10,000 posisi**
```python
# Dapatkan dagangan untuk sepanjang tahun
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Mengembalikan maksimum 10,000 posisi
```

**Penyelesaian:** Pecahkan julat tarikh yang besar
```python
# Dapatkan dagangan bulan demi bulan untuk julat besar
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

## Petua Pro

**Petua 1: Kira kadar menang**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Kadar menang: {win_rate:.1f}%")
```

**Petua 2: Cari dagangan terbaik/terburuk**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Dagangan terbaik: #{best.ticket} ${best.profit:.2f}")
    print(f"Dagangan terburuk: #{worst.ticket} ${worst.profit:.2f}")
```

**Petua 3: Purata keuntungan setiap dagangan**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Purata setiap dagangan: ${avg_profit:.2f}")
```

---

## 📚 Lihat Juga

- [get_profit](get_profit.md) - Dapatkan jumlah keuntungan untuk tempoh
- [get_daily_stats](get_daily_stats.md) - Statistik harian menyeluruh
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - Posisi semasa
