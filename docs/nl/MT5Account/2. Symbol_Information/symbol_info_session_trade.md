# Handelssessietijden van een symbool ophalen

> **Verzoek:** de begin- en eindtijden van de handelssessies voor een symbool ophalen.

**API-informatie:**

* **Low-level API:** `MT5Account.symbol_info_session_trade(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definitie:** `SymbolInfoSessionTrade` (gedefinieerd in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **Low-level client (gegenereerd):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Haal de begin- en eindtijden van de handelssessies voor een symbool op voor een specifieke dag van de week.
* **Waarom je het nodig hebt.** Weet wanneer je trades voor symbolen kunt plaatsen en begrijp het verschil tussen handelstijden en koerstijden.
* **Wanneer te gebruiken.** Gebruik het om te controleren wanneer handelen is toegestaan, de tijden voor het plaatsen van orders te valideren en geautomatiseerde handelsschema's te plannen.

---

## 🎯 Doel

Gebruik het om de handelssessieschema's op te vragen:

* Haal de uren van de handelssessies van een symbool op voor elke dag
* Controleer wanneer het plaatsen van orders is toegestaan
* Valideer de handelstijden ten opzichte van de koerstijden
* Plan geautomatiseerde handelsschema's
* Begrijp de pauzes tussen sessies
* Stem af op de markttijden

---

## 📚 Tutorial

Voor een gedetailleerde uitleg regel voor regel met voorbeelden, zie:
**-> [symbol_info_session_trade - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## Methodehandtekening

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

**Verzoekbericht:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Antwoordbericht:**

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

**Retourwaarde:** De methode geeft een `SymbolInfoSessionTradeData`-object terug met de Timestamp-velden `from` en `to`.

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

# Handelssessie van maandag ophalen
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Handelstijden: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 Opmerkingen en tips

* **Automatische herverbinding:** Ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Standaard timeout:** Als `deadline` `None` is, wacht de methode voor onbepaalde tijd (of totdat de server-timeout verstrijkt).
* **Timestamp-formaat:** De velden `from` en `to` zijn `google.protobuf.Timestamp`-objecten met de attributen `seconds` en `nanos`.
* **Interpretatie van de tijd:** De tijden vertegenwoordigen seconden vanaf middernacht (00:00) voor de opgegeven dag.
* **Sessie-index:** De meeste symbolen hebben één hoofdsessie (index 0). Sommige kunnen meerdere sessies hebben (lunchpauzes, enz.).
* **Meerdere sessies:** Als een symbool meerdere handelssessies per dag heeft, gebruik dan verschillende session_index-waarden (0, 1, 2...).
* **Tijdzone:** De tijden zijn in de tijdzone van de broker-server, niet in UTC.
* **Geen sessie:** Als een sessie niet bestaat, kan de methode een fout of nul-tijdstempels teruggeven.
* **Handels- versus koerssessies:** Handelssessies (wanneer orders kunnen worden geplaatst) kunnen verschillen van koerssessies (wanneer prijzen worden bijgewerkt). Gebruik beide methoden om het volledige marktschema te begrijpen.

---

## 🔗 Gebruiksvoorbeelden

### 1) De handelssessie van maandag ophalen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Handelssessie van maandag ophalen
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Handelssessie van maandag:")
print(f"  Van: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Tot: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Alle wekelijkse handelssessies ophalen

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

print("Handelssessies van EURUSD:")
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
        print(f"  {day_name:10s} Geen sessie")
```

### 3) Handels- en koerssessies vergelijken

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Handelssessie ophalen
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Koerssessie ophalen
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"XAUUSD-sessies op maandag:")
print(f"  Handel: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Koers: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  Handels- en koerssessies verschillen!")
```

### 4) Controleren of handelen nu is toegestaan

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Controleert of handelen op het huidige moment is toegestaan"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Maandag=1 in datetime, maandag=1 in enum
    if day_of_week == 7:  # Zondag
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Huidige tijd in seconden vanaf middernacht
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # Controleren of binnen de handelssessie
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Gebruik
if await is_trading_allowed(account, "EURUSD"):
    print("Handelen is TOEGESTAAN")
else:
    print("Handelen is GESLOTEN")
```

### 5) Alle sessies voor een dag ophalen (meerdere sessies)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Haalt alle handelssessies op voor een symbool op een specifieke dag"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Maximaal 10 sessies
        try:
            session = await account.symbol_info_session_trade(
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
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"{len(sessions)} handelssessie(s) gevonden:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Sessie {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) Een sessie ophalen met timeout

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
    print(f"Sessie succesvol opgehaald")
except Exception as e:
    print(f"Timeout of fout: {e}")
```

---

## 📚 Zie ook

* [symbol_info_session_quote](./symbol_info_session_quote.md) - Koerssessietijden ophalen
* [symbol_info_integer](./symbol_info_integer.md) - Andere geheel getal-eigenschappen van het symbool ophalen
* [symbol_info_double](./symbol_info_double.md) - Double-eigenschappen van het symbool ophalen
