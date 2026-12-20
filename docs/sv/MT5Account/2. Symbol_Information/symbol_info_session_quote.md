# Hämta tider för noteringssession för symbol

> **Begäran:** hämta start- och sluttider för noteringssession för en symbol.

**API-information:**

* **Low-level API:** `MT5Account.symbol_info_session_quote(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolInfoSessionQuote` (definierad i `mt5-term-api-market-info.proto`)

### RPC

* **Tjänst:** `mt5_term_api.MarketInfo`
* **Metod:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **Lågnivåklient (genererad):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta start- och sluttider för noteringssession för en symbol på en specifik veckodag.
* **Varför du behöver det.** Få reda på när du kan ta emot prisnoteringar för symboler och förstå marknadstiderna.
* **När du använder det.** Använd för att kontrollera en symbols noteringstillgänglighet, planera scheman för automatiserad handel och validera marknadens öppningstider.

---

## 🎯 Syfte

Använd den för att fråga efter scheman för noteringssessioner:

* Hämta en symbols noteringssessionstider för varje dag
* Kontrollera när prisuppdateringar är tillgängliga
* Validera marknadens öppnings-/stängningstider
* Planera scheman för noteringsövervakning
* Förstå sessionspauser
* Samordna med handelssessioner

---

## 📚 Tutorial

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [symbol_info_session_quote - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## Metodsignatur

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

**Begäranmeddelande:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter       | Typ                       | Beskrivning                  |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (obligatorisk)      | Symbolnamn                   |
| `day_of_week`   | `DayOfWeek` (enum)        | Veckodag (SUNDAY, MONDAY, osv.) |
| `session_index` | `int` (obligatorisk)      | Sessionsindex (vanligtvis 0 för huvudsession) |
| `deadline`    | `datetime` (valfri)     | Deadline för gRPC-anropet (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (valfri) | Händelse för att avbryta operationen |

---

## ⬆️ Utdata

| Field   | Type        | Python Type | Beskrivning           |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Sessionens starttid (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Sessionens sluttid (google.protobuf.Timestamp)   |

**Returvärde:** metoden returnerar ett `SymbolInfoSessionQuoteData`-objekt med Timestamp-fälten `from` och `to`.

---

## 🧱 Relaterade enums (från proto)

> **Obs!** I Python-kod använder du konstanterna direkt från market_info-modulen.

### `DayOfWeek`

Definierad i `mt5-term-api-market-info.proto`.

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SUNDAY` | 0 | Söndag |
| `MONDAY` | 1 | Måndag |
| `TUESDAY` | 2 | Tisdag |
| `WEDNESDAY` | 3 | Onsdag |
| `THURSDAY` | 4 | Torsdag |
| `FRIDAY` | 5 | Fredag |
| `SATURDAY` | 6 | Lördag |

**Användning i Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hämta noteringssession för måndag
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Från: {getattr(session, 'from').seconds}s, Till: {session.to.seconds}s")
```

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** Inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Standard-timeout:** Om `deadline` är `None` väntar metoden på obestämd tid (eller tills serverns timeout inträffar).
* **Timestamp-format:** Fälten `from` och `to` är `google.protobuf.Timestamp`-objekt med attributen `seconds` och `nanos`.
* **Tidstolkning:** Tiderna representerar sekunder från midnatt (00:00) för den angivna dagen.
* **Sessionsindex:** De flesta symboler har en huvudsession (index 0). Vissa kan ha flera sessioner (lunchpauser, osv.).
* **Flera sessioner:** Om en symbol har flera noteringssessioner per dag, använd olika session_index-värden (0, 1, 2...).
* **Tidszon:** Tiderna anges i brokerns servertidszon, inte UTC.
* **Ingen session:** Om en session inte finns kan metoden returnera ett fel eller nolltidsstämplar.

---

## 🔗 Användningsexempel

### 1) Hämta noteringssession för måndag

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hämta noteringssession för måndag
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Noteringssession för måndag:")
print(f"  Från: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Till: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Hämta alla veckans noteringssessioner

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Söndag",
    market_info_pb2.MONDAY: "Måndag",
    market_info_pb2.TUESDAY: "Tisdag",
    market_info_pb2.WEDNESDAY: "Onsdag",
    market_info_pb2.THURSDAY: "Torsdag",
    market_info_pb2.FRIDAY: "Fredag",
    market_info_pb2.SATURDAY: "Lördag"
}

print("Noteringssessioner för EURUSD:")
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
        print(f"  {day_name:10s} Ingen session")
```

### 3) Konvertera timestamp till läsbar tid

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """Konvertera protobuf Timestamp till datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# Hämta sessionen
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Konvertera till time-objekt
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Noteringssession: {from_time} - {to_time}")
# Utdata: Noteringssession: 00:00:00 - 23:59:59
```

### 4) Kontrollera om en symbol har en noteringssession en specifik dag

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """Kontrollera om symbolen har en noteringssession den angivna dagen"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Kontrollera om sessionen har giltiga tider (inte noll)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# Användning
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD har noteringar på lördag")
else:
    print("EURUSD har INGA noteringar på lördag")
```

### 5) Hämta en session med timeout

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
    print(f"Sessionen hämtades utan problem")
except Exception as e:
    print(f"Timeout eller fel: {e}")
```

### 6) Kontrollera om det finns flera sessioner (lunchpauser)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """Hämta alla noteringssessioner för en symbol en specifik dag"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Max 10 sessioner
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Kontrollera om sessionen är giltig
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

# Användning
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Hittade {len(sessions)} noteringssession(er):")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 Se även

* [symbol_info_session_trade](./symbol_info_session_trade.md) - Hämta tider för handelssession
* [symbol_info_integer](./symbol_info_integer.md) - Hämta andra integer-egenskaper för symbolen
* [symbol_info_double](./symbol_info_double.md) - Hämta symbolens double-egenskaper
