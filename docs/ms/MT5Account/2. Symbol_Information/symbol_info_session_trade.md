# Dapatkan Masa Sesi Dagangan Simbol

> **Permintaan:** dapatkan masa mula dan tamat sesi dagangan untuk simbol.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.symbol_info_session_trade(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.MarketInfo`
* **Takrifan proto:** `SymbolInfoSessionTrade` (ditakrifkan dalam `mt5-term-api-market-info.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.MarketInfo`
* **Kaedah:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **Klien peringkat rendah (dijana):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 Hanya yang penting

* **Apa itu.** Dapatkan masa mula dan tamat sesi dagangan untuk simbol pada hari tertentu dalam minggu.
* **Mengapa anda perlukannya.** Ketahui bila anda boleh meletak dagangan untuk simbol, fahami waktu dagangan vs waktu sebut harga.
* **Bila hendak guna.** Gunakan untuk menyemak bila dagangan dibenarkan, mengesahkan masa peletakan order, merancang jadual dagangan automatik.

---

## 🎯 Tujuan

Gunakannya untuk menanya jadual sesi dagangan:

* Dapatkan waktu sesi dagangan simbol untuk setiap hari
* Semak bila peletakan order dibenarkan
* Sahkan waktu dagangan vs waktu sebut harga
* Rancang jadual dagangan automatik
* Fahami rehat sesi
* Selaraskan dengan waktu pasaran

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**-> [symbol_info_session_trade - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## Tandatangan Kaedah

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

**Mesej permintaan:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Mesej balasan:**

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

| Parameter       | Jenis                     | Penerangan                   |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (diperlukan)        | Nama simbol                  |
| `day_of_week`   | `DayOfWeek` (enum)        | Hari dalam minggu (SUNDAY, MONDAY, dll.) |
| `session_index` | `int` (diperlukan)        | Indeks sesi (biasanya 0 untuk sesi utama) |
| `deadline`    | `datetime` (pilihan)     | Deadline untuk panggilan gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (pilihan) | Event untuk membatalkan operasi |

---

## ⬆️ Output

| Medan   | Jenis       | Jenis Python | Penerangan            |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Masa mula sesi (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Masa tamat sesi (google.protobuf.Timestamp)   |

**Nilai pulangan:** Kaedah ini mengembalikan objek `SymbolInfoSessionTradeData` dengan medan Timestamp `from` dan `to`.

---

## 🧱 Enum berkaitan (daripada proto)

> **Nota:** Dalam kod Python, guna pemalar secara terus daripada modul market_info.

### `DayOfWeek`

Ditakrifkan dalam `mt5-term-api-market-info.proto`.

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SUNDAY` | 0 | Ahad |
| `MONDAY` | 1 | Isnin |
| `TUESDAY` | 2 | Selasa |
| `WEDNESDAY` | 3 | Rabu |
| `THURSDAY` | 4 | Khamis |
| `FRIDAY` | 5 | Jumaat |
| `SATURDAY` | 6 | Sabtu |

**Penggunaan dalam Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan sesi dagangan Isnin
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Waktu dagangan: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Perlindungan terbina dalam terhadap error gRPC sementara dengan penyambungan semula automatik melalui `execute_with_reconnect`.
* **Timeout lalai:** Jika `deadline` ialah `None`, kaedah ini akan menunggu tanpa had (atau sehingga timeout pelayan).
* **Format Timestamp:** Medan `from` dan `to` ialah objek `google.protobuf.Timestamp` dengan atribut `seconds` dan `nanos`.
* **Tafsiran masa:** Masa mewakili saat dari tengah malam (00:00) untuk hari yang ditentukan.
* **Indeks sesi:** Kebanyakan simbol mempunyai satu sesi utama (indeks 0). Sesetengahnya mungkin mempunyai berbilang sesi (rehat makan tengah hari, dll.).
* **Berbilang sesi:** Jika simbol mempunyai berbilang sesi dagangan setiap hari, guna nilai session_index berbeza (0, 1, 2...).
* **Zon masa:** Masa adalah dalam zon masa pelayan broker, bukan UTC.
* **Tiada sesi:** Jika sesi tidak wujud, kaedah ini mungkin mengembalikan error atau cap masa sifar.
* **Sesi Trade vs Quote:** Sesi dagangan (bila order boleh diletak) mungkin berbeza daripada sesi sebut harga (bila harga dikemas kini). Gunakan kedua-dua kaedah untuk memahami jadual pasaran penuh.

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan sesi dagangan Isnin

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan sesi dagangan Isnin
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Sesi Dagangan Isnin:")
print(f"  From: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  To: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Dapatkan semua sesi dagangan mingguan

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Ahad",
    market_info_pb2.MONDAY: "Isnin",
    market_info_pb2.TUESDAY: "Selasa",
    market_info_pb2.WEDNESDAY: "Rabu",
    market_info_pb2.THURSDAY: "Khamis",
    market_info_pb2.FRIDAY: "Jumaat",
    market_info_pb2.SATURDAY: "Sabtu"
}

print("Sesi Dagangan EURUSD:")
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
        print(f"  {day_name:10s} Tiada sesi")
```

### 3) Bandingkan sesi dagangan vs sebut harga

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan sesi dagangan
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Dapatkan sesi sebut harga
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Sesi Isnin XAUUSD:")
print(f"  Trade: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Quote: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  Sesi dagangan dan sebut harga berbeza!")
```

### 4) Semak sama ada dagangan dibenarkan sekarang

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Semak sama ada dagangan dibenarkan pada masa semasa"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Isnin=1 dalam datetime, Isnin=1 dalam enum
    if day_of_week == 7:  # Ahad
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Masa semasa dalam saat dari tengah malam
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # Semak sama ada dalam sesi dagangan
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Penggunaan
if await is_trading_allowed(account, "EURUSD"):
    print("Dagangan DIBENARKAN")
else:
    print("Dagangan DITUTUP")
```

### 5) Dapatkan semua sesi untuk satu hari (berbilang sesi)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Dapatkan semua sesi dagangan untuk simbol pada hari tertentu"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Maksimum 10 sesi
        try:
            session = await account.symbol_info_session_trade(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Semak sama ada sesi sah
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
print(f"Menjumpai {len(sessions)} sesi dagangan:")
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
    print(f"Sesi berjaya diperoleh")
except Exception as e:
    print(f"Timeout atau error: {e}")
```

---

## 📚 Lihat juga

* [symbol_info_session_quote](./symbol_info_session_quote.md) - Dapatkan masa sesi sebut harga
* [symbol_info_integer](./symbol_info_integer.md) - Dapatkan sifat integer simbol yang lain
* [symbol_info_double](./symbol_info_double.md) - Dapatkan sifat double simbol
