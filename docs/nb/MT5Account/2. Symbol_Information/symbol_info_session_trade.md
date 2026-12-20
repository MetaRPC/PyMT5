# Hente tider for handelsøkt for symbol

> **Forespørsel:** hent start- og sluttid for handelsøkt for symbolet.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.symbol_info_session_trade(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definisjon:** `SymbolInfoSessionTrade` (definert i `mt5-term-api-market-info.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **Lavnivåklient (generert):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent start- og sluttid for handelsøkt for et symbol på en bestemt ukedag.
* **Hvorfor du trenger det.** Vit når du kan plassere handler for symboler, og forstå handelstider mot kurstider.
* **Når du bruker den.** Bruk den til å sjekke når handel er tillatt, validere tidspunkt for ordrelegging og planlegge automatiserte handelsplaner.

---

## 🎯 Formål

Bruk den til å spørre om timeplaner for handelsøkt:

* Hent handelsøktstimer for symbolet for hver dag
* Sjekk når ordrelegging er tillatt
* Valider handelstider mot kurstider
* Planlegg automatiserte handelsplaner
* Forstå sesjonspauser
* Koordiner med markedstidene

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [symbol_info_session_trade - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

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

**Forespørselsmelding:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Svarsmelding:**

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

## 🔽 Inndata

| Parameter       | Type                      | Beskrivelse                  |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (påkrevd)           | Symbolnavn                   |
| `day_of_week`   | `DayOfWeek` (enum)        | Ukedag (SUNDAY, MONDAY osv.) |
| `session_index` | `int` (påkrevd)           | Sesjonsindeks (vanligvis 0 for hovedsesjonen) |
| `deadline`    | `datetime` (valgfri)     | Deadline for gRPC-kallet (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen |

---

## ⬆️ Utdata

| Felt    | Type        | Python-type | Beskrivelse           |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Starttid for sesjonen (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Sluttid for sesjonen (google.protobuf.Timestamp)   |

**Returverdi:** Metoden returnerer et `SymbolInfoSessionTradeData`-objekt med Timestamp-feltene `from` og `to`.

---

## 🧱 Relaterte enum (fra proto)

> **Merknad:** I Python-kode bruker du konstanter direkte fra market_info-modulen.

### `DayOfWeek`

Definert i `mt5-term-api-market-info.proto`.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SUNDAY` | 0 | Søndag |
| `MONDAY` | 1 | Mandag |
| `TUESDAY` | 2 | Tirsdag |
| `WEDNESDAY` | 3 | Onsdag |
| `THURSDAY` | 4 | Torsdag |
| `FRIDAY` | 5 | Fredag |
| `SATURDAY` | 6 | Lørdag |

**Bruk i Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent handelsøkt for mandag
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Handelstider: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Standard tidsavbrudd:** Hvis `deadline` er `None`, venter metoden uten tidsgrense (eller til serverens tidsavbrudd).
* **Tidsstempelformat:** Feltene `from` og `to` er `google.protobuf.Timestamp`-objekter med attributtene `seconds` og `nanos`.
* **Tolkning av tid:** Tidene er sekunder fra midnatt (00:00) for den angitte dagen.
* **Sesjonsindeks:** De fleste symboler har én hovedsesjon (indeks 0). Noen kan ha flere sesjoner (lunsjpauser osv.).
* **Flere sesjoner:** Hvis et symbol har flere handelsøkter per dag, bruker du ulike session_index-verdier (0, 1, 2...).
* **Tidssone:** Tidene er i brokerens servertidssone, ikke UTC.
* **Ingen sesjon:** Hvis en sesjon ikke finnes, kan metoden returnere feil eller null-tidsstempler.
* **Handelsøkt mot kurssesjon:** Handelsøkter (når ordre kan plasseres) kan avvike fra kurssesjoner (når priser oppdateres). Bruk begge metodene for å forstå hele markedsplanen.

---

## 🔗 Brukseksempler

### 1) Hent handelsøkt for mandag

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent handelsøkt for mandag
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Handelsøkt mandag:")
print(f"  Fra: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}t:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Til: {session.to.seconds}s ({session.to.seconds // 3600}t:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Hent alle ukentlige handelsøkter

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

print("EURUSD handelsøkter:")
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
        print(f"  {day_name:10s} Ingen sesjon")
```

### 3) Sammenlign handelsøkt mot kurssesjon

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent handelsøkt
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Hent kurssesjon
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"XAUUSD sesjoner mandag:")
print(f"  Handel: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Kurs: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  Handelsøkt og kurssesjon avviker!")
```

### 4) Sjekk om handel er tillatt nå

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Sjekk om handel er tillatt på gjeldende tidspunkt"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Mandag=1 i datetime, Mandag=1 i enum
    if day_of_week == 7:  # Søndag
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Gjeldende tid i sekunder fra midnatt
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # Sjekk om vi er innenfor handelsøkten
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Bruk
if await is_trading_allowed(account, "EURUSD"):
    print("Handel er TILLATT")
else:
    print("Handel er STENGT")
```

### 5) Hent alle sesjoner for en dag (flere sesjoner)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Hent alle handelsøkter for et symbol på en bestemt dag"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Maks 10 sesjoner
        try:
            session = await account.symbol_info_session_trade(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Sjekk om sesjonen er gyldig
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

# Bruk
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Fant {len(sessions)} handelsøkt(er):")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Sesjon {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) Hent sesjon med tidsavbrudd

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
    print(f"Sesjon hentet")
except Exception as e:
    print(f"Tidsavbrudd eller feil: {e}")
```

---

## 📚 Se også

* [symbol_info_session_quote](./symbol_info_session_quote.md) - Hent tider for kurssesjon
* [symbol_info_integer](./symbol_info_integer.md) - Hent andre heltallsegenskaper for symbolet
* [symbol_info_double](./symbol_info_double.md) - Hent double-egenskaper for symbolet
