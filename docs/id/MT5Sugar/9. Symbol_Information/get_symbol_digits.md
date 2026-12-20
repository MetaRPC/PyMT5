# Ambil Digits Simbol (`get_symbol_digits`)

> **Method Sugar:** Mengembalikan jumlah tempat desimal dalam harga simbol.

**Informasi API:**

* **Method:** `sugar.get_symbol_digits(symbol)`
* **Mengembalikan:** Jumlah digit setelah titik desimal (integer)
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ya | - | Simbol trading (mis. "EURUSD") |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `int` | Jumlah tempat desimal (mis. 5 untuk EURUSD, 3 untuk USDJPY, 2 untuk XAUUSD) |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Mengambil presisi desimal untuk harga simbol
- Esensial untuk pemformatan harga
- Digunakan dalam penghitungan harga
- Nilai spesifik per broker

**Perilaku utama:**

- Forex major biasanya 5 digit (EURUSD: 1.08432)
- Pasangan JPY biasanya 3 digit (USDJPY: 149.385)
- Logam biasanya 2 digit (XAUUSD: 2043.50)
- Diperlukan untuk tampilan harga yang tepat
- Digunakan dalam penghitungan pembulatan

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_symbol_digits()
    ↓ memanggil
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ memanggil
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ Terminal MT5
    ↓ mengembalikan nilai digits
```

**Rantai pemanggilan:**

1. Sugar memanggil Service.get_symbol_integer() dengan properti SYMBOL_DIGITS
2. Service meneruskan ke Account.symbol_info_integer()
3. Account mengirim request gRPC dengan enum properti
4. Terminal mengambil nilai digits untuk simbol
5. Mengembalikan integer (jumlah tempat desimal)

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Kapan Digunakan

**Gunakan `get_symbol_digits()` ketika:**

- Memformat harga untuk tampilan
- Membulatkan harga ke presisi yang valid
- Menghitung selisih harga
- Mencatat nilai harga di log
- Membangun validasi input harga

**Jangan gunakan ketika:**

- Sudah memiliki SymbolInfo (gunakan info.digits)
- Simbol hardcode dengan digits yang diketahui
- Tidak memerlukan pemformatan presisi
- Bekerja dengan volume (bukan harga)

---

## 🔗 Contoh

### Contoh 1: Format Harga dengan Benar

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # Ambil digits
        digits = await sugar.get_symbol_digits(symbol)

        # Ambil harga saat ini
        bid = await sugar.get_bid(symbol)

        # Format dengan presisi yang benar
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} digit)")

# Output:
# EURUSD: 1.08432 (5 digit)
# USDJPY: 149.385 (3 digit)
# XAUUSD: 2043.50 (2 digit)
```

### Contoh 2: Bulatkan Harga ke Presisi yang Valid

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Pengguna menghitung harga kustom
    calculated_price = 1.084567890123  # Terlalu banyak desimal

    # Ambil presisi yang valid
    digits = await sugar.get_symbol_digits(symbol)

    # Bulatkan ke presisi yang valid
    valid_price = round(calculated_price, digits)

    print(f"Dihitung: {calculated_price}")
    print(f"Dibulatkan ({digits} digit): {valid_price:.{digits}f}")

    # Sekarang aman digunakan dalam order
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Output:
# Dihitung: 1.084567890123
# Dibulatkan (5 digit): 1.08457
```

### Contoh 3: Hitung Nilai Pip

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Ambil dua harga
    price1 = 1.08432
    price2 = 1.08567

    # Ambil digits untuk menentukan ukuran pip
    digits = await sugar.get_symbol_digits(symbol)

    # Hitung selisih
    diff = abs(price2 - price1)

    # Konversi ke pips berdasarkan digits
    if digits == 5 or digits == 3:
        # Penetapan harga 5-digit: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # Penetapan harga 4-digit: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} digit):")
    print(f"Harga 1: {price1:.{digits}f}")
    print(f"Harga 2: {price2:.{digits}f}")
    print(f"Selisih: {pips:.1f} pips")

# Output:
# EURUSD (5 digit):
# Harga 1: 1.08432
# Harga 2: 1.08567
# Selisih: 13.5 pips
```

---

## Kesalahan Umum

**Kesalahan 1: Menetapkan digits secara hardcode**
```python
# ERROR: Digits dapat bervariasi berdasarkan broker
price = 1.08432
formatted = f"{price:.5f}"  # Mengasumsikan 5 digit

# Berfungsi untuk sebagian broker, gagal untuk yang lain
```

**Solusi:** Selalu ambil secara dinamis
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Kesalahan 2: Keliru antara digits dan point**
```python
# ERROR: digits != nilai point
digits = await sugar.get_symbol_digits("EURUSD")  # Mengembalikan 5

# Ini TIDAK sama dengan point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Solusi:** Gunakan SymbolInfo untuk point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Kesalahan 3: Menggunakan pemisah desimal yang salah**
```python
# Locale sistem mungkin menggunakan koma
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Mungkin mencetak "1,08432" di beberapa locale

# MT5 mengharapkan titik, bukan koma
```

**Solusi:** Paksa pemisah titik
```python
# Selalu gunakan titik untuk MT5
formatted = f"{price:.{digits}f}".replace(',', '.')

# Atau gunakan pemformatan eksplisit
formatted = "{:.{}f}".format(price, digits)
```

---

## Tips Pro

**Tip 1: Helper pemformat harga**
```python
async def format_price(sugar, symbol, price):
    """Format harga dengan presisi yang benar untuk simbol."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Penggunaan
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**Tip 2: Validator harga**
```python
async def validate_price_precision(sugar, symbol, price):
    """Periksa apakah harga memiliki presisi yang valid."""
    digits = await sugar.get_symbol_digits(symbol)

    # Bulatkan ke presisi yang valid
    rounded = round(price, digits)

    # Periksa apakah berubah
    if rounded != price:
        print(f"Peringatan: Harga {price} dibulatkan ke {rounded:.{digits}f}")
        return rounded

    return price

# Penggunaan
price = 1.084567890  # Terlalu banyak desimal
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**Tip 3: Tabel harga multi-simbol**
```python
async def price_table(sugar, symbols):
    """Tampilkan harga terformat untuk beberapa simbol."""
    print(f"{'Simbol':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# Penggunaan
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Output:
# Simbol     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 Lihat Juga

- [get_symbol_info](get_symbol_info.md) - Ambil info simbol lengkap (termasuk digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - Ambil harga BID saat ini
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - Ambil harga ASK saat ini
