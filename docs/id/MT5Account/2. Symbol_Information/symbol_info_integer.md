# Mendapatkan Properti Integer Simbol

> **Permintaan:** mengambil nilai properti bertipe integer untuk suatu simbol.

**Informasi API:**

* **API tingkat rendah:** `MT5Account.symbol_info_integer(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.MarketInfo`
* **Definisi proto:** `SymbolInfoInteger` (didefinisikan di `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Klien tingkat rendah (generated):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Intinya saja

* **Apa ini.** Mengambil satu nilai properti bertipe integer untuk suatu simbol (DIGITS, SPREAD, TRADE_MODE, dll.).
* **Mengapa Anda membutuhkannya.** Mendapatkan properti simbol integer tertentu tanpa mengambil semua data simbol.
* **Kapan menggunakannya.** Gunakan `symbol_params_many()` untuk banyak properti. Gunakan metode ini untuk kueri properti tunggal.

---

## 🎯 Tujuan

Gunakan untuk mengkueri properti integer simbol tertentu:

* Mendapatkan digits simbol (tempat desimal)
* Memeriksa spread saat ini dalam points
* Mengkueri trading mode dan execution mode
* Mendapatkan timestamp (start time, expiration)
* Memeriksa parameter volume
* Mengambil trade stops dan freeze level
* Mengkueri pengaturan swap rollover
* Memantau order dan filling mode

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang mendetail beserta contoh, lihat:
**-> [symbol_info_integer - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Tanda tangan metode

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Pesan permintaan:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Pesan balasan:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 Input

| Parameter   | Type                              | Description                               |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (wajib)                     | Nama simbol                               |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Properti yang akan diambil (DIGITS, SPREAD, dll.) |
| `deadline`    | `datetime` (opsional)             | Deadline untuk panggilan gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi |

---

## ⬆️ Output

| Field   | Type    | Python Type | Description                        |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | Nilai integer dari properti        |

**Nilai kembalian:** Metode ini mengembalikan objek `SymbolInfoIntegerData` dengan field `value` yang berisi properti yang diminta.

---

## 🧱 Enum terkait (dari proto)

> **Catatan:** Dalam kode Python, gunakan path enum penuh dari modul market_info.

### `SymbolInfoIntegerProperty`

Didefinisikan di `mt5-term-api-market-info.proto`.

### Status & Tampilan Simbol

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | Flag bahwa simbol ada |
| `SYMBOL_SELECT` | 7 | Simbol terpilih di MarketWatch |
| `SYMBOL_VISIBLE` | 8 | Simbol terlihat di MarketWatch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Keterlambatan langganan |
| `SYMBOL_CUSTOM` | 3 | Flag simbol custom |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Warna latar belakang |
| `SYMBOL_CHART_MODE` | 5 | Mode chart |

### Klasifikasi

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Sektor |
| `SYMBOL_INDUSTRY` | 2 | Industri |

### Waktu & Presisi

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Waktu kuotasi terakhir |
| `SYMBOL_TIME_MSC` | 16 | Waktu kuotasi terakhir dalam milidetik |
| `SYMBOL_DIGITS` | 17 | Digit setelah titik desimal |
| `SYMBOL_START_TIME` | 23 | Waktu mulai simbol |
| `SYMBOL_EXPIRATION_TIME` | 24 | Waktu kedaluwarsa simbol |

### Spread & Volume

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Nilai spread dalam points |
| `SYMBOL_SPREAD_FLOAT` | 18 | Flag floating spread |
| `SYMBOL_VOLUME` | 12 | Volume Deal terakhir |
| `SYMBOL_VOLUMEHIGH` | 13 | Volume maksimum untuk hari ini |
| `SYMBOL_VOLUMELOW` | 14 | Volume minimum untuk hari ini |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | Jumlah maksimal permintaan yang ditampilkan di DOM |

### Data Sesi

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Jumlah Deal dalam sesi saat ini |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Jumlah buy order |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Jumlah sell order |

### Properti Trading

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Mode perhitungan harga kontrak |
| `SYMBOL_TRADE_MODE` | 22 | Trading mode yang diizinkan untuk simbol |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Jarak minimal stops |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Jarak untuk membekukan operasi trading |
| `SYMBOL_TRADE_EXEMODE` | 27 | Mode eksekusi Deal |

### Mode Order & Expiration

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | Flag mode expiration yang diizinkan |
| `SYMBOL_FILLING_MODE` | 32 | Flag filling mode yang diizinkan |
| `SYMBOL_ORDER_MODE` | 33 | Flag tipe order yang diizinkan |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Expiration order tertunda mode GTC |

### Swap & Margin

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Model perhitungan swap |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Hari dalam seminggu untuk membebankan swap 3 hari |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Menghitung hedged margin menggunakan leg yang lebih besar |

### Opsi

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Tipe opsi |
| `SYMBOL_OPTION_RIGHT` | 36 | Hak opsi (Call/Put) |

**Penggunaan dalam Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ambil digits simbol
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Digits: {digits_data.value}")

# Periksa spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 Catatan & Tips

* **Reconnection otomatis:** Perlindungan bawaan terhadap error gRPC transien dengan reconnection otomatis melalui `execute_with_reconnect`.
* **Timeout default:** Jika `deadline` bernilai `None`, metode akan menunggu tanpa batas (atau sampai timeout server).
* **Mengakses nilai:** Objek `SymbolInfoIntegerData` yang dikembalikan memiliki field `.value` yang berisi integer.
* **Trading mode:** Properti mode mengembalikan flag integer - rujuk dokumentasi MT5 untuk arti flag.
* **Timestamp:** Properti TIME dan TIME_MSC mengembalikan Unix timestamp (detik atau milidetik).
* **Satuan spread:** SYMBOL_SPREAD mengembalikan spread dalam points, bukan pips.
* **Flag boolean:** Properti seperti SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE mengembalikan 0 atau 1.

---

## 🔗 Contoh penggunaan

### 1) Mendapatkan digits dan spread simbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ambil digits (tempat desimal)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")  # Output: Digits: 5

# Ambil spread dalam points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Output: Spread: 10 points
```

### 2) Memeriksa apakah simbol terpilih di MarketWatch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Simbol ada di MarketWatch")
else:
    print("Simbol TIDAK ada di MarketWatch")
```

### 3) Mendapatkan trade mode

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Petakan ke nama trade mode
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Trade mode: {mode_name} (value: {result.value})")
```

### 4) Mendapatkan timestamp kuotasi terakhir

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Ambil timestamp dalam detik
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Konversi ke datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Waktu kuotasi terakhir: {quote_time}")

# Atau ambil timestamp milidetik
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Waktu kuotasi terakhir (presisi ms): {quote_time_msc}")
```

### 5) Memeriksa stops level sebelum memasang order

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Stops level minimum: {stops_level} points")
print(f"SL/TP harus setidaknya berjarak {stops_level} points dari harga saat ini")
```

### 6) Mendapatkan freeze level

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Freeze level: {freeze_level} points")
    print(f"Order tidak dapat dimodifikasi ketika harga berada dalam {freeze_level} points")
else:
    print("Tidak ada freeze level yang diatur")
```

### 7) Memeriksa tipe order yang diizinkan

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE adalah bitfield
order_flags = result.value

# Periksa tipe order tertentu (contoh nilai flag)
if order_flags & 1:
    print("Market order diizinkan")
if order_flags & 2:
    print("Limit order diizinkan")
if order_flags & 4:
    print("Stop order diizinkan")
if order_flags & 8:
    print("Stop Limit order diizinkan")
```

---

## 📚 Lihat juga

* [symbol_info_double](./symbol_info_double.md) - Mendapatkan properti double
* [symbol_info_string](./symbol_info_string.md) - Mendapatkan properti string
* [symbol_params_many](./symbol_params_many.md) - Mendapatkan semua parameter simbol sekaligus
