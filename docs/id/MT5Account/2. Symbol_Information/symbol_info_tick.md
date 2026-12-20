# Dapatkan Tick Terkini Simbol

> **Permintaan:** ambil data tick terkini untuk sebuah simbol (bid, ask, last, volume, time).

**Informasi API:**

* **Low-level API:** `MT5Account.symbol_info_tick(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.MarketInfo`
* **Definisi proto:** `SymbolInfoTick` (didefinisikan di `mt5-term-api-market-info.proto`)

### RPC

* **Layanan:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Klien low-level (generated):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Hal-hal pokok

* **Apa ini.** Ambil snapshot tick terbaru untuk sebuah simbol dengan harga bid/ask, volume, dan timestamp.
* **Mengapa Anda membutuhkannya.** Dapatkan data harga real-time untuk kuotasi, perhitungan spread, pemeriksaan kesegaran sebelum trading.
* **Kapan menggunakannya.** Gunakan untuk query tick tunggal. Untuk pembaruan berkelanjutan, gunakan metode streaming `on_symbol_tick()`.

---

## 🎯 Tujuan

Gunakan untuk mendapatkan data pasar terkini:

* Tampilkan harga bid/ask langsung di UI
* Hitung spread saat ini
* Periksa kesegaran kuotasi (umur tick)
* Dapatkan harga trade terakhir dan volume
* Validasi data pasar sebelum penempatan order
* Pantau timestamp tick untuk latensi

---

## 📚 Tutorial

Untuk penjelasan rinci baris demi baris dengan contoh, lihat:
**-> [symbol_info_tick - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Signature Metode

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Pesan permintaan:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Pesan balasan:**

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

| Parameter   | Type                    | Description          |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (wajib)           | Nama simbol          |
| `deadline`    | `datetime` (opsional)             | Deadline untuk panggilan gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi |

---

## ⬆️ Output

| Field         | Type     | Python Type | Description                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Waktu tick, Unix timestamp dalam timezone server broker (detik)           |
| `time_utc`    | `int64`  | `int`       | `time` dinyatakan dalam UTC (instan yang sama)    |
| `bid`         | `double` | `float`     | Harga bid terbaik saat ini                           |
| `ask`         | `double` | `float`     | Harga ask terbaik saat ini                           |
| `last`        | `double` | `float`     | Harga Deal terakhir (jika berlaku)                  |
| `volume`      | `uint64` | `int`       | Volume tick (jumlah tick)                    |
| `time_msc`    | `int64`  | `int`       | Waktu tick dalam timezone server broker (milidetik)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` dinyatakan dalam UTC (instan yang sama)|
| `flags`       | `uint32` | `int`       | Bitmask flag tick (MT5 tick flags)              |
| `volume_real` | `double` | `float`     | Volume nyata (jika disediakan oleh broker)              |

**Nilai kembalian:** Metode mengembalikan objek `MrpcMqlTick` dengan semua field data tick.

---

## 🧩 Catatan & Tips

* **Koneksi ulang otomatis:** Perlindungan bawaan terhadap error gRPC sementara dengan koneksi ulang otomatis melalui `execute_with_reconnect`.
* **Timeout default:** Jika `deadline` bernilai `None`, metode akan menunggu tanpa batas waktu (atau hingga timeout server).
* **Sinkronisasi simbol:** Simbol harus dipilih dan tersinkronisasi agar data valid. Jika bid/ask bernilai nol, panggil `symbol_select()` dan `symbol_is_synchronized()` terlebih dahulu.
* **Field waktu:** `time` (detik) dan `time_msc` (milidetik) adalah Unix timestamp dalam timezone server broker. Gunakan `time_utc` / `time_msc_utc` untuk instan yang sama dalam UTC.
* **Perhitungan spread:** Spread = `ask - bid`. Harga Mid = `(ask + bid) / 2`.
* **Field volume:** `volume` adalah jumlah tick (uint64), `volume_real` adalah volume yang diperdagangkan sebenarnya (double).
* **Field flags:** Bitmask yang menunjukkan properti tick (perubahan bid, perubahan ask, perubahan last, perubahan volume).
* **Pemeriksaan kesegaran:** Bandingkan `time` dengan timestamp saat ini untuk mendeteksi data basi.
* **Nilai nol:** Jika data tick bernilai nol, simbol mungkin belum tersinkronisasi atau dipilih.

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan bid/ask dan spread saat ini

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan tick saat ini
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Simbol: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Tengah: {(tick.bid + tick.ask) / 2}")
```

### 2) Periksa kesegaran tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Dapatkan tick dan periksa umur
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Umur tick: {age_seconds} detik")

    if age_seconds > 5:
        print("Peringatan: Data tick mungkin basi!")
    else:
        print("Data tick segar")
else:
    print("Tidak ada waktu tick yang tersedia")
```

### 3) Pastikan simbol tersinkronisasi sebelum mendapatkan tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Periksa apakah simbol tersinkronisasi
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Simbol {symbol} tidak tersinkronisasi, memilih...")

    # Pilih simbol
    await account.symbol_select(symbol, True)

    # Tunggu sinkronisasi
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Tersinkronisasi: {sync_status.is_synchronized}")

# Sekarang dapatkan tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) Tampilkan informasi volume

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan tick dengan data volume
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Informasi Volume:")
print(f"  Volume tick (jumlah): {tick.volume}")
print(f"  Volume nyata: {tick.volume_real}")
print(f"  Harga trade terakhir: {tick.last}")
```

### 5) Konversi timestamp ke format yang mudah dibaca

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Dapatkan tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Konversi timestamp
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Waktu tick: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Waktu tick (ms): {time_msc_dt.isoformat()}")
    print(f"Presisi milidetik: {tick.time_msc_utc % 1000}ms")
```

### 6) Dapatkan tick dengan timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Buat cancellation event
cancel_event = asyncio.Event()

# Atur deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick diambil: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout atau error: {e}")
```

### 7) Validasi data tick sebelum trading

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Validasi bahwa data tick segar dan valid untuk trading"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Periksa bid/ask bukan nol
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Harga tidak valid: bid={tick.bid}, ask={tick.ask}")
            return False

        # Periksa spread masuk akal (tidak nol, tidak terlalu lebar)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread tidak valid: {spread}")
            return False

        # Periksa kesegaran tick (kurang dari 10 detik)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick terlalu lama: {age} detik")
                return False

        print(f"Validasi tick lulus")
        return True

    except Exception as e:
        print(f"Error validasi: {e}")
        return False

# Penggunaan
if await validate_tick(account, "EURUSD"):
    print("Siap menempatkan order")
else:
    print("Validasi tick gagal, tidak dapat trading")
```

---

## 📚 Lihat juga

* [symbol_is_synchronized](./symbol_is_synchronized.md) - Periksa status sinkronisasi simbol
* [symbol_select](./symbol_select.md) - Pilih/batalkan pilih simbol di Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - Berlangganan pembaruan tick real-time
* [symbol_info_double](./symbol_info_double.md) - Dapatkan properti double simbol
