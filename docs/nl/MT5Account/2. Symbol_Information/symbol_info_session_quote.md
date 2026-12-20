# Koerssessietijden van een symbool ophalen

> **Verzoek:** de begin- en eindtijden van de koerssessies voor een symbool ophalen.

**API-informatie:**

* **Low-level API:** `MT5Account.symbol_info_session_quote(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definitie:** `SymbolInfoSessionQuote` (gedefinieerd in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **Low-level client (gegenereerd):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Haal de begin- en eindtijden van de koerssessies voor een symbool op voor een specifieke dag van de week.
* **Waarom je het nodig hebt.** Weet wanneer je koersen voor symbolen kunt ontvangen en begrijp de markttijden.
* **Wanneer te gebruiken.** Gebruik het om de beschikbaarheid van koersen te controleren, geautomatiseerde handelsschema's te plannen en de openingstijden van de markt te valideren.

---

## 🎯 Doel

Gebruik het om de koerssessieschema's op te vragen:

* Haal de uren van de koerssessies van een symbool op voor elke dag
* Controleer wanneer prijsupdates beschikbaar zijn
* Valideer de openings-/sluitingstijden van de markt
* Plan schema's voor koersbewaking
* Begrijp de pauzes tussen sessies
* Stem af op de handelssessies

---

## 📚 Tutorial

Voor een gedetailleerde uitleg regel voor regel met voorbeelden, zie:
**-> [symbol_info_session_quote - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## Methodehandtekening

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

**Verzoekbericht:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter       | Type                      | Beschrijving                 |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (vereist)           | Symboolnaam                  |
| `day_of_week`   | `DayOfWeek` (enum)        | Dag van de week (SUNDAY, MONDAY, enz.) |
| `session_index` | `int` (vereist)           | Sessie-index (meestal 0 voor de hoofdsessie) |
| `deadline`    | `datetime` (optioneel)     | Deadline voor de gRPC-aanroep (UTC-datetime) |
| `cancellation_event` | `asyncio.Event` (optioneel) | Gebeurtenis om de operatie te annuleren |

---

## ⬆️ Uitvoer

| Veld    | Type        | Python-type | Beschrijving          |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Begintijd van de sessie (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Eindtijd van de sessie (google.protobuf.Timestamp)   |

**Retourwaarde:** De methode geeft een `SymbolInfoSessionQuoteData`-object terug met de Timestamp-velden `from` en `to`.

---

## 🧱 Gerelateerde enums (uit proto)

> **Opmerking:** Gebruik in Python-code de constanten rechtstreeks uit de market_info-module.

### `DayOfWeek`

Gedefinieerd in `mt5-term-api-market-info.proto`.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SUNDAY` | 0 | Zondag |
| `MONDAY` | 1 | Maandag |
| `TUESDAY` | 2 | Dinsdag |
| `WEDNESDAY` | 3 | Woensdag |
| `THURSDAY` | 4 | Donderdag |
| `FRIDAY` | 5 | Vrijdag |
| `SATURDAY` | 6 | Zaterdag |

**Gebruik in Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Koerssessie van maandag ophalen
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Van: {getattr(session, 'from').seconds}s, Tot: {session.to.seconds}s")
```

---

## 🧩 Opmerkingen en tips

* **Automatische herverbinding:** Ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Standaard timeout:** Als `deadline` `None` is, wacht de methode voor onbepaalde tijd (of totdat de server-timeout verstrijkt).
* **Timestamp-formaat:** De velden `from` en `to` zijn `google.protobuf.Timestamp`-objecten met de attributen `seconds` en `nanos`.
* **Interpretatie van de tijd:** De tijden vertegenwoordigen seconden vanaf middernacht (00:00) voor de opgegeven dag.
* **Sessie-index:** De meeste symbolen hebben één hoofdsessie (index 0). Sommige kunnen meerdere sessies hebben (lunchpauzes, enz.).
* **Meerdere sessies:** Als een symbool meerdere koerssessies per dag heeft, gebruik dan verschillende session_index-waarden (0, 1, 2...).
* **Tijdzone:** De tijden zijn in de tijdzone van de broker-server, niet in UTC.
* **Geen sessie:** Als een sessie niet bestaat, kan de methode een fout of nul-tijdstempels teruggeven.

---

## 🔗 Gebruiksvoorbeelden

### 1) De koerssessie van maandag ophalen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Koerssessie van maandag ophalen
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Koerssessie van maandag:")
print(f"  Van: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Tot: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Alle wekelijkse koerssessies ophalen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Zondag",
    market_info_pb2.MONDAY: "Maandag",
    market_info_pb2.TUESDAY: "Dinsdag",
    market_info_pb2.WEDNESDAY: "Woensdag",
    market_info_pb2.THURSDAY: "Donderdag",
    market_info_pb2.FRIDAY: "Vrijdag",
    market_info_pb2.SATURDAY: "Zaterdag"
}

print("Koerssessies van EURUSD:")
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
        print(f"  {day_name:10s} Geen sessie")
```

### 3) Een timestamp converteren naar een leesbare tijd

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """Converteert een protobuf-Timestamp naar datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# Sessie ophalen
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Converteren naar time-objecten
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Koerssessie: {from_time} - {to_time}")
# Uitvoer: Koerssessie: 00:00:00 - 23:59:59
```

### 4) Controleren of een symbool een koerssessie heeft op een specifieke dag

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """Controleert of het symbool een koerssessie heeft op de opgegeven dag"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Controleren of de sessie geldige tijden heeft (niet nul)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# Gebruik
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD heeft koersen op zaterdag")
else:
    print("EURUSD heeft GEEN koersen op zaterdag")
```

### 5) Een sessie ophalen met timeout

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
    print(f"Sessie succesvol opgehaald")
except Exception as e:
    print(f"Timeout of fout: {e}")
```

### 6) Controleren op meerdere sessies (lunchpauzes)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """Haalt alle koerssessies op voor een symbool op een specifieke dag"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Maximaal 10 sessies
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Controleren of de sessie geldig is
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

# Gebruik
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"{len(sessions)} koerssessie(s) gevonden:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Sessie {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 Zie ook

* [symbol_info_session_trade](./symbol_info_session_trade.md) - Handelssessietijden ophalen
* [symbol_info_integer](./symbol_info_integer.md) - Andere geheel getal-eigenschappen van het symbool ophalen
* [symbol_info_double](./symbol_info_double.md) - Double-eigenschappen van het symbool ophalen
