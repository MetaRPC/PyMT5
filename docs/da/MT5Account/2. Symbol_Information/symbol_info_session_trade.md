# Hent trade-session-tider for symbol

> **Anmodning:** hent start- og sluttider for trade-sessionen for et symbol.

**API-information:**

* **Low-level API:** `MT5Account.symbol_info_session_trade(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolInfoSessionTrade` (defineret i `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **Low-level-klient (genereret):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent start- og sluttider for trade-sessionen for et symbol på en bestemt ugedag.
* **Hvorfor du har brug for det.** Ved hvornår du kan placere handler for symboler, og forstå forskellen mellem handelstider og quote-tider.
* **Hvornår det skal bruges.** Brug det til at tjekke hvornår handel er tilladt, validere tidspunkter for ordreplacering og planlægge automatiserede handelsskemaer.

---

## 🎯 Formål

Brug det til at forespørge trade-session-skemaer:

* Hent symbolets trade-session-tider for hver dag
* Tjek hvornår ordreplacering er tilladt
* Validér handelstider vs quote-tider
* Planlæg automatiserede handelsskemaer
* Forstå session-pauser
* Koordinér med markedets åbningstider

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [symbol_info_session_trade - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## Metodesignatur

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

**Request message:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Reply message:**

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

| Parameter       | Type                      | Beskrivelse                  |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (påkrævet)          | Symbolnavn                   |
| `day_of_week`   | `DayOfWeek` (enum)        | Ugedag (SUNDAY, MONDAY osv.) |
| `session_index` | `int` (påkrævet)          | Session-indeks (normalt 0 for hovedsessionen) |
| `deadline`    | `datetime` (valgfri)     | Deadline for gRPC-kaldet (UTC-datetime) |
| `cancellation_event` | `asyncio.Event` (valgfri) | Event til at annullere operationen |

---

## ⬆️ Output

| Felt    | Type        | Python-type | Beskrivelse           |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Session-starttid (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Session-sluttid (google.protobuf.Timestamp)   |

**Returværdi:** Metoden returnerer et `SymbolInfoSessionTradeData`-objekt med Timestamp-felterne `from` og `to`.

---

## 🧱 Relaterede enums (fra proto)

> **Bemærk:** I Python-kode bruges constants direkte fra market_info-modulet.

### `DayOfWeek`

Defineret i `mt5-term-api-market-info.proto`.

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `SUNDAY` | 0 | Søndag |
| `MONDAY` | 1 | Mandag |
| `TUESDAY` | 2 | Tirsdag |
| `WEDNESDAY` | 3 | Onsdag |
| `THURSDAY` | 4 | Torsdag |
| `FRIDAY` | 5 | Fredag |
| `SATURDAY` | 6 | Lørdag |

**Brug i Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent trade-session for mandag
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Handelstider: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 Noter og tips

* **Automatisk genopkobling:** Indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Standard-timeout:** Hvis `deadline` er `None`, venter metoden i det uendelige (eller indtil server-timeout).
* **Timestamp-format:** Felterne `from` og `to` er `google.protobuf.Timestamp`-objekter med attributterne `seconds` og `nanos`.
* **Fortolkning af tid:** Tiderne repræsenterer sekunder fra midnat (00:00) for den angivne dag.
* **Session-indeks:** De fleste symboler har én hovedsession (indeks 0). Nogle kan have flere sessioner (frokostpauser osv.).
* **Flere sessioner:** Hvis et symbol har flere trade-sessioner pr. dag, bruges forskellige session_index-værdier (0, 1, 2...).
* **Tidszone:** Tiderne er i brokerens server-tidszone, ikke UTC.
* **Ingen session:** Hvis en session ikke findes, kan metoden returnere en fejl eller nul-tidsstempler.
* **Trade- vs quote-sessioner:** Trade-sessioner (hvor ordrer kan placeres) kan afvige fra quote-sessioner (hvor priserne opdateres). Brug begge metoder for at forstå det fulde markedsskema.

---

## 🔗 Eksempler på brug

### 1) Hent trade-session for mandag

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent trade-session for mandag
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Trade-session mandag:")
print(f"  Fra: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}t:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Til: {session.to.seconds}s ({session.to.seconds // 3600}t:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Hent alle ugens trade-sessioner

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Søndag",
    market_info_pb2.MONDAY: "Mandag",
    market_info_pb2.TUESDAY: "Tirsdag",
    market_info_pb2.WEDNESDAY: "Onsdag",
    market_info_pb2.THURSDAY: "Torsdag",
    market_info_pb2.FRIDAY: "Fredag",
    market_info_pb2.SATURDAY: "Lørdag"
}

print("EURUSD trade-sessioner:")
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

### 3) Sammenlign trade- vs quote-sessioner

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent trade-session
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Hent quote-session
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"XAUUSD-sessioner mandag:")
print(f"  Trade: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Quote: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  Trade- og quote-sessioner er forskellige!")
```

### 4) Tjek om handel er tilladt nu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Tjek om handel er tilladt på det aktuelle tidspunkt"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Mandag=1 i datetime, mandag=1 i enum
    if day_of_week == 7:  # Søndag
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Aktuel tid i sekunder fra midnat
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # Tjek om inden for handels-sessionen
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Brug
if await is_trading_allowed(account, "EURUSD"):
    print("Handel er TILLADT")
else:
    print("Handel er LUKKET")
```

### 5) Hent alle sessioner for en dag (flere sessioner)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Hent alle trade-sessioner for et symbol på en bestemt dag"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Maks. 10 sessioner
        try:
            session = await account.symbol_info_session_trade(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Tjek om sessionen er gyldig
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

# Brug
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Fandt {len(sessions)} trade-session(er):")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) Hent session med timeout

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
    print(f"Session hentet korrekt")
except Exception as e:
    print(f"Timeout eller fejl: {e}")
```

---

## 📚 Se også

* [symbol_info_session_quote](./symbol_info_session_quote.md) - Hent quote-session-tider
* [symbol_info_integer](./symbol_info_integer.md) - Hent andre integer-egenskaber for symbol
* [symbol_info_double](./symbol_info_double.md) - Hent double-egenskaber for symbol
