# Mendapatkan Waktu Sesi Kuotasi Simbol

> **Permintaan:** mengambil waktu mulai dan selesai sesi kuotasi untuk suatu simbol.

**Informasi API:**

* **API tingkat rendah:** `MT5Account.symbol_info_session_quote(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.MarketInfo`
* **Definisi proto:** `SymbolInfoSessionQuote` (didefinisikan di `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **Klien tingkat rendah (generated):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 Intinya saja

* **Apa ini.** Mengambil waktu mulai dan selesai sesi kuotasi untuk suatu simbol pada hari tertentu dalam seminggu.
* **Mengapa Anda membutuhkannya.** Mengetahui kapan Anda dapat menerima kuotasi harga untuk simbol, memahami jam pasar.
* **Kapan menggunakannya.** Gunakan untuk memeriksa ketersediaan kuotasi simbol, merencanakan jadwal trading otomatis, memvalidasi waktu buka pasar.

---

## 🎯 Tujuan

Gunakan untuk mengkueri jadwal sesi kuotasi:

* Mendapatkan jam sesi kuotasi simbol untuk setiap hari
* Memeriksa kapan pembaruan harga tersedia
* Memvalidasi waktu buka/tutup pasar
* Merencanakan jadwal pemantauan kuotasi
* Memahami jeda sesi
* Berkoordinasi dengan sesi trading

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang mendetail beserta contoh, lihat:
**-> [symbol_info_session_quote - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## Tanda tangan metode

```python
async def symbol_info_session_quote(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionQuoteData
```

**Pesan permintaan:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Pesan balasan:**

```protobuf
message SymbolInfoSessionQuoteReply {
  oneof response {
    SymbolInfoSessionQuoteData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionQuoteData {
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
| `session_index` | `int` (wajib)             | Index sesi (biasanya 0 untuk sesi utama) |
| `deadline`    | `datetime` (opsional)     | Deadline untuk panggilan gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi |

---

## ⬆️ Output

| Field   | Type        | Python Type | Description           |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Waktu mulai sesi (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Waktu selesai sesi (google.protobuf.Timestamp)   |

**Nilai kembalian:** Metode ini mengembalikan objek `SymbolInfoSessionQuoteData` dengan field Timestamp `from` dan `to`.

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

**Penggunaan dalam Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ambil sesi kuotasi Senin
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"From: {getattr(session, 'from').seconds}s, To: {session.to.seconds}s")
```

---

## 🧩 Catatan & Tips

* **Reconnection otomatis:** Perlindungan bawaan terhadap error gRPC transien dengan reconnection otomatis melalui `execute_with_reconnect`.
* **Timeout default:** Jika `deadline` bernilai `None`, metode akan menunggu tanpa batas (atau sampai timeout server).
* **Format Timestamp:** Field `from` dan `to` adalah objek `google.protobuf.Timestamp` dengan atribut `seconds` dan `nanos`.
* **Interpretasi waktu:** Waktu merepresentasikan detik dari tengah malam (00:00) untuk hari yang ditentukan.
* **Session index:** Sebagian besar simbol memiliki satu sesi utama (index 0). Beberapa mungkin memiliki banyak sesi (jeda makan siang, dll.).
* **Beberapa sesi:** Jika suatu simbol memiliki beberapa sesi kuotasi per hari, gunakan nilai session_index yang berbeda (0, 1, 2...).
* **Zona waktu:** Waktu berada dalam zona waktu server broker, bukan UTC.
* **Tanpa sesi:** Jika suatu sesi tidak ada, metode mungkin mengembalikan error atau timestamp nol.

---

## 🔗 Contoh penggunaan

### 1) Mendapatkan sesi kuotasi Senin

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ambil sesi kuotasi Senin
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Sesi Kuotasi Senin:")
print(f"  From: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  To: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Mendapatkan semua sesi kuotasi mingguan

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

print("Sesi Kuotasi EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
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

### 3) Mengonversi timestamp ke waktu yang mudah dibaca

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """Mengonversi protobuf Timestamp ke datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# Ambil sesi
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Konversi ke objek time
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Sesi kuotasi: {from_time} - {to_time}")
# Output: Sesi kuotasi: 00:00:00 - 23:59:59
```

### 4) Memeriksa apakah simbol memiliki sesi kuotasi pada hari tertentu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """Memeriksa apakah simbol memiliki sesi kuotasi pada hari yang ditentukan"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Periksa apakah sesi memiliki waktu valid (bukan nol)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# Penggunaan
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD memiliki kuotasi pada hari Sabtu")
else:
    print("EURUSD TIDAK memiliki kuotasi pada hari Sabtu")
```

### 5) Mendapatkan sesi dengan timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_quote(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"Sesi berhasil diambil")
except Exception as e:
    print(f"Timeout atau error: {e}")
```

### 6) Memeriksa beberapa sesi (jeda makan siang)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """Mendapatkan semua sesi kuotasi untuk suatu simbol pada hari tertentu"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Maks 10 sesi
        try:
            session = await account.symbol_info_session_quote(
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
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Ditemukan {len(sessions)} sesi kuotasi:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Sesi {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 Lihat juga

* [symbol_info_session_trade](./symbol_info_session_trade.md) - Mendapatkan waktu sesi trading
* [symbol_info_integer](./symbol_info_integer.md) - Mendapatkan properti integer simbol lainnya
* [symbol_info_double](./symbol_info_double.md) - Mendapatkan properti double simbol
