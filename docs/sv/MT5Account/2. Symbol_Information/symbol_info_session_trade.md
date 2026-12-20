# Hämta tider för handelssession för symbol

> **Begäran:** hämta start- och sluttider för handelssession för en symbol.

**API-information:**

* **Low-level API:** `MT5Account.symbol_info_session_trade(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolInfoSessionTrade` (definierad i `mt5-term-api-market-info.proto`)

### RPC

* **Tjänst:** `mt5_term_api.MarketInfo`
* **Metod:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **Lågnivåklient (genererad):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta start- och sluttider för handelssession för en symbol på en specifik veckodag.
* **Varför du behöver det.** Få reda på när du kan lägga affärer för symboler och förstå skillnaden mellan handelstider och noteringstider.
* **När du använder det.** Använd för att kontrollera när handel är tillåten, validera tider för orderläggning och planera scheman för automatiserad handel.

---

## 🎯 Syfte

Använd den för att fråga efter scheman för handelssessioner:

* Hämta en symbols handelssessionstider för varje dag
* Kontrollera när orderläggning är tillåten
* Validera handelstider kontra noteringstider
* Planera scheman för automatiserad handel
* Förstå sessionspauser
* Samordna med marknadstiderna

---

## 📚 Tutorial

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [symbol_info_session_trade - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## Metodsignatur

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

**Begäranmeddelande:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Svarsmeddelande:**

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

**Returvärde:** metoden returnerar ett `SymbolInfoSessionTradeData`-objekt med Timestamp-fälten `from` och `to`.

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

# Hämta handelssession för måndag
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Handelstider: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** Inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Standard-timeout:** Om `deadline` är `None` väntar metoden på obestämd tid (eller tills serverns timeout inträffar).
* **Timestamp-format:** Fälten `from` och `to` är `google.protobuf.Timestamp`-objekt med attributen `seconds` och `nanos`.
* **Tidstolkning:** Tiderna representerar sekunder från midnatt (00:00) för den angivna dagen.
* **Sessionsindex:** De flesta symboler har en huvudsession (index 0). Vissa kan ha flera sessioner (lunchpauser, osv.).
* **Flera sessioner:** Om en symbol har flera handelssessioner per dag, använd olika session_index-värden (0, 1, 2...).
* **Tidszon:** Tiderna anges i brokerns servertidszon, inte UTC.
* **Ingen session:** Om en session inte finns kan metoden returnera ett fel eller nolltidsstämplar.
* **Handels- kontra noteringssessioner:** Handelssessioner (när order kan läggas) kan skilja sig från noteringssessioner (när priser uppdateras). Använd båda metoderna för att förstå hela marknadsschemat.

---

## 🔗 Användningsexempel

### 1) Hämta handelssession för måndag

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hämta handelssession för måndag
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Handelssession för måndag:")
print(f"  Från: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Till: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Hämta alla veckans handelssessioner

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

print("Handelssessioner för EURUSD:")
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
        print(f"  {day_name:10s} Ingen session")
```

### 3) Jämför handels- och noteringssessioner

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hämta handelssession
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Hämta noteringssession
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"XAUUSD-sessioner för måndag:")
print(f"  Handel: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Notering: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  Handels- och noteringssessionerna skiljer sig åt!")
```

### 4) Kontrollera om handel är tillåten just nu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Kontrollera om handel är tillåten vid aktuell tidpunkt"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Monday=1 i datetime, Monday=1 i enum
    if day_of_week == 7:  # Söndag
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Aktuell tid i sekunder från midnatt
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # Kontrollera om vi är inom handelssessionen
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Användning
if await is_trading_allowed(account, "EURUSD"):
    print("Handel är TILLÅTEN")
else:
    print("Handel är STÄNGD")
```

### 5) Hämta alla sessioner för en dag (flera sessioner)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Hämta alla handelssessioner för en symbol en specifik dag"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Max 10 sessioner
        try:
            session = await account.symbol_info_session_trade(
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
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Hittade {len(sessions)} handelssession(er):")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) Hämta en session med timeout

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
    print(f"Sessionen hämtades utan problem")
except Exception as e:
    print(f"Timeout eller fel: {e}")
```

---

## 📚 Se även

* [symbol_info_session_quote](./symbol_info_session_quote.md) - Hämta tider för noteringssession
* [symbol_info_integer](./symbol_info_integer.md) - Hämta andra integer-egenskaper för symbolen
* [symbol_info_double](./symbol_info_double.md) - Hämta symbolens double-egenskaper
