# Adakah Simbol Tersedia (`is_symbol_available`)

> **Kaedah Sugar:** Menyemak sama ada simbol dagangan wujud dan tersedia.

**Maklumat API:**

* **Kaedah:** `sugar.is_symbol_available(symbol)`
* **Pulangan:** Boolean menunjukkan sama ada simbol wujud
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ya | - | Simbol dagangan untuk disemak (cth., "EURUSD") |

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `bool` | `True` jika simbol wujud dan tersedia, `False` jika sebaliknya |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Menyemak sama ada simbol wujud pada broker
- Mengesahkan simbol tersedia sekarang
- Pengesahan pantas sebelum berdagang
- Mengembalikan boolean (True/False)

**Tingkah laku utama:**

- Mengembalikan False jika simbol tidak wujud
- Mengembalikan False jika simbol dilumpuhkan
- Nama simbol sensitif huruf besar/kecil
- Pertanyaan tunggal pantas (bukan berkelompok)
- TIDAK menyemak sama ada simbol boleh didagangkan (hanya sama ada ia wujud)

---

## ⚡ Di Sebalik Tabir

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

**Rantaian panggilan:**

1. Sugar memanggil Service.symbol_exist() dengan nama simbol
2. Service menghantar ke Account.symbol_exist()
3. Account menghantar permintaan gRPC ke terminal
4. Terminal menyemak sama ada simbol wujud
5. Mengembalikan tuple (exists: bool, unknown)
6. Sugar mengekstrak dan mengembalikan boolean exists

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Bila Hendak Guna

**Guna `is_symbol_available()` apabila:**

- Mengesahkan input pengguna sebelum berdagang
- Menyemak kewujudan simbol sebelum mengambil maklumat
- Pencegahan error dalam gelung dagangan
- Pengesahan simbol dalam konfigurasi
- Membina aplikasi dagangan yang selamat

**Jangan guna apabila:**

- Sudah tahu simbol wujud (langkau semakan)
- Perlu maklumat simbol penuh (guna `get_symbol_info()`)
- Menyenaraikan semua simbol (guna `get_all_symbols()`)
- Simbol dikodkan tetap dan diketahui sah

---

## 🔗 Contoh

### Contoh 1: Sahkan Simbol Sebelum Berdagang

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

    # Semak sama ada simbol wujud
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} tersedia")

        # Selamat untuk berdagang
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Order ditempatkan: {ticket}")
    else:
        print(f"{symbol} tidak tersedia pada broker ini")

# Output:
# EURUSD tersedia
# Order ditempatkan: 123456789
```

### Contoh 2: Sahkan Input Pengguna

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

    # Pengguna memberikan simbol
    user_symbol = input("Masukkan simbol: ").upper()

    # Sahkan
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Ralat: '{user_symbol}' tidak tersedia")
        print("Sila semak nama simbol dan cuba lagi")
        return

    # Teruskan dengan simbol yang sah
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Contoh interaksi:
# Masukkan simbol: FAKEUSD
# Ralat: 'FAKEUSD' tidak tersedia
# Sila semak nama simbol dan cuba lagi
```

### Contoh 3: Sahkan Senarai Simbol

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

    # Senarai pantau pengguna
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Sahkan semua simbol
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Simbol sah ({len(valid_symbols)}): {valid_symbols}")
    print(f"Simbol tidak sah ({len(invalid_symbols)}): {invalid_symbols}")

# Output:
# Simbol sah (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Simbol tidak sah (1): ['FAKEUSD']
```

---

## Perangkap Biasa

**Perangkap 1: Sensitiviti huruf besar/kecil**
```python
# ERROR: Huruf besar/kecil simbol penting
exists = await sugar.is_symbol_available("eurusd")
# Mengembalikan False jika broker guna "EURUSD"
```

**Penyelesaian:** Sentiasa guna huruf besar
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Perangkap 2: Menganggap tersedia bermaksud boleh didagangkan**
```python
# Simbol wujud tetapi mungkin tidak boleh didagangkan sekarang
if await sugar.is_symbol_available("EURUSD"):
    # Simbol wujud, tetapi mungkin:
    # - Pasaran tutup
    # - Dagangan dilumpuhkan
    # - Margin tidak mencukupi
    await sugar.buy_market("EURUSD", volume=0.1)  # Mungkin masih gagal
```

**Penyelesaian:** Kendalikan error dagangan secara berasingan
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Dagangan gagal: {e}")
```

**Perangkap 3: Menyemak sebelum setiap operasi**
```python
# Semakan berlebihan
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Sudah mengesahkan

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Juga mengesahkan
```

**Penyelesaian:** Semak sekali, kemudian teruskan
```python
# Pengesahan tunggal
if await sugar.is_symbol_available("EURUSD"):
    # Semua panggilan seterusnya akan berfungsi
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Petua Pro

**Petua 1: Sahkan dengan sandaran**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Cuba simbol utama, berundur jika tidak tersedia."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} tidak tersedia, menggunakan {fallback}")
        return fallback
    else:
        raise ValueError(f"Neither {primary} nor {fallback} available")

# Penggunaan
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**Petua 2: Pembantu pengesahan berkelompok**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Sahkan berbilang simbol dengan cekap."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Penggunaan
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Sah: {valid}")
print(f"Tidak sah: {invalid}")
```

**Petua 3: Pengambil simbol selamat**
```python
async def get_symbol_info_safe(symbol: str):
    """Dapatkan maklumat simbol dengan semakan kewujudan."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' not available")

    return await sugar.get_symbol_info(symbol)

# Penggunaan
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Dapat maklumat: {info.name}")
except ValueError as e:
    print(f"Ralat: {e}")
```

---

## 📚 Lihat Juga

- [get_symbol_info](get_symbol_info.md) - Dapatkan maklumat simbol lengkap
- [get_all_symbols](get_all_symbols.md) - Senaraikan semua simbol tersedia
- [get_symbol_digits](get_symbol_digits.md) - Dapatkan tempat perpuluhan
