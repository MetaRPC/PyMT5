# Hente tider for kurssesjon for symbol

> **Forespørsel:** hent start- og sluttid for kurssesjon for symbolet.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.symbol_info_session_quote(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definisjon:** `SymbolInfoSessionQuote` (definert i `mt5-term-api-market-info.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **Lavnivåklient (generert):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent start- og sluttid for kurssesjon for et symbol på en bestemt ukedag.
* **Hvorfor du trenger det.** Vit når du kan motta priskurser for symboler, og forstå markedstidene.
* **Når du bruker den.** Bruk den til å sjekke kurstilgjengelighet, planlegge automatiserte handelsplaner og validere åpningstider.

---

## 🎯 Formål

Bruk den til å spørre om timeplaner for kurssesjon:

* Hent kurssesjonstimer for symbolet for hver dag
* Sjekk når prisoppdateringer er tilgjengelige
* Valider åpnings- og stengetider
* Planlegg overvåking av kurser
* Forstå sesjonspauser
* Koordiner med handelsøkter

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [symbol_info_session_quote - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## Metodesignatur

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

**Forespørselsmelding:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Svarsmelding:**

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

**Returverdi:** Metoden returnerer et `SymbolInfoSessionQuoteData`-objekt med Timestamp-feltene `from` og `to`.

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

# Hent kurssesjon for mandag
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Fra: {getattr(session, 'from').seconds}s, Til: {session.to.seconds}s")
```

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Standard tidsavbrudd:** Hvis `deadline` er `None`, venter metoden uten tidsgrense (eller til serverens tidsavbrudd).
* **Tidsstempelformat:** Feltene `from` og `to` er `google.protobuf.Timestamp`-objekter med attributtene `seconds` og `nanos`.
* **Tolkning av tid:** Tidene er sekunder fra midnatt (00:00) for den angitte dagen.
* **Sesjonsindeks:** De fleste symboler har én hovedsesjon (indeks 0). Noen kan ha flere sesjoner (lunsjpauser osv.).
* **Flere sesjoner:** Hvis et symbol har flere kurssesjoner per dag, bruker du ulike session_index-verdier (0, 1, 2...).
* **Tidssone:** Tidene er i brokerens servertidssone, ikke UTC.
* **Ingen sesjon:** Hvis en sesjon ikke finnes, kan metoden returnere feil eller null-tidsstempler.

---

## 🔗 Brukseksempler

### 1) Hent kurssesjon for mandag

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent kurssesjon for mandag
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Kurssesjon mandag:")
print(f"  Fra: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}t:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Til: {session.to.seconds}s ({session.to.seconds // 3600}t:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Hent alle ukentlige kurssesjoner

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

print("EURUSD kurssesjoner:")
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
        print(f"  {day_name:10s} Ingen sesjon")
```

### 3) Konverter tidsstempel til lesbar tid

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """Konverter protobuf Timestamp til datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# Hent sesjon
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Konverter til time-objekter
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Kurssesjon: {from_time} - {to_time}")
# Utdata: Kurssesjon: 00:00:00 - 23:59:59
```

### 4) Sjekk om symbolet har kurssesjon på en bestemt dag

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """Sjekk om symbolet har kurssesjon på angitt dag"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Sjekk om sesjonen har gyldige tider (ikke null)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# Bruk
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD har kurser på lørdag")
else:
    print("EURUSD har INGEN kurser på lørdag")
```

### 5) Hent sesjon med tidsavbrudd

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
    print(f"Sesjon hentet")
except Exception as e:
    print(f"Tidsavbrudd eller feil: {e}")
```

### 6) Sjekk flere sesjoner (lunsjpauser)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """Hent alle kurssesjoner for et symbol på en bestemt dag"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Maks 10 sesjoner
        try:
            session = await account.symbol_info_session_quote(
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
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Fant {len(sessions)} kurssesjon(er):")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Sesjon {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 Se også

* [symbol_info_session_trade](./symbol_info_session_trade.md) - Hent tider for handelsøkt
* [symbol_info_integer](./symbol_info_integer.md) - Hent andre heltallsegenskaper for symbolet
* [symbol_info_double](./symbol_info_double.md) - Hent double-egenskaper for symbolet
