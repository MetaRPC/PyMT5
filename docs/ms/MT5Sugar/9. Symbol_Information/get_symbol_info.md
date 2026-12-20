# Dapatkan Maklumat Simbol (`get_symbol_info`)

> **Kaedah Sugar:** Mengembalikan parameter dagangan lengkap untuk simbol.

**Maklumat API:**

* **Kaedah:** `sugar.get_symbol_info(symbol)`
* **Pulangan:** Dataclass `SymbolInfo` dengan parameter dagangan
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ya | - | Simbol dagangan (cth., "EURUSD") |

---

## Nilai Pulangan

Dataclass `SymbolInfo` dengan medan berikut:

| Medan | Jenis | Keterangan |
|-------|------|-------------|
| `name` | `str` | Nama simbol |
| `bid` | `float` | Harga BID semasa |
| `ask` | `float` | Harga ASK semasa |
| `spread` | `int` | Spread semasa dalam points |
| `digits` | `int` | Tempat perpuluhan dalam harga |
| `point` | `float` | Perubahan harga minimum (0.00001 untuk EURUSD) |
| `volume_min` | `float` | Volume minimum dalam lots |
| `volume_max` | `float` | Volume maksimum dalam lots |
| `volume_step` | `float` | Langkah volume (cth., 0.01) |
| `contract_size` | `float` | Saiz kontrak (100,000 untuk forex standard) |

**Membangkitkan:**

- `ValueError` jika simbol tidak dijumpai

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Mengambil parameter simbol lengkap dalam satu panggilan
- Mengembalikan objek SymbolInfo yang berstruktur
- Lebih cekap daripada berbilang panggilan berasingan
- Termasuk harga semasa dan kekangan dagangan

**Tingkah laku utama:**

- Membangkitkan ValueError jika simbol tidak wujud
- Mengembalikan harga semasa (bid/ask)
- Termasuk kekangan volume untuk pengesahan
- Saiz kontrak untuk pengiraan margin/pip

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_symbol_info()
    ↓ memanggil
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ memanggil
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ Terminal MT5
    ↓ mengekstrak 10 medan utama ke dalam SymbolInfo
```

**Rantaian panggilan:**

1. Sugar memanggil Service.get_symbol_params_many() dengan penapis simbol
2. Service menghantar ke Account.symbol_params_many()
3. Account menghantar permintaan gRPC ke terminal
4. Sugar mengekstrak 10 medan utama daripada SymbolParams
5. Mengembalikan dataclass SymbolInfo

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- Dataclass SymbolInfo: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Bila Hendak Guna

**Guna `get_symbol_info()` apabila:**

- Perlu berbilang parameter simbol
- Mengesahkan volume sebelum berdagang
- Mengira nilai pip
- Pemformatan harga dengan digit yang betul
- Menyemak kekangan dagangan

**Jangan guna apabila:**

- Hanya perlu harga semasa (guna `get_bid()`/`get_ask()`)
- Hanya perlu satu parameter (guna kaedah tertentu)
- Perlu semua simbol (guna `get_all_symbols()`)

---

## 🔗 Contoh

### Contoh 1: Maklumat Simbol Asas

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Dapatkan maklumat EURUSD
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Simbol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Digit: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Had volume: {info.volume_min} - {info.volume_max}")
    print(f"Langkah volume: {info.volume_step}")
    print(f"Saiz kontrak: {info.contract_size}")

# Output:
# Simbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digit: 5
# Point: 0.00001
# Had volume: 0.01 - 100.0
# Langkah volume: 0.01
# Saiz kontrak: 100000.0
```

### Contoh 2: Pengesahan Volume

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # Dapatkan maklumat simbol
    info = await sugar.get_symbol_info(symbol)

    # Sahkan volume
    if desired_volume < info.volume_min:
        print(f"Volume terlalu kecil (min: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Volume terlalu besar (max: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Bundarkan kepada langkah terdekat
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volume dilaraskan: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Kini selamat untuk berdagang
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Contoh 3: Kira Nilai Pip

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # Kira nilai pip untuk 1 lot
    # Untuk forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} Nilai Pip (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Saiz kontrak: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # Untuk 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} setiap pip")

# Output:
# EURUSD Nilai Pip (1 lot):
#   Point: 1e-05
#   Saiz kontrak: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 setiap pip
```

---

## Perangkap Biasa

**Perangkap 1: Tidak mengendalikan ValueError**
```python
# ERROR: Simbol tidak wujud
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Penyelesaian:** Balut dalam try-except atau semak dahulu
```python
# Semak sama ada wujud dahulu
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Perangkap 2: Menggunakan harga lapuk**
```python
# Harga dalam SymbolInfo adalah petikan (snapshot)
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid dan info.ask kini 60 saat lama!
```

**Penyelesaian:** Segarkan semula info atau guna get_bid()/get_ask()
```python
# Untuk harga semasa, guna kaedah khusus
current_bid = await sugar.get_bid("EURUSD")

# Atau segarkan semula maklumat simbol
info = await sugar.get_symbol_info("EURUSD")
```

**Perangkap 3: Mengelirukan point dan pip**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = perubahan harga minimum (0.00001)
# Pip = 10 points (0.0001)

# Kira pips daripada points
spread_pips = info.spread / 10  # Tukar points kepada pips
```

---

## Petua Pro

**Petua 1: Format harga dengan betul**
```python
info = await sugar.get_symbol_info("EURUSD")

# Guna digit untuk pemformatan
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Harga: {formatted}")  # 1.08432 (5 perpuluhan)
```

**Petua 2: Sahkan dan laras volume**
```python
def adjust_volume(desired, info):
    """Laraskan volume kepada kekangan simbol."""
    # Hadkan kepada min/max
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Bundarkan kepada langkah
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**Petua 3: Simpan cache maklumat simbol**
```python
# Simpan cache simbol yang kerap digunakan
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Dapatkan maklumat simbol dengan cache."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Guna maklumat cache
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Lihat Juga

- [get_all_symbols](get_all_symbols.md) - Senaraikan semua simbol tersedia
- [is_symbol_available](is_symbol_available.md) - Semak sama ada simbol wujud
- [get_symbol_digits](get_symbol_digits.md) - Dapatkan tempat perpuluhan sahaja
- [get_min_stop_level](get_min_stop_level.md) - Dapatkan jarak SL/TP minimum
