# Hente gjeldende tick for symbol

> **Forespørsel:** hent gjeldende tick-data for et symbol (bid, ask, last, volum, tid).

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.symbol_info_tick(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definisjon:** `SymbolInfoTick` (definert i `mt5-term-api-market-info.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Lavnivåklient (generert):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent siste tick-øyeblikksbilde for et symbol med bid/ask-priser, volum og tidsstempler.
* **Hvorfor du trenger det.** Hent prisdata i sanntid for kurser, spread-beregning og ferskhetssjekk før handel.
* **Når du bruker den.** Bruk den for enkeltstående tick-spørringer. For løpende oppdateringer bruker du strømmemetoden `on_symbol_tick()`.

---

## 🎯 Formål

Bruk den til å hente gjeldende markedsdata:

* Vis live bid/ask-priser i UI
* Beregn gjeldende spread
* Sjekk kursferskhet (tick-alder)
* Hent siste handelspris og volum
* Valider markedsdata før ordrelegging
* Overvåk tick-tidsstempler for forsinkelse

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [symbol_info_tick - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Metodesignatur

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Forespørselsmelding:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Svarsmelding:**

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

## 🔽 Inndata

| Parameter   | Type                    | Beskrivelse          |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (påkrevd)         | Symbolnavn           |
| `deadline`    | `datetime` (valgfri)             | Deadline for gRPC-kallet (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen |

---

## ⬆️ Utdata

| Felt          | Type     | Python-type | Beskrivelse                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Tick-tid, Unix-tidsstempel i brokerens servertidssone (sekunder)           |
| `time_utc`    | `int64`  | `int`       | `time` uttrykt i UTC (samme øyeblikk)    |
| `bid`         | `double` | `float`     | Gjeldende beste bid-pris                         |
| `ask`         | `double` | `float`     | Gjeldende beste ask-pris                         |
| `last`        | `double` | `float`     | Siste handelspris (hvis aktuelt)                 |
| `volume`      | `uint64` | `int`       | Tick-volum (antall ticks)                        |
| `time_msc`    | `int64`  | `int`       | Tick-tid i brokerens servertidssone (millisekunder)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` uttrykt i UTC (samme øyeblikk)|
| `flags`       | `uint32` | `int`       | Bitmaske for tick-flagg (MT5 tick-flagg)         |
| `volume_real` | `double` | `float`     | Reelt volum (hvis brokeren oppgir det)           |

**Returverdi:** Metoden returnerer et `MrpcMqlTick`-objekt med alle tick-datafeltene.

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Standard tidsavbrudd:** Hvis `deadline` er `None`, venter metoden uten tidsgrense (eller til serverens tidsavbrudd).
* **Symbolsynkronisering:** Symbolet må være valgt og synkronisert for gyldige data. Hvis bid/ask er null, kall `symbol_select()` og `symbol_is_synchronized()` først.
* **Tidsfelt:** `time` (sekunder) og `time_msc` (millisekunder) er Unix-tidsstempler i brokerens servertidssone. Bruk `time_utc` / `time_msc_utc` for de samme øyeblikkene i UTC.
* **Spread-beregning:** Spread = `ask - bid`. Midtpris = `(ask + bid) / 2`.
* **Volumfelt:** `volume` er tick-antall (uint64), `volume_real` er faktisk handlet volum (double).
* **Flaggfelt:** Bitmaske som angir tick-egenskaper (bid-endring, ask-endring, last-endring, volumendring).
* **Ferskhetssjekk:** Sammenlign `time` med gjeldende tidsstempel for å oppdage utdaterte data.
* **Nullverdier:** Hvis tick-data er null, kan symbolet mangle synkronisering eller valg.

---

## 🔗 Brukseksempler

### 1) Hent gjeldende bid/ask og spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent gjeldende tick
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Symbol: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Midt: {(tick.bid + tick.ask) / 2}")
```

### 2) Sjekk tick-ferskhet

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Hent tick og sjekk alder
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Tick-alder: {age_seconds} sekunder")

    if age_seconds > 5:
        print("Advarsel: Tick-data kan være utdaterte!")
    else:
        print("Tick-data er ferske")
else:
    print("Ingen tick-tid tilgjengelig")
```

### 3) Sørg for at symbolet er synkronisert før du henter tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Sjekk om symbolet er synkronisert
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Symbol {symbol} er ikke synkronisert, velger...")

    # Velg symbol
    await account.symbol_select(symbol, True)

    # Vent på synkronisering
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Synkronisert: {sync_status.is_synchronized}")

# Hent tick nå
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) Vis voluminformasjon

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent tick med volumdata
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Voluminformasjon:")
print(f"  Tick-volum (antall): {tick.volume}")
print(f"  Reelt volum: {tick.volume_real}")
print(f"  Siste handelspris: {tick.last}")
```

### 5) Konverter tidsstempler til lesbart format

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Hent tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Konverter tidsstempler
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Tick-tid: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Tick-tid (ms): {time_msc_dt.isoformat()}")
    print(f"Millisekundpresisjon: {tick.time_msc_utc % 1000}ms")
```

### 6) Hent tick med tidsavbrudd

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Opprett avbrytelseshendelse
cancel_event = asyncio.Event()

# Sett deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick hentet: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Tidsavbrudd eller feil: {e}")
```

### 7) Valider tick-data før handel

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Valider at tick-data er ferske og gyldige for handel"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Sjekk at bid/ask ikke er null
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Ugyldige priser: bid={tick.bid}, ask={tick.ask}")
            return False

        # Sjekk at spread er rimelig (ikke null, ikke for vid)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Ugyldig spread: {spread}")
            return False

        # Sjekk tick-ferskhet (yngre enn 10 sekunder)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick for gammel: {age} sekunder")
                return False

        print(f"Tick-validering bestått")
        return True

    except Exception as e:
        print(f"Valideringsfeil: {e}")
        return False

# Bruk
if await validate_tick(account, "EURUSD"):
    print("Klar til å plassere ordre")
else:
    print("Tick-validering feilet, kan ikke handle")
```

---

## 📚 Se også

* [symbol_is_synchronized](./symbol_is_synchronized.md) - Sjekk synkroniseringsstatus for symbolet
* [symbol_select](./symbol_select.md) - Velg / fjern valg av symbol i Market Watch
* [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - Abonner på tick-oppdateringer i sanntid
* [symbol_info_double](./symbol_info_double.md) - Hent double-egenskaper for symbolet
