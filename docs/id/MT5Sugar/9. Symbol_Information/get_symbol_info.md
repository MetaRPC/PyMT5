# Ambil Informasi Simbol (`get_symbol_info`)

> **Method Sugar:** Mengembalikan parameter trading lengkap untuk simbol.

**Informasi API:**

* **Method:** `sugar.get_symbol_info(symbol)`
* **Mengembalikan:** Dataclass `SymbolInfo` dengan parameter trading
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ya | - | Simbol trading (mis. "EURUSD") |

---

## Nilai yang Dikembalikan

Dataclass `SymbolInfo` dengan field berikut:

| Field | Tipe | Deskripsi |
|-------|------|-------------|
| `name` | `str` | Nama simbol |
| `bid` | `float` | Harga BID saat ini |
| `ask` | `float` | Harga ASK saat ini |
| `spread` | `int` | Spread saat ini dalam points |
| `digits` | `int` | Tempat desimal dalam harga |
| `point` | `float` | Perubahan harga minimum (0.00001 untuk EURUSD) |
| `volume_min` | `float` | Volume minimum dalam lots |
| `volume_max` | `float` | Volume maksimum dalam lots |
| `volume_step` | `float` | Langkah volume (mis. 0.01) |
| `contract_size` | `float` | Ukuran kontrak (100.000 untuk forex standar) |

**Memunculkan:**

- `ValueError` jika simbol tidak ditemukan

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Mengambil parameter simbol lengkap dalam satu panggilan
- Mengembalikan objek SymbolInfo terstruktur
- Lebih efisien daripada beberapa panggilan terpisah
- Mencakup harga saat ini dan batasan trading

**Perilaku utama:**

- Memunculkan ValueError jika simbol tidak ada
- Mengembalikan harga saat ini (bid/ask)
- Mencakup batasan volume untuk validasi
- Ukuran kontrak untuk penghitungan margin/pip

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_symbol_info()
    ↓ memanggil
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ memanggil
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ Terminal MT5
    ↓ mengekstrak 10 field kunci ke dalam SymbolInfo
```

**Rantai pemanggilan:**

1. Sugar memanggil Service.get_symbol_params_many() dengan filter simbol
2. Service meneruskan ke Account.symbol_params_many()
3. Account mengirim request gRPC ke terminal
4. Sugar mengekstrak 10 field kunci dari SymbolParams
5. Mengembalikan dataclass SymbolInfo

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- Dataclass SymbolInfo: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Kapan Digunakan

**Gunakan `get_symbol_info()` ketika:**

- Perlu beberapa parameter simbol
- Memvalidasi volume sebelum trading
- Menghitung nilai pip
- Pemformatan harga dengan digits yang benar
- Memeriksa batasan trading

**Jangan gunakan ketika:**

- Hanya perlu harga saat ini (gunakan `get_bid()`/`get_ask()`)
- Hanya perlu satu parameter (gunakan method spesifik)
- Perlu semua simbol (gunakan `get_all_symbols()`)

---

## 🔗 Contoh

### Contoh 1: Informasi Simbol Dasar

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

    # Ambil informasi EURUSD
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Simbol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Batas volume: {info.volume_min} - {info.volume_max}")
    print(f"Langkah volume: {info.volume_step}")
    print(f"Ukuran kontrak: {info.contract_size}")

# Output:
# Simbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Batas volume: 0.01 - 100.0
# Langkah volume: 0.01
# Ukuran kontrak: 100000.0
```

### Contoh 2: Validasi Volume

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

    # Ambil info simbol
    info = await sugar.get_symbol_info(symbol)

    # Validasi volume
    if desired_volume < info.volume_min:
        print(f"Volume terlalu kecil (min: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Volume terlalu besar (max: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Bulatkan ke langkah terdekat
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volume disesuaikan: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Sekarang aman untuk trading
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Contoh 3: Hitung Nilai Pip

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

    # Hitung nilai pip untuk 1 lot
    # Untuk forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"Nilai Pip {symbol} (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Ukuran kontrak: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # Untuk 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} per pip")

# Output:
# Nilai Pip EURUSD (1 lot):
#   Point: 1e-05
#   Ukuran kontrak: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 per pip
```

---

## Kesalahan Umum

**Kesalahan 1: Tidak menangani ValueError**
```python
# ERROR: Simbol tidak ada
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Solusi:** Bungkus dalam try-except atau periksa terlebih dahulu
```python
# Periksa apakah ada terlebih dahulu
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Kesalahan 2: Menggunakan harga usang**
```python
# Harga dalam SymbolInfo adalah snapshot
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid dan info.ask sekarang berusia 60 detik!
```

**Solusi:** Segarkan info atau gunakan get_bid()/get_ask()
```python
# Untuk harga saat ini, gunakan method khusus
current_bid = await sugar.get_bid("EURUSD")

# Atau segarkan info simbol
info = await sugar.get_symbol_info("EURUSD")
```

**Kesalahan 3: Keliru antara point dan pip**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = perubahan harga minimum (0.00001)
# Pip = 10 points (0.0001)

# Hitung pips dari points
spread_pips = info.spread / 10  # Konversi points ke pips
```

---

## Tips Pro

**Tip 1: Format harga dengan benar**
```python
info = await sugar.get_symbol_info("EURUSD")

# Gunakan digits untuk pemformatan
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Harga: {formatted}")  # 1.08432 (5 desimal)
```

**Tip 2: Validasi dan sesuaikan volume**
```python
def adjust_volume(desired, info):
    """Sesuaikan volume ke batasan simbol."""
    # Batasi ke min/max
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Bulatkan ke langkah
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**Tip 3: Simpan info simbol di cache**
```python
# Simpan simbol yang sering digunakan di cache
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Ambil info simbol dengan caching."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Gunakan info dari cache
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Lihat Juga

- [get_all_symbols](get_all_symbols.md) - Daftar semua simbol yang tersedia
- [is_symbol_available](is_symbol_available.md) - Periksa apakah simbol ada
- [get_symbol_digits](get_symbol_digits.md) - Ambil tempat desimal saja
- [get_min_stop_level](get_min_stop_level.md) - Ambil jarak SL/TP minimum
