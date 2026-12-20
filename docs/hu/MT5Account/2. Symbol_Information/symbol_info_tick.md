# Szimbólum aktuális tickje

> **Kérés:** egy szimbólum aktuális tick adatai (bid, ask, last, volume, idő).

**API információk:**

* **Alacsony szintű API:** `MT5Account.symbol_info_tick(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.MarketInfo`
* **Proto definíció:** `SymbolInfoTick` (definiálva: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Alacsony szintű kliens (generált):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Egy szimbólum legfrissebb tick pillanatképe bid/ask árakkal, volumennel és időbélyegekkel.
* **Miért kell.** Valós idejű áradat idézetekhez, spread számításhoz, frissesség-ellenőrzéshez kereskedés előtt.
* **Mikor használd.** Egyszeri tick lekérdezéshez. Folyamatos frissítéshez a streaming `on_symbol_tick()` metódus.

---

## 🎯 Cél

Aktuális piaci adatok lekérésére:

* Élő bid/ask megjelenítése UI-ban
* Aktuális spread számítása
* Árjegyzés frissességének ellenőrzése (tick kora)
* Utolsó ügylet ára és volumen
* Piaci adat validálása megbízás előtt
* Tick időbélyegek latency monitorozásához

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [symbol_info_tick – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Metódus szignatúra

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Kérés üzenet:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Válasz üzenet:**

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

## 🔽 Bemenet

| Paraméter   | Típus                    | Leírás          |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (kötelező)        | Szimbólumnév          |
| `deadline`    | `datetime` (opcionális)             | A gRPC hívás határideje (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény |

---

## ⬆️ Kimenet

| Mező         | Típus     | Python típus | Leírás                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Tick idő, Unix időbélyeg a bróker szerver időzónájában (másodperc)           |
| `time_utc`    | `int64`  | `int`       | `time` UTC-ben kifejezve (ugyanaz az pillanat)    |
| `bid`         | `double` | `float`     | Aktuális legjobb bid ár                           |
| `ask`         | `double` | `float`     | Aktuális legjobb ask ár                           |
| `last`        | `double` | `float`     | Utolsó ügylet ára (ha van)                  |
| `volume`      | `uint64` | `int`       | Tick volumen (tick szám)                    |
| `time_msc`    | `int64`  | `int`       | Tick idő a bróker szerver időzónájában (milliszekundum)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` UTC-ben (ugyanaz az pillanat)|
| `flags`       | `uint32` | `int`       | Tick flag bitmaszk (MT5 tick flagok)              |
| `volume_real` | `double` | `float`     | Valós volumen (ha a bróker adja)              |

**Visszatérési érték:** A metódus `MrpcMqlTick` objektumot ad vissza az összes tick mezővel.

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** Beépített védelem átmeneti gRPC hibák ellen az `execute_with_reconnect` révén.
* **Alap timeout:** Ha a `deadline` `None`, a metódus határozatlan ideig vár (vagy a szerver timeoutjáig).
* **Szimbólum szinkron:** Érvényes adathoz a szimbólumnak kiválasztva és szinkronban kell lennie. Ha bid/ask nulla, előbb `symbol_select()` és `symbol_is_synchronized()`.
* **Idő mezők:** `time` (mp) és `time_msc` (ms) Unix időbélyeg a bróker szerver időzónában. UTC-hez: `time_utc` / `time_msc_utc`.
* **Spread számítás:** Spread = `ask - bid`. Középár = `(ask + bid) / 2`.
* **Volumen mezők:** `volume` tick szám (uint64), `volume_real` tényleges forgalom (double).
* **Flags mező:** Bitmaszk (bid/ask/last/volume változás jelzése).
* **Frissesség:** Hasonlítsd össze `time`-ot az aktuális idővel elavult adat észlelésére.
* **Nulla értékek:** Ha minden nulla, a szimbólum lehet nincs szinkronban vagy nincs kiválasztva.

---

## 🔗 Használati példák

### 1) Aktuális bid/ask és spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get current tick
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Symbol: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Mid: {(tick.bid + tick.ask) / 2}")
```

### 2) Ellenőrzés: tick frissessége

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Get tick and check age
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Tick age: {age_seconds} seconds")

    if age_seconds > 5:
        print("Warning: Tick data may be stale!")
    else:
        print("Tick data is fresh")
else:
    print("No tick time available")
```

### 3) Szimbólum szinkronizálása tick előtt

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Check if symbol is synchronized
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Symbol {symbol} not synchronized, selecting...")

    # Select symbol
    await account.symbol_select(symbol, True)

    # Wait for synchronization
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Synchronized: {sync_status.is_synchronized}")

# Now get tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) Volumenadatok megjelenítése

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get tick with volume data
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Volume Information:")
print(f"  Tick volume (count): {tick.volume}")
print(f"  Real volume: {tick.volume_real}")
print(f"  Last trade price: {tick.last}")
```

### 5) Időbélyegek olvasható formátumba

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Get tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Convert timestamps
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Tick time: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Tick time (ms): {time_msc_dt.isoformat()}")
    print(f"Milliseconds precision: {tick.time_msc_utc % 1000}ms")
```

### 6) Tick timeouttal

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Create cancellation event
cancel_event = asyncio.Event()

# Set deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick retrieved: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout or error: {e}")
```

### 7) Validálás: tick adat kereskedés előtt

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Validate that tick data is fresh and valid for trading"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Check bid/ask are non-zero
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Invalid prices: bid={tick.bid}, ask={tick.ask}")
            return False

        # Check spread is reasonable (not zero, not too wide)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Invalid spread: {spread}")
            return False

        # Check tick freshness (less than 10 seconds old)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick too old: {age} seconds")
                return False

        print(f"Tick validation passed")
        return True

    except Exception as e:
        print(f"Validation error: {e}")
        return False

# Usage
if await validate_tick(account, "EURUSD"):
    print("Ready to place order")
else:
    print("Tick validation failed, cannot trade")
```

---

## 📚 Lásd még

* [symbol_is_synchronized](./symbol_is_synchronized.md) – szimbólum szinkron állapot
* [symbol_select](./symbol_select.md) – szimbólum a Market Watch-ban
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) – valós idejű tick frissítések
* [symbol_info_double](./symbol_info_double.md) - Get symbol double properties
