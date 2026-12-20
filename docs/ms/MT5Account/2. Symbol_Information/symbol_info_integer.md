# Dapatkan Sifat Integer Simbol

> **Permintaan:** dapatkan nilai sifat jenis integer untuk simbol.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.symbol_info_integer(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.MarketInfo`
* **Takrifan proto:** `SymbolInfoInteger` (ditakrifkan dalam `mt5-term-api-market-info.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.MarketInfo`
* **Kaedah:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Klien peringkat rendah (dijana):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Hanya yang penting

* **Apa itu.** Dapatkan satu nilai sifat jenis integer untuk simbol (DIGITS, SPREAD, TRADE_MODE, dll.).
* **Mengapa anda perlukannya.** Dapatkan sifat simbol integer tertentu tanpa mengambil semua data simbol.
* **Bila hendak guna.** Gunakan `symbol_params_many()` untuk berbilang sifat. Gunakan kaedah ini untuk pertanyaan sifat tunggal.

---

## 🎯 Tujuan

Gunakannya untuk menanya sifat integer simbol tertentu:

* Dapatkan digit simbol (tempat perpuluhan)
* Semak spread semasa dalam points
* Tanya mod dagangan dan mod pelaksanaan
* Dapatkan cap masa (masa mula, luput)
* Semak parameter volume
* Dapatkan trade stops dan tahap freeze
* Tanya tetapan rollover swap
* Pantau mod order dan filling

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**-> [symbol_info_integer - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Tandatangan Kaedah

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Mesej permintaan:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Mesej balasan:**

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

| Parameter   | Jenis                             | Penerangan                                |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (diperlukan)                | Nama simbol                               |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Sifat untuk diambil (DIGITS, SPREAD, dll.) |
| `deadline`    | `datetime` (pilihan)             | Deadline untuk panggilan gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (pilihan) | Event untuk membatalkan operasi |

---

## ⬆️ Output

| Medan   | Jenis   | Jenis Python | Penerangan                        |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | Nilai integer bagi sifat           |

**Nilai pulangan:** Kaedah ini mengembalikan objek `SymbolInfoIntegerData` dengan medan `value` yang mengandungi sifat yang diminta.

---

## 🧱 Enum berkaitan (daripada proto)

> **Nota:** Dalam kod Python, guna laluan enum penuh daripada modul market_info.

### `SymbolInfoIntegerProperty`

Ditakrifkan dalam `mt5-term-api-market-info.proto`.

### Status & Paparan Simbol

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | Bendera simbol wujud |
| `SYMBOL_SELECT` | 7 | Simbol dipilih dalam MarketWatch |
| `SYMBOL_VISIBLE` | 8 | Simbol kelihatan dalam MarketWatch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Kelewatan langganan |
| `SYMBOL_CUSTOM` | 3 | Bendera simbol custom |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Warna latar belakang |
| `SYMBOL_CHART_MODE` | 5 | Mod carta |

### Pengelasan

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Sektor |
| `SYMBOL_INDUSTRY` | 2 | Industri |

### Masa & Kejituan

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Masa sebut harga terakhir |
| `SYMBOL_TIME_MSC` | 16 | Masa sebut harga terakhir dalam milisaat |
| `SYMBOL_DIGITS` | 17 | Digit selepas titik perpuluhan |
| `SYMBOL_START_TIME` | 23 | Masa mula simbol |
| `SYMBOL_EXPIRATION_TIME` | 24 | Masa luput simbol |

### Spread & Volume

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Nilai spread dalam points |
| `SYMBOL_SPREAD_FLOAT` | 18 | Bendera floating spread |
| `SYMBOL_VOLUME` | 12 | Volume dagangan terakhir |
| `SYMBOL_VOLUMEHIGH` | 13 | Volume maksimum untuk hari ini |
| `SYMBOL_VOLUMELOW` | 14 | Volume minimum untuk hari ini |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | Bilangan maksimum permintaan yang ditunjukkan dalam DOM |

### Data Sesi

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Bilangan dagangan dalam sesi semasa |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Bilangan buy orders |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Bilangan sell orders |

### Sifat Dagangan

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Mod pengiraan harga kontrak |
| `SYMBOL_TRADE_MODE` | 22 | Mod dagangan yang dibenarkan untuk simbol |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Jarak minimum bagi stops |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Jarak untuk membekukan operasi dagangan |
| `SYMBOL_TRADE_EXEMODE` | 27 | Mod pelaksanaan dagangan |

### Mod Order & Luput

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | Bendera mod luput yang dibenarkan |
| `SYMBOL_FILLING_MODE` | 32 | Bendera mod filling yang dibenarkan |
| `SYMBOL_ORDER_MODE` | 33 | Bendera jenis order yang dibenarkan |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Luput pending order mod GTC |

### Swap & Margin

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Model pengiraan swap |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Hari dalam minggu untuk mengenakan swap 3 hari |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Mengira margin hedged menggunakan leg yang lebih besar |

### Opsyen

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Jenis opsyen |
| `SYMBOL_OPTION_RIGHT` | 36 | Hak opsyen (Call/Put) |

**Penggunaan dalam Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan digit simbol
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Digits: {digits_data.value}")

# Semak spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Perlindungan terbina dalam terhadap error gRPC sementara dengan penyambungan semula automatik melalui `execute_with_reconnect`.
* **Timeout lalai:** Jika `deadline` ialah `None`, kaedah ini akan menunggu tanpa had (atau sehingga timeout pelayan).
* **Akses nilai:** Objek `SymbolInfoIntegerData` yang dikembalikan mempunyai medan `.value` yang mengandungi integer.
* **Mod dagangan:** Sifat mod mengembalikan bendera integer - rujuk dokumentasi MT5 untuk makna bendera.
* **Cap masa:** Sifat TIME dan TIME_MSC mengembalikan cap masa Unix (saat atau milisaat).
* **Unit spread:** SYMBOL_SPREAD mengembalikan spread dalam points, bukan pips.
* **Bendera boolean:** Sifat seperti SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE mengembalikan 0 atau 1.

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan digit dan spread simbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan digit (tempat perpuluhan)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")  # Output: Digits: 5

# Dapatkan spread dalam points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Output: Spread: 10 points
```

### 2) Semak sama ada simbol dipilih dalam MarketWatch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Simbol berada dalam MarketWatch")
else:
    print("Simbol TIDAK berada dalam MarketWatch")
```

### 3) Dapatkan mod dagangan

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Peta ke nama mod dagangan
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Mod dagangan: {mode_name} (nilai: {result.value})")
```

### 4) Dapatkan cap masa sebut harga terakhir

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Dapatkan cap masa dalam saat
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Tukar ke datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Masa sebut harga terakhir: {quote_time}")

# Atau dapatkan cap masa milisaat
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Masa sebut harga terakhir (kejituan ms): {quote_time_msc}")
```

### 5) Semak tahap stops sebelum meletak order

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Tahap stops minimum: {stops_level} points")
print(f"SL/TP mesti sekurang-kurangnya {stops_level} points jauh dari harga semasa")
```

### 6) Dapatkan tahap freeze

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Tahap freeze: {freeze_level} points")
    print(f"Order tidak boleh diubah suai apabila harga dalam {freeze_level} points")
else:
    print("Tiada tahap freeze ditetapkan")
```

### 7) Semak jenis order yang dibenarkan

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE adalah bitfield
order_flags = result.value

# Semak jenis order tertentu (contoh nilai bendera)
if order_flags & 1:
    print("Market orders dibenarkan")
if order_flags & 2:
    print("Limit orders dibenarkan")
if order_flags & 4:
    print("Stop orders dibenarkan")
if order_flags & 8:
    print("Stop Limit orders dibenarkan")
```

---

## 📚 Lihat juga

* [symbol_info_double](./symbol_info_double.md) - Dapatkan sifat double
* [symbol_info_string](./symbol_info_string.md) - Dapatkan sifat string
* [symbol_params_many](./symbol_params_many.md) - Dapatkan semua parameter simbol sekali gus
