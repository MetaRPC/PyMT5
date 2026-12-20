# Szimbólum árjegyzési (quote) session időpontjai

> **Kérés:** egy szimbólum árjegyzési session kezdő és záró idejének lekérése.

**API információk:**

* **Alacsony szintű API:** `MT5Account.symbol_info_session_quote(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.MarketInfo`
* **Proto definíció:** `SymbolInfoSessionQuote` (definiálva: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **Alacsony szintű kliens (generált):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Egy szimbólum árjegyzési session kezdő és záró ideje egy adott hét napján.
* **Miért kell.** Tudni, mikor kapsz árajánlatot, és megérteni a piaci nyitvatartást.
* **Mikor használd.** Árjegyzés elérhetőségének ellenőrzéséhez, automatizált ütemezésekhez, piacnyitás validálásához.

---

## 🎯 Cél

Árjegyzési session ütemezések lekérdezésére:

* Árjegyzési órák naponta
* Mikor érkeznek árfrissítések
* Piacnyitás/zárás időpontok validálása
* Ármonitorozási ütemezések tervezése
* Session szünetek megértése
* Összehangolás a kereskedési sessionökkel

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [symbol_info_session_quote – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## Metódus szignatúra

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

**Kérés üzenet:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Válasz üzenet:**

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

## 🔽 Bemenet

| Paraméter       | Típus                      | Leírás                  |
| --------------- | -------------------------- | ----------------------- |
| `symbol`        | `str` (kötelező)           | Szimbólumnév            |
| `day_of_week`   | `DayOfWeek` (enum)         | Hét napja (SUNDAY, MONDAY stb.) |
| `session_index` | `int` (kötelező)           | Session index (általában 0 a fő sessionhöz) |
| `deadline`    | `datetime` (opcionális)     | A gRPC hívás határideje (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény |

---

## ⬆️ Kimenet

| Mező   | Típus        | Python típus | Leírás           |
| ------ | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Session kezdete (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Session vége (google.protobuf.Timestamp)   |

**Visszatérési érték:** A metódus `SymbolInfoSessionQuoteData` objektumot ad vissza `from` és `to` Timestamp mezőkkel.

---

## 🧱 Kapcsolódó enumok (a proto-ból)

> **Megjegyzés:** Pythonban közvetlenül a market_info modul konstansait használd.

### `DayOfWeek`

Definiálva: `mt5-term-api-market-info.proto`.

| Konstans | Érték | Leírás |
|----------|-------|--------|
| `SUNDAY` | 0 | Vasárnap |
| `MONDAY` | 1 | Hétfő |
| `TUESDAY` | 2 | Kedd |
| `WEDNESDAY` | 3 | Szerda |
| `THURSDAY` | 4 | Csütörtök |
| `FRIDAY` | 5 | Péntek |
| `SATURDAY` | 6 | Szombat |

**Használat Pythonban:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hétfői quote session
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"From: {getattr(session, 'from').seconds}s, To: {session.to.seconds}s")
```

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** Beépített védelem átmeneti gRPC hibák ellen, automatikus újracsatlakozással az `execute_with_reconnect` révén.
* **Alap timeout:** Ha a `deadline` `None`, a metódus határozatlan ideig vár (vagy a szerver timeoutjáig).
* **Timestamp formátum:** A `from` és `to` mezők `google.protobuf.Timestamp` objektumok `seconds` és `nanos` attribútumokkal.
* **Idő értelmezése:** Az időpontok éjféltől (00:00) számított másodpercek az adott napon.
* **Session index:** A legtöbb szimbólumnak egy fő sessionje van (index 0). Néhánynak több (ebédidő szünet stb.).
* **Több session:** Ha naponta több quote session van, különböző session_index értékeket használj (0, 1, 2…).
* **Időzóna:** Az időpontok a bróker szerver időzónájában vannak, nem UTC-ben.
* **Nincs session:** Ha nem létezik session, a metódus hibát vagy nulla timestampet adhat vissza.

---

## 🔗 Használati példák

### 1) Hétfői quote session

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hétfői quote session
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Hétfői quote session:")
print(f"  From: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  To: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Heti quote sessionök

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Vasárnap",
    market_info_pb2.MONDAY: "Hétfő",
    market_info_pb2.TUESDAY: "Kedd",
    market_info_pb2.WEDNESDAY: "Szerda",
    market_info_pb2.THURSDAY: "Csütörtök",
    market_info_pb2.FRIDAY: "Péntek",
    market_info_pb2.SATURDAY: "Szombat"
}

print("EURUSD quote sessionök:")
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
        print(f"  {day_name:10s} Nincs session")
```

### 3) Timestamp olvasható időre

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """Protobuf Timestamp → datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# Session lekérése
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Idő objektumokká alakítás
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Quote session: {from_time} - {to_time}")
# Output: Quote session: 00:00:00 - 23:59:59
```

### 4) Van-e quote session adott napon

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """Van-e quote session a megadott napon"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Érvényes időpontok (nem nulla)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# Használat
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD-n van árjegyzés szombaton")
else:
    print("EURUSD-n NINCS árjegyzés szombaton")
```

### 5) Session timeouttal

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
    print(f"Session sikeresen lekérve")
except Exception as e:
    print(f"Timeout vagy hiba: {e}")
```

### 6) Több session (ebédidő szünet)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """Összes quote session egy napon"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Max 10 session
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Érvényes session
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

# Használat
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"{len(sessions)} quote session találva:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 Lásd még

* [symbol_info_session_trade](./symbol_info_session_trade.md) – kereskedési session időpontok
* [symbol_info_integer](./symbol_info_integer.md) – egyéb egész szimbólumtulajdonságok
* [symbol_info_double](./symbol_info_double.md) – double szimbólumtulajdonságok