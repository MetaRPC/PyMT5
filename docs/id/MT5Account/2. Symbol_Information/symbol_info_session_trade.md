# Dapatkan Waktu Sesi Trading Simbol

> **Permintaan:** ambil waktu mulai dan akhir sesi trading untuk simbol.

**Informasi API:**

* **Low-level API:** `MT5Account.symbol_info_session_trade(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.MarketInfo`
* **Definisi proto:** `SymbolInfoSessionTrade` (didefinisikan di `mt5-term-api-market-info.proto`)

### RPC

* **Layanan:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **Klien low-level (generated):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 Hal-hal pokok

* **Apa ini.** Ambil waktu mulai dan akhir sesi trading untuk sebuah simbol pada hari tertentu dalam seminggu.
* **Mengapa Anda membutuhkannya.** Ketahui kapan Anda dapat menempatkan trade untuk simbol, pahami jam trading vs jam kuotasi.
* **Kapan menggunakannya.** Gunakan untuk memeriksa kapan trading diizinkan, memvalidasi waktu penempatan order, merencanakan jadwal trading otomatis.

---

## 🎯 Tujuan

Gunakan untuk melakukan query jadwal sesi trading:

* Dapatkan jam sesi trading simbol untuk setiap hari
* Periksa kapan penempatan order diizinkan
* Validasi jam trading vs jam kuotasi
* Rencanakan jadwal trading otomatis
* Pahami jeda sesi
* Koordinasikan dengan jam pasar

---

## 📚 Tutorial

Untuk penjelasan rinci baris demi baris dengan contoh, lihat:
**-> [symbol_info_session_trade - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## Signature Metode

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**Pesan permintaan:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Pesan balasan:**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## 🔽 Input

| Parameter       | Type                      | Description                  |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (wajib)             | Nama simbol                  |
| `day_of_week`   | `DayOfWeek` (enum)        | Hari dalam seminggu (SUNDAY, MONDAY, dll.) |
| `session_index` | `int` (wajib)             | Indeks sesi (biasanya 0 untuk sesi utama) |
| `deadline`    | `datetime` (opsional)     | Deadline untuk panggilan gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi |

---

## ⬆️ Output

| Field   | Type        | Python Type | Description           |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Waktu mulai sesi (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Waktu akhir sesi (google.protobuf.Timestamp)   |

**Nilai kembalian:** Metode mengembalikan objek `SymbolInfoSessionTradeData` dengan field Timestamp `from` dan `to`.

---

## 🧱 Enum terkait (dari proto)

> **Catatan:** Dalam kode Python, gunakan konstanta langsung dari modul market_info.

### `DayOfWeek`

Didefinisikan di `mt5-term-api-market-info.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `SUNDAY` | 0 | Minggu |
| `MONDAY` | 1 | Senin |
| `TUESDAY` | 2 | Selasa |
| `WEDNESDAY` | 3 | Rabu |
| `THURSDAY` | 4 | Kamis |
| `FRIDAY` | 5 | Jumat |
| `SATURDAY` | 6 | Sabtu |

**Penggunaan di Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan sesi trading Senin
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Jam trading: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 Catatan & Tips

* **Koneksi ulang otomatis:** Perlindungan bawaan terhadap error gRPC sementara dengan koneksi ulang otomatis melalui `execute_with_reconnect`.
* **Timeout default:** Jika `deadline` bernilai `None`, metode akan menunggu tanpa batas waktu (atau hingga timeout server).
* **Format Timestamp:** Field `from` dan `to` adalah objek `google.protobuf.Timestamp` dengan atribut `seconds` dan `nanos`.
* **Interpretasi waktu:** Waktu merepresentasikan detik dari tengah malam (00:00) untuk hari yang ditentukan.
* **Indeks sesi:** Sebagian besar simbol memiliki satu sesi utama (indeks 0). Beberapa mungkin memiliki beberapa sesi (jeda makan siang, dll.).
* **Beberapa sesi:** Jika sebuah simbol memiliki beberapa sesi trade per hari, gunakan nilai session_index yang berbeda (0, 1, 2...).
* **Timezone:** Waktu berada dalam timezone server broker, bukan UTC.
* **Tidak ada sesi:** Jika sebuah sesi tidak ada, metode mungkin mengembalikan error atau timestamp nol.
* **Sesi Trade vs Quote:** Sesi trade (kapan order dapat ditempatkan) mungkin berbeda dari sesi quote (kapan harga diperbarui). Gunakan kedua metode untuk memahami jadwal pasar secara lengkap.

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan sesi trading Senin

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan sesi trading Senin
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Sesi Trading Senin:")
print(f"  Dari: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Sampai: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Dapatkan semua sesi trading mingguan

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Minggu",
    market_info_pb2.MONDAY: "Senin",
    market_info_pb2.TUESDAY: "Selasa",
    market_info_pb2.WEDNESDAY: "Rabu",
    market_info_pb2.THURSDAY: "Kamis",
    market_info_pb2.FRIDAY: "Jumat",
    market_info_pb2.SATURDAY: "Sabtu"
}

print("Sesi Trading EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} Tidak ada sesi")
```

### 3) Bandingkan sesi trade vs quote

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan sesi trade
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Dapatkan sesi quote
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Sesi XAUUSD Senin:")
print(f"  Trade: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Quote: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  Sesi trade dan quote berbeda!")
```

### 4) Periksa apakah trading diizinkan sekarang

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Periksa apakah trading diizinkan pada waktu saat ini"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Monday=1 di datetime, Monday=1 di enum
    if day_of_week == 7:  # Sunday
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Waktu saat ini dalam detik dari tengah malam
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # Periksa apakah dalam sesi trading
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Penggunaan
if await is_trading_allowed(account, "EURUSD"):
    print("Trading DIIZINKAN")
else:
    print("Trading DITUTUP")
```

### 5) Dapatkan semua sesi untuk satu hari (beberapa sesi)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Dapatkan semua sesi trade untuk sebuah simbol pada hari tertentu"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Maks 10 sesi
        try:
            session = await account.symbol_info_session_trade(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Periksa apakah sesi valid
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# Penggunaan
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Ditemukan {len(sessions)} sesi trade:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Sesi {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) Dapatkan sesi dengan timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"Sesi berhasil diambil")
except Exception as e:
    print(f"Timeout atau error: {e}")
```

---

## 📚 Lihat juga

* [symbol_info_session_quote](./symbol_info_session_quote.md) - Dapatkan waktu sesi kuotasi
* [symbol_info_integer](./symbol_info_integer.md) - Dapatkan properti integer simbol lainnya
* [symbol_info_double](./symbol_info_double.md) - Dapatkan properti double simbol
