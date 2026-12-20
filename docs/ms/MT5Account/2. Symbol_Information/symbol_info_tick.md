# Dapatkan Tick Semasa Simbol

> **Permintaan:** dapatkan data tick semasa untuk simbol (bid, ask, last, volume, masa).

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.symbol_info_tick(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.MarketInfo`
* **Takrifan proto:** `SymbolInfoTick` (ditakrifkan dalam `mt5-term-api-market-info.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.MarketInfo`
* **Kaedah:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Klien peringkat rendah (dijana):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Hanya yang penting

* **Apa itu.** Dapatkan snapshot tick terkini untuk simbol dengan harga bid/ask, volume, dan cap masa.
* **Mengapa anda perlukannya.** Dapatkan data harga masa nyata untuk sebut harga, pengiraan spread, semakan kesegaran sebelum berdagang.
* **Bila hendak guna.** Gunakan untuk pertanyaan tick tunggal. Untuk kemas kini berterusan, guna kaedah penstriman `on_symbol_tick()`.

---

## 🎯 Tujuan

Gunakannya untuk mendapatkan data pasaran semasa:

* Paparkan harga bid/ask langsung dalam UI
* Kira spread semasa
* Semak kesegaran sebut harga (umur tick)
* Dapatkan harga dagangan terakhir dan volume
* Sahkan data pasaran sebelum peletakan order
* Pantau cap masa tick untuk latensi

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**-> [symbol_info_tick - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Tandatangan Kaedah

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Mesej permintaan:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Mesej balasan:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 Input

| Parameter   | Jenis                   | Penerangan           |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (diperlukan)      | Nama simbol          |
| `deadline`    | `datetime` (pilihan)             | Deadline untuk panggilan gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (pilihan) | Event untuk membatalkan operasi |

---

## ⬆️ Output

| Medan         | Jenis    | Jenis Python | Penerangan                                       |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Masa tick, cap masa Unix dalam zon masa pelayan broker (saat)           |
| `time_utc`    | `int64`  | `int`       | `time` dinyatakan dalam UTC (saat yang sama)    |
| `bid`         | `double` | `float`     | Harga bid terbaik semasa                         |
| `ask`         | `double` | `float`     | Harga ask terbaik semasa                         |
| `last`        | `double` | `float`     | Harga dagangan terakhir (jika berkenaan)         |
| `volume`      | `uint64` | `int`       | Volume tick (bilangan tick)                      |
| `time_msc`    | `int64`  | `int`       | Masa tick dalam zon masa pelayan broker (milisaat)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` dinyatakan dalam UTC (saat yang sama)|
| `flags`       | `uint32` | `int`       | Bitmask flags tick (flags tick MT5)              |
| `volume_real` | `double` | `float`     | Volume sebenar (jika disediakan oleh broker)     |

**Nilai pulangan:** Kaedah ini mengembalikan objek `MrpcMqlTick` dengan semua medan data tick.

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Perlindungan terbina dalam terhadap error gRPC sementara dengan penyambungan semula automatik melalui `execute_with_reconnect`.
* **Timeout lalai:** Jika `deadline` ialah `None`, kaedah ini akan menunggu tanpa had (atau sehingga timeout pelayan).
* **Penyelarasan simbol:** Simbol mesti dipilih dan diselaraskan untuk data yang sah. Jika bid/ask adalah sifar, panggil `symbol_select()` dan `symbol_is_synchronized()` dahulu.
* **Medan masa:** `time` (saat) dan `time_msc` (milisaat) ialah cap masa Unix dalam zon masa pelayan broker. Guna `time_utc` / `time_msc_utc` untuk saat yang sama dalam UTC.
* **Pengiraan spread:** Spread = `ask - bid`. Harga pertengahan = `(ask + bid) / 2`.
* **Medan volume:** `volume` ialah kiraan tick (uint64), `volume_real` ialah volume dagangan sebenar (double).
* **Medan flags:** Bitmask yang menunjukkan sifat tick (perubahan bid, perubahan ask, perubahan last, perubahan volume).
* **Semakan kesegaran:** Bandingkan `time` dengan cap masa semasa untuk mengesan data basi.
* **Nilai sifar:** Jika data tick adalah sifar, simbol mungkin tidak diselaraskan atau dipilih.

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan bid/ask semasa dan spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan tick semasa
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Symbol: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Tengah: {(tick.bid + tick.ask) / 2}")
```

### 2) Semak kesegaran tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Dapatkan tick dan semak umur
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Umur tick: {age_seconds} saat")

    if age_seconds > 5:
        print("Amaran: Data tick mungkin basi!")
    else:
        print("Data tick segar")
else:
    print("Tiada masa tick tersedia")
```

### 3) Pastikan simbol diselaraskan sebelum mendapatkan tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Semak sama ada simbol diselaraskan
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Simbol {symbol} tidak diselaraskan, memilih...")

    # Pilih simbol
    await account.symbol_select(symbol, True)

    # Tunggu penyelarasan
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Disegerakkan: {sync_status.is_synchronized}")

# Kini dapatkan tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) Paparkan maklumat volume

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan tick dengan data volume
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Maklumat Volume:")
print(f"  Volume tick (kiraan): {tick.volume}")
print(f"  Volume sebenar: {tick.volume_real}")
print(f"  Harga dagangan terakhir: {tick.last}")
```

### 5) Tukar cap masa kepada format yang boleh dibaca

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Dapatkan tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Tukar cap masa
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Masa tick: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Masa tick (ms): {time_msc_dt.isoformat()}")
    print(f"Kejituan milisaat: {tick.time_msc_utc % 1000}ms")
```

### 6) Dapatkan tick dengan timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Cipta cancellation event
cancel_event = asyncio.Event()

# Tetapkan deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick diperoleh: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout atau error: {e}")
```

### 7) Sahkan data tick sebelum berdagang

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Sahkan bahawa data tick segar dan sah untuk berdagang"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Semak bid/ask bukan sifar
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Harga tidak sah: bid={tick.bid}, ask={tick.ask}")
            return False

        # Semak spread munasabah (bukan sifar, tidak terlalu lebar)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread tidak sah: {spread}")
            return False

        # Semak kesegaran tick (kurang daripada 10 saat umur)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick terlalu lama: {age} saat")
                return False

        print(f"Pengesahan tick lulus")
        return True

    except Exception as e:
        print(f"Error pengesahan: {e}")
        return False

# Penggunaan
if await validate_tick(account, "EURUSD"):
    print("Sedia untuk meletak order")
else:
    print("Pengesahan tick gagal, tidak boleh berdagang")
```

---

## 📚 Lihat juga

* [symbol_is_synchronized](./symbol_is_synchronized.md) - Semak status penyelarasan simbol
* [symbol_select](./symbol_select.md) - Pilih/nyahpilih simbol dalam Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - Langgan kemas kini tick masa nyata
* [symbol_info_double](./symbol_info_double.md) - Dapatkan sifat double simbol
