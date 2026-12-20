# Hent symbolets aktuelle tick

> **Anmodning:** hent aktuelle tick-data for et symbol (bid, ask, last, volumen, tid).

**API-information:**

* **Lav-niveau-API:** `MT5Account.symbol_info_tick(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolInfoTick` (defineret i `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Lav-niveau-klient (genereret):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent det seneste tick-snapshot for et symbol med bid/ask-priser, volumen og tidsstempler.
* **Hvorfor du har brug for det.** Få realtids-prisdata til kurser, spread-beregning og friskhedstjek før handel.
* **Hvornår du skal bruge det.** Brug den til enkelte tick-forespørgsler. Til løbende opdateringer skal du bruge streaming-metoden `on_symbol_tick()`.

---

## 🎯 Formål

Brug den til at hente aktuelle markedsdata:

* Vis live bid/ask-priser i UI
* Beregn det aktuelle spread
* Tjek kursens friskhed (tick-alder)
* Hent seneste handelspris og volumener
* Validér markedsdata før placering af en ordre
* Overvåg tick-tidsstempler med henblik på latens

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [symbol_info_tick - Sådan virker det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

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

**Anmodningsmeddelelse:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Svarmeddelelse:**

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

## 🔽 Input

| Parameter   | Type                    | Beskrivelse          |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (påkrævet)        | Symbolnavn           |
| `deadline`    | `datetime` (valgfri)             | Deadline for gRPC-kaldet (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (valgfri) | Event til at annullere operationen |

---

## ⬆️ Output

| Felt          | Type     | Python-type | Beskrivelse                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Tick-tid, Unix-tidsstempel i broker-serverens tidszone (sekunder)           |
| `time_utc`    | `int64`  | `int`       | `time` udtrykt i UTC (samme øjeblik)    |
| `bid`         | `double` | `float`     | Aktuel bedste bid-pris                           |
| `ask`         | `double` | `float`     | Aktuel bedste ask-pris                           |
| `last`        | `double` | `float`     | Seneste deal-pris (hvis relevant)                |
| `volume`      | `uint64` | `int`       | Tick-volumen (antal ticks)                       |
| `time_msc`    | `int64`  | `int`       | Tick-tid i broker-serverens tidszone (millisekunder)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` udtrykt i UTC (samme øjeblik)|
| `flags`       | `uint32` | `int`       | Tick-flag-bitmaske (MT5 tick-flags)              |
| `volume_real` | `double` | `float`     | Reel volumen (hvis angivet af brokeren)          |

**Returværdi:** Metoden returnerer et `MrpcMqlTick`-objekt med alle tick-datafelter.

---

## 🧩 Noter & tips

* **Automatisk genopkobling:** Indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Standard-timeout:** Hvis `deadline` er `None`, vil metoden vente uendeligt (eller indtil server-timeout).
* **Symbol-synkronisering:** Symbolet skal være valgt og synkroniseret for at give valide data. Hvis bid/ask er nul, skal du først kalde `symbol_select()` og `symbol_is_synchronized()`.
* **Tidsfelter:** `time` (sekunder) og `time_msc` (millisekunder) er Unix-tidsstempler i broker-serverens tidszone. Brug `time_utc` / `time_msc_utc` for de samme øjeblikke i UTC.
* **Spread-beregning:** Spread = `ask - bid`. Mid-pris = `(ask + bid) / 2`.
* **Volumenfelter:** `volume` er tick-antal (uint64), `volume_real` er faktisk handlet volumen (double).
* **Flags-felt:** Bitmaske, der angiver tick-egenskaber (bid-ændring, ask-ændring, last-ændring, volumenændring).
* **Friskhedstjek:** Sammenlign `time` med det aktuelle tidsstempel for at opdage forældede data.
* **Nulværdier:** Hvis tick-data er nuller, er symbolet muligvis ikke synkroniseret eller valgt.

---

## 🔗 Brugseksempler

### 1) Hent aktuel bid/ask og spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent aktuel tick
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Symbol: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Mid: {(tick.bid + tick.ask) / 2}")
```

### 2) Tjek tickens friskhed

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Hent tick og tjek alder
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Tick-alder: {age_seconds} sekunder")

    if age_seconds > 5:
        print("Advarsel: Tick-data kan være forældede!")
    else:
        print("Tick-data er friske")
else:
    print("Ingen tick-tid tilgængelig")
```

### 3) Sørg for, at symbolet er synkroniseret, før tick hentes

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Tjek om symbolet er synkroniseret
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Symbol {symbol} ikke synkroniseret, vælger...")

    # Vælg symbol
    await account.symbol_select(symbol, True)

    # Vent på synkronisering
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Synkroniseret: {sync_status.is_synchronized}")

# Hent nu tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) Vis volumeninformation

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent tick med volumendata
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Volumeninformation:")
print(f"  Tick-volumen (antal): {tick.volume}")
print(f"  Reel volumen: {tick.volume_real}")
print(f"  Seneste handelspris: {tick.last}")
```

### 5) Konvertér tidsstempler til læsbart format

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Hent tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Konvertér tidsstempler
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Tick-tid: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Tick-tid (ms): {time_msc_dt.isoformat()}")
    print(f"Millisekund-præcision: {tick.time_msc_utc % 1000}ms")
```

### 6) Hent tick med timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Opret cancellation event
cancel_event = asyncio.Event()

# Sæt deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick hentet: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout eller fejl: {e}")
```

### 7) Validér tick-data før handel

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Validér at tick-data er friske og gyldige til handel"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Tjek at bid/ask ikke er nul
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Ugyldige priser: bid={tick.bid}, ask={tick.ask}")
            return False

        # Tjek at spread er rimeligt (ikke nul, ikke for bredt)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Ugyldigt spread: {spread}")
            return False

        # Tjek tickens friskhed (mindre end 10 sekunder gammel)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick for gammel: {age} sekunder")
                return False

        print(f"Tick-validering bestået")
        return True

    except Exception as e:
        print(f"Valideringsfejl: {e}")
        return False

# Brug
if await validate_tick(account, "EURUSD"):
    print("Klar til at placere ordre")
else:
    print("Tick-validering fejlede, kan ikke handle")
```

---

## 📚 Se også

* [symbol_is_synchronized](./symbol_is_synchronized.md) - Tjek symbolets synkroniseringsstatus
* [symbol_select](./symbol_select.md) - Vælg/fravælg symbol i Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - Abonnér på realtids-tick-opdateringer
* [symbol_info_double](./symbol_info_double.md) - Hent double-egenskaber for symbolet
