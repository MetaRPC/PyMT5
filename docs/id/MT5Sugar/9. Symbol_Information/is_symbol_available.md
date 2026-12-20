# Apakah Simbol Tersedia (`is_symbol_available`)

> **Method Sugar:** Memeriksa apakah simbol trading ada dan tersedia.

**Informasi API:**

* **Method:** `sugar.is_symbol_available(symbol)`
* **Mengembalikan:** Boolean yang menunjukkan apakah simbol ada
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ya | - | Simbol trading yang akan diperiksa (mis. "EURUSD") |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `bool` | `True` jika simbol ada dan tersedia, `False` jika tidak |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Memeriksa apakah simbol ada di broker
- Memverifikasi simbol saat ini tersedia
- Validasi cepat sebelum trading
- Mengembalikan boolean (True/False)

**Perilaku utama:**

- Mengembalikan False jika simbol tidak ada
- Mengembalikan False jika simbol dinonaktifkan
- Nama simbol peka huruf besar/kecil
- Kueri tunggal yang cepat (bukan batch)
- TIDAK memeriksa apakah simbol dapat diperdagangkan (hanya apakah ada)

---

## ⚡ Di Balik Layar

```
MT5Sugar.is_symbol_available()
    ↓ memanggil
MT5Service.symbol_exist(symbol)
    ↓ memanggil
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ Terminal MT5
    ↓ mengembalikan (exists: bool, _)
```

**Rantai pemanggilan:**

1. Sugar memanggil Service.symbol_exist() dengan nama simbol
2. Service meneruskan ke Account.symbol_exist()
3. Account mengirim request gRPC ke terminal
4. Terminal memeriksa apakah simbol ada
5. Mengembalikan tuple (exists: bool, unknown)
6. Sugar mengekstrak dan mengembalikan boolean exists

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Kapan Digunakan

**Gunakan `is_symbol_available()` ketika:**

- Memvalidasi input pengguna sebelum trading
- Memeriksa keberadaan simbol sebelum mengambil info
- Pencegahan error dalam loop trading
- Validasi simbol dalam konfigurasi
- Membangun aplikasi trading yang aman

**Jangan gunakan ketika:**

- Sudah mengetahui simbol ada (lewati pemeriksaan)
- Perlu info simbol lengkap (gunakan `get_symbol_info()`)
- Mendaftar semua simbol (gunakan `get_all_symbols()`)
- Simbol di-hardcode dan diketahui valid

---

## 🔗 Contoh

### Contoh 1: Validasi Simbol Sebelum Trading

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Periksa apakah simbol ada
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} tersedia")

        # Aman untuk trading
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Order ditempatkan: {ticket}")
    else:
        print(f"{symbol} tidak tersedia di broker ini")

# Output:
# EURUSD tersedia
# Order ditempatkan: 123456789
```

### Contoh 2: Validasi Input Pengguna

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pengguna menyediakan simbol
    user_symbol = input("Masukkan simbol: ").upper()

    # Validasi
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Error: '{user_symbol}' tidak tersedia")
        print("Silakan periksa nama simbol dan coba lagi")
        return

    # Lanjutkan dengan simbol yang valid
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Contoh interaksi:
# Masukkan simbol: FAKEUSD
# Error: 'FAKEUSD' tidak tersedia
# Silakan periksa nama simbol dan coba lagi
```

### Contoh 3: Validasi Daftar Simbol

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Watchlist pengguna
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Validasi semua simbol
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Simbol valid ({len(valid_symbols)}): {valid_symbols}")
    print(f"Simbol tidak valid ({len(invalid_symbols)}): {invalid_symbols}")

# Output:
# Simbol valid (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Simbol tidak valid (1): ['FAKEUSD']
```

---

## Kesalahan Umum

**Kesalahan 1: Peka huruf besar/kecil**
```python
# ERROR: Huruf besar/kecil simbol penting
exists = await sugar.is_symbol_available("eurusd")
# Mengembalikan False jika broker menggunakan "EURUSD"
```

**Solusi:** Selalu gunakan huruf besar
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Kesalahan 2: Mengasumsikan tersedia berarti dapat diperdagangkan**
```python
# Simbol ada tetapi mungkin tidak dapat diperdagangkan saat ini
if await sugar.is_symbol_available("EURUSD"):
    # Simbol ada, tetapi mungkin:
    # - Pasar tutup
    # - Trading dinonaktifkan
    # - Margin tidak cukup
    await sugar.buy_market("EURUSD", volume=0.1)  # Mungkin tetap gagal
```

**Solusi:** Tangani error trade secara terpisah
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Trade gagal: {e}")
```

**Kesalahan 3: Memeriksa sebelum setiap operasi**
```python
# Pemeriksaan berlebihan
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Sudah memvalidasi

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Juga memvalidasi
```

**Solusi:** Periksa sekali, lalu lanjutkan
```python
# Validasi tunggal
if await sugar.is_symbol_available("EURUSD"):
    # Semua panggilan berikutnya akan berfungsi
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Tips Pro

**Tip 1: Validasi dengan fallback**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Coba simbol utama, gunakan fallback jika tidak tersedia."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} tidak tersedia, menggunakan {fallback}")
        return fallback
    else:
        raise ValueError(f"Baik {primary} maupun {fallback} tidak tersedia")

# Penggunaan
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**Tip 2: Helper validasi batch**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Validasi beberapa simbol secara efisien."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Penggunaan
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Valid: {valid}")
print(f"Tidak valid: {invalid}")
```

**Tip 3: Pengambil simbol yang aman**
```python
async def get_symbol_info_safe(symbol: str):
    """Ambil info simbol dengan pemeriksaan keberadaan."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Simbol '{symbol}' tidak tersedia")

    return await sugar.get_symbol_info(symbol)

# Penggunaan
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Mendapat info: {info.name}")
except ValueError as e:
    print(f"Error: {e}")
```

---

## 📚 Lihat Juga

- [get_symbol_info](get_symbol_info.md) - Ambil informasi simbol lengkap
- [get_all_symbols](get_all_symbols.md) - Daftar semua simbol yang tersedia
- [get_symbol_digits](get_symbol_digits.md) - Ambil tempat desimal
