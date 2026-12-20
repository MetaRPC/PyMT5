# Dapatkan Digit Simbol (`get_symbol_digits`)

> **Kaedah Sugar:** Mengembalikan bilangan tempat perpuluhan dalam harga simbol.

**Maklumat API:**

* **Kaedah:** `sugar.get_symbol_digits(symbol)`
* **Pulangan:** Bilangan digit selepas titik perpuluhan (integer)
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ya | - | Simbol dagangan (cth., "EURUSD") |

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `int` | Bilangan tempat perpuluhan (cth., 5 untuk EURUSD, 3 untuk USDJPY, 2 untuk XAUUSD) |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Mendapatkan ketepatan perpuluhan untuk harga simbol
- Penting untuk pemformatan harga
- Digunakan dalam pengiraan harga
- Nilai khusus broker

**Tingkah laku utama:**

- Forex major biasanya 5 digit (EURUSD: 1.08432)
- Pasangan JPY biasanya 3 digit (USDJPY: 149.385)
- Logam biasanya 2 digit (XAUUSD: 2043.50)
- Diperlukan untuk paparan harga yang betul
- Digunakan dalam pengiraan pembundaran

---

## ⚡ Di Sebalik Tabir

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

**Rantaian panggilan:**

1. Sugar memanggil Service.get_symbol_integer() dengan sifat SYMBOL_DIGITS
2. Service menghantar ke Account.symbol_info_integer()
3. Account menghantar permintaan gRPC dengan enum sifat
4. Terminal mendapatkan nilai digits untuk simbol
5. Mengembalikan integer (bilangan tempat perpuluhan)

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Bila Hendak Guna

**Guna `get_symbol_digits()` apabila:**

- Memformat harga untuk paparan
- Membundarkan harga kepada ketepatan yang sah
- Mengira perbezaan harga
- Melog nilai harga
- Membina pengesahan input harga

**Jangan guna apabila:**

- Sudah ada SymbolInfo (guna info.digits)
- Simbol dikodkan tetap dengan digit diketahui
- Tidak perlu pemformatan tepat
- Bekerja dengan volume (bukan harga)

---

## 🔗 Contoh

### Contoh 1: Format Harga dengan Betul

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
        # Dapatkan digit
        digits = await sugar.get_symbol_digits(symbol)

        # Dapatkan harga semasa
        bid = await sugar.get_bid(symbol)

        # Format dengan ketepatan yang betul
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} digit)")

# Output:
# EURUSD: 1.08432 (5 digit)
# USDJPY: 149.385 (3 digit)
# XAUUSD: 2043.50 (2 digit)
```

### Contoh 2: Bundarkan Harga kepada Ketepatan yang Sah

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

    # Pengguna mengira harga tersuai
    calculated_price = 1.084567890123  # Terlalu banyak perpuluhan

    # Dapatkan ketepatan yang sah
    digits = await sugar.get_symbol_digits(symbol)

    # Bundarkan kepada ketepatan yang sah
    valid_price = round(calculated_price, digits)

    print(f"Dikira: {calculated_price}")
    print(f"Dibundarkan ({digits} digit): {valid_price:.{digits}f}")

    # Kini selamat untuk digunakan dalam order
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Output:
# Dikira: 1.084567890123
# Dibundarkan (5 digit): 1.08457
```

### Contoh 3: Kira Nilai Pip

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

    # Dapatkan dua harga
    price1 = 1.08432
    price2 = 1.08567

    # Dapatkan digit untuk menentukan saiz pip
    digits = await sugar.get_symbol_digits(symbol)

    # Kira perbezaan
    diff = abs(price2 - price1)

    # Tukar kepada pips berdasarkan digit
    if digits == 5 or digits == 3:
        # Penetapan harga 5 digit: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # Penetapan harga 4 digit: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} digit):")
    print(f"Harga 1: {price1:.{digits}f}")
    print(f"Harga 2: {price2:.{digits}f}")
    print(f"Perbezaan: {pips:.1f} pips")

# Output:
# EURUSD (5 digit):
# Harga 1: 1.08432
# Harga 2: 1.08567
# Perbezaan: 13.5 pips
```

---

## Perangkap Biasa

**Perangkap 1: Mengekodkan digit secara tetap**
```python
# ERROR: Digit boleh berbeza mengikut broker
price = 1.08432
formatted = f"{price:.5f}"  # Menganggap 5 digit

# Berfungsi untuk sesetengah broker, gagal untuk yang lain
```

**Penyelesaian:** Sentiasa ambil secara dinamik
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Perangkap 2: Mengelirukan digit dengan point**
```python
# ERROR: digits != nilai point
digits = await sugar.get_symbol_digits("EURUSD")  # Mengembalikan 5

# Ini BUKAN sama dengan point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Penyelesaian:** Guna SymbolInfo untuk point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Perangkap 3: Menggunakan pemisah perpuluhan yang salah**
```python
# Lokal sistem mungkin menggunakan koma
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Mungkin mencetak "1,08432" dalam sesetengah lokal

# MT5 menjangka titik, bukan koma
```

**Penyelesaian:** Paksa pemisah titik
```python
# Sentiasa guna titik untuk MT5
formatted = f"{price:.{digits}f}".replace(',', '.')

# Atau guna pemformatan eksplisit
formatted = "{:.{}f}".format(price, digits)
```

---

## Petua Pro

**Petua 1: Pembantu pemformat harga**
```python
async def format_price(sugar, symbol, price):
    """Format harga dengan ketepatan betul untuk simbol."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Penggunaan
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**Petua 2: Pengesah harga**
```python
async def validate_price_precision(sugar, symbol, price):
    """Semak sama ada harga mempunyai ketepatan yang sah."""
    digits = await sugar.get_symbol_digits(symbol)

    # Bundarkan kepada ketepatan yang sah
    rounded = round(price, digits)

    # Semak sama ada ia berubah
    if rounded != price:
        print(f"Amaran: Harga {price} dibundarkan kepada {rounded:.{digits}f}")
        return rounded

    return price

# Penggunaan
price = 1.084567890  # Terlalu banyak perpuluhan
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**Petua 3: Jadual harga berbilang simbol**
```python
async def price_table(sugar, symbols):
    """Paparkan harga berformat untuk berbilang simbol."""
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

- [get_symbol_info](get_symbol_info.md) - Dapatkan maklumat simbol lengkap (termasuk digit)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - Dapatkan harga BID semasa
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - Dapatkan harga ASK semasa
