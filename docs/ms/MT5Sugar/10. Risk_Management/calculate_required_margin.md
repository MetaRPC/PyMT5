# Kira Margin Diperlukan (`calculate_required_margin`)

> **Kaedah Sugar:** Mengira margin yang diperlukan untuk membuka posisi dengan parameter yang dinyatakan.

**Maklumat API:**

* **Kaedah:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Pulangan:** Margin diperlukan dalam mata wang akaun (float)
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ya | - | Simbol dagangan (cth., "EURUSD") |
| `volume` | `float` | Ya | - | Volume posisi dalam lots |
| `order_type` | `Optional[int]` | Tidak | `None` | Enum jenis order (lalai kepada BUY) |

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `float` | Margin diperlukan dalam mata wang akaun (cth., USD) |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Mengira margin diperlukan untuk membuka posisi
- Menggunakan pengiraan margin terbina dalam MT5
- Mengambil kira leveraj dan spesifikasi simbol
- Mengembalikan jumlah dalam mata wang akaun

**Tingkah laku utama:**

- Lalai kepada order BUY jika jenis tidak dinyatakan
- Menggunakan harga pasaran semasa (ASK untuk BUY, BID untuk SELL)
- Pengiraan: `margin = (volume × contract_size × price) / leverage`
- Memintas lapisan Service, memanggil Account secara langsung
- Mengembalikan keperluan margin sebenar daripada MT5

**Formula:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.calculate_required_margin()
    ↓ memanggil
MT5Service.get_symbol_tick(symbol)
    ↓ mencipta OrderCalcMarginRequest
    ↓ memanggil
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ Terminal MT5 mengira margin
    ↓ mengembalikan result.margin
```

**Rantaian panggilan:**

1. Sugar memanggil Service.get_symbol_tick() untuk harga semasa
2. Sugar menentukan harga berdasarkan order_type (ASK untuk BUY, BID untuk SELL)
3. Sugar mencipta OrderCalcMarginRequest dengan symbol, type, volume, price
4. Sugar mendapatkan instance Account daripada Service
5. Sugar memanggil Account.order_calc_margin() secara langsung
6. Account menghantar permintaan pengiraan margin gRPC
7. Terminal mengira keperluan margin tepat
8. Mengembalikan nilai margin sebagai float

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## Bila Hendak Guna

**Guna `calculate_required_margin()` apabila:**

- Menyemak sama ada margin mencukupi sebelum berdagang
- Mengira saiz posisi maksimum yang mampu dibeli
- Pengiraan pengurusan risiko
- Pengesahan pra-dagangan
- Pemantauan tahap margin

**Jangan guna apabila:**

- Tidak perlu margin tepat (guna anggaran)
- Sudah tahu margin anggaran
- Tidak terkekang margin
- Prestasi adalah kritikal

---

## 🔗 Contoh

### Contoh 1: Semak Margin Sebelum Berdagang

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # Kira margin diperlukan
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Dapatkan margin tersedia
    free_margin = await sugar.get_free_margin()

    print(f"Margin diperlukan: ${margin_needed:.2f}")
    print(f"Margin tersedia: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Margin mencukupi - membuka posisi")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Order dibuka: {ticket}")
    else:
        print("Margin tidak mencukupi")
        shortage = margin_needed - free_margin
        print(f"Kurang sebanyak: ${shortage:.2f}")

# Output:
# Margin diperlukan: $1084.32
# Margin tersedia: $5000.00
# Margin mencukupi - membuka posisi
# Order dibuka: 123456789
```

### Contoh 2: Kira Volume Maksimum Mampu Dibeli

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Dapatkan margin tersedia
    free_margin = await sugar.get_free_margin()

    print(f"Margin tersedia: ${free_margin:.2f}")

    # Carian binari untuk volume maksimum
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Bundarkan kepada langkah simbol
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Volume maksimum mampu dibeli: {best_volume} lots")
    print(f"Margin diperlukan: ${margin_for_best:.2f}")

# Output:
# Margin tersedia: $5000.00
# Volume maksimum mampu dibeli: 4.61 lots
# Margin diperlukan: $4998.23
```

### Contoh 3: Bandingkan Margin untuk Simbol Berbeza

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"Margin diperlukan untuk {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Dapatkan margin tersedia
    free_margin = await sugar.get_free_margin()
    print(f"\nMargin tersedia: ${free_margin:.2f}")

    # Cari simbol termurah
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nTermurah untuk didagangkan: {cheapest} (${margins[cheapest]:.2f})")

# Output:
# Margin diperlukan untuk 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Margin tersedia: $5000.00
#
# Termurah untuk didagangkan: EURUSD ($1084.32)
```

---

## Perangkap Biasa

**Perangkap 1: Tidak mengambil kira posisi sedia ada**
```python
# ERROR: Margin bebas sudah mengambil kira posisi terbuka
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# Ini betul - free_margin sudah dikurangkan oleh posisi terbuka
if margin_needed <= free_margin:
    # Selamat untuk membuka
```

**Perangkap 2: Menggunakan pengiraan margin lama**
```python
# ERROR: Harga berubah, margin berubah
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Pengiraan margin kini lapuk
if margin <= free_margin:  # Nilai margin lama
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Penyelesaian:** Kira segera sebelum berdagang
```python
# Kira margin baharu tepat sebelum dagangan
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Laksanakan segera
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Perangkap 3: Mengabaikan parameter order_type**
```python
# Untuk kebanyakan kes, margin BUY/SELL adalah sama
# Tetapi sesetengah simbol mungkin mempunyai perbezaan margin berarah

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Lalai kepada BUY
```

**Penyelesaian:** Nyatakan jenis order jika perlu
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Untuk BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# Untuk SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## Petua Pro

**Petua 1: Pembantu penyemak margin**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Semak sama ada margin mencukupi untuk posisi."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Insufficient margin: need ${margin_needed:.2f}, "
            f"have ${free_margin:.2f}, short ${shortage:.2f}"
        )

    return True

# Penggunaan
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Tidak boleh buka: {e}")
```

**Petua 2: Kira tahap margin selepas dagangan**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Tunjukkan bagaimana tahap margin akan berubah selepas dagangan."""
    # Keadaan semasa
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Kira margin tambahan diperlukan
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Keadaan simulasi selepas dagangan
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Keadaan semasa:")
    print(f"  Margin: ${margin:.2f}")
    print(f"  Margin bebas: ${free_margin:.2f}")
    print(f"  Tahap margin: {margin_level:.2f}%")

    print(f"\nSelepas membuka {volume} lots {symbol}:")
    print(f"  Margin: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Margin bebas: ${new_free_margin:.2f}")
    print(f"  Tahap margin: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nAMARAN: Tahap margin akan jatuh di bawah 100%!")

# Penggunaan
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**Petua 3: Cari volume optimum untuk tahap margin sasaran**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Kira volume yang mengekalkan tahap margin sasaran."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Kira margin tambahan maksimum dibenarkan
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Sudah di bawah tahap margin sasaran")
        return 0.0

    # Carian binari untuk volume
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Bundarkan kepada langkah simbol
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Penggunaan
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Volume selamat untuk mengekalkan tahap margin 200%: {volume} lots")
```

---

## 📚 Lihat Juga

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Dapatkan margin tersedia
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - Dapatkan peratusan tahap margin
- [can_open_position](can_open_position.md) - Sahkan sama ada posisi boleh dibuka
- [calculate_position_size](calculate_position_size.md) - Kira saiz posisi mengikut risiko
