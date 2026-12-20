# Sjekk om symbolet er synkronisert

> **Forespørsel:** sjekk om symboldata er synkronisert med serveren.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.symbol_is_synchronized(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definisjon:** `SymbolIsSynchronized` (definert i `mt5-term-api-market-info.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Lavnivåklient (generert):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Sjekk om et symbols markedsdata for øyeblikket er synkronisert med brokerens server.
* **Hvorfor du trenger det.** Sørg for at symbolet har gyldige, oppdaterte data før du spør etter priser eller plasserer ordre.
* **Når du bruker den.** Etter at du har valgt et symbol, før du leser tick-data, eller når du validerer at symbolet er tilgjengelig.

---

## 🎯 Formål

Bruk den til å bekrefte at symboldata er tilgjengelige:

* Sjekk synkroniseringsstatus for symbolet før handel
* Valider symboldata etter kall til `symbol_select()`
* Sørg for at tick-data er aktuelle og gyldige
* Diagnostiser manglende eller utdaterte markedsdata
* Implementer ny forsøk-logikk for symbolvalg
* Bekreft symboltilkobling før operasjoner

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [symbol_is_synchronized - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Metodesignatur

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Forespørselsmelding:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Svarsmelding:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 Inndata

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (påkrevd)         | Symbolnavn som skal sjekkes                             |
| `deadline`    | `datetime` (valgfri)    | Deadline for gRPC-kallet (UTC datetime)                 |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen                    |

---

## ⬆️ Utdata

| Felt           | Type   | Python-type | Beskrivelse                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True hvis symboldata er synkronisert       |

**Returverdi:** Metoden returnerer et `SymbolIsSynchronizedData`-objekt med det boolske feltet `synchronized`.

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Standard tidsavbrudd:** Hvis `deadline` er `None`, venter metoden uten tidsgrense (eller til serverens tidsavbrudd).
* **Tilgang til verdien:** Det returnerte objektet har et `.synchronized`-felt (ikke `.is_synchronized`).
* **Symbolvalg:** Hvis `synchronized` er `False`, kall `symbol_select(symbol, True)` for å legge symbolet til i Market Watch.
* **Synkroniseringsforsinkelse:** Etter at du har valgt et symbol, kan synkronisering ta 1-2 sekunder.
* **Ny forsøk-logikk:** Implementer polling med pauser når du venter på synkronisering.
* **Avhengighet av tick-data:** Hvis symbolet ikke er synkronisert, kan `symbol_info_tick()` returnere null eller utdaterte verdier.
* **Ikke en feil:** Å returnere `False` er en normal tilstand, ikke en feiltilstand.

---

## 🔗 Brukseksempler

### 1) Sjekk om symbolet er synkronisert

```python

# Sjekk synkroniseringsstatus
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Symbolet er synkronisert")
else:
    print("Symbolet er IKKE synkronisert")
```

### 2) Sørg for at symbolet er synkronisert før du henter tick

```python

async def get_synchronized_tick(account, symbol: str):
    """Hent tick-data bare hvis symbolet er synkronisert"""

    # Sjekk synkronisering
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Symbol {symbol} er ikke synkronisert, velger...")

        # Velg symbol
        await account.symbol_select(symbol, True)

        # Vent et øyeblikk på synkronisering
        import asyncio
        await asyncio.sleep(1)

        # Sjekk på nytt
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Failed to synchronize {symbol}")

    # Nå er det trygt å hente tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# Bruk
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Vent på synkronisering med tidsavbrudd

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Vent på at symbolet synkroniseres, med tidsavbrudd"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Sjekk gjeldende status
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} synkronisert")
            return True

        # Sjekk tidsavbrudd
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Tidsavbrudd mens vi ventet på synkronisering av {symbol}")
            return False

        # Vent før neste sjekk
        await asyncio.sleep(check_interval)

# Bruk
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Klar til å handle")
else:
    print("Symbolet er ikke tilgjengelig")
```

### 4) Sjekk flere symboler samlet

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Sjekk synkroniseringsstatus for flere symboler"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Feil ved sjekk av {symbol}: {e}")
            results[symbol] = False

    # Vis resultater
    print(f"{'Symbol':<10} {'Status':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Synkronisert" if is_synced else "Ikke synkronisert"
        print(f"{symbol:<10} {status:<15}")

    return results

# Bruk
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Velg og vent på synkronisering

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Velg symbol og vent på synkronisering"""

    # Sjekk først om det allerede er synkronisert
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} er allerede synkronisert")
        return True

    # Velg symbol
    print(f"Velger {symbol}...")
    await account.symbol_select(symbol, True)

    # Prøv på nytt med eksponentiell backoff
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synkronisert etter {attempt + 1} forsøk")
            return True

        print(f"Forsøk {attempt + 1}/{max_retries}: venter fortsatt...")

    print(f"Kunne ikke synkronisere {symbol} etter {max_retries} forsøk")
    return False

# Bruk
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Sjekk synkronisering med tidsavbruddsparameter

```python
from datetime import datetime, timedelta, timezone

# Sett deadline for kallet
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Symbolet er synkronisert")
    else:
        print("Symbolet trenger synkronisering")
except Exception as e:
    print(f"Tidsavbrudd eller feil: {e}")
```

### 7) Valider før handelsoperasjon

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Omfattende sjekk av at symbolet er klart for handel.
    Returnerer True bare hvis symbolet finnes, er valgt og synkronisert.
    """

    # Steg 1: Sjekk om symbolet finnes
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Symbol {symbol} finnes ikke")
        return False
    print(f"Symbolet finnes")

    # Steg 2: Sjekk om det er valgt
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Symbolet er ikke valgt, legger til i Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Steg 3: Sjekk synkronisering
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Venter på synkronisering...")

        # Vent inntil 5 sekunder
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Symbol {symbol} ble ikke synkronisert")
            return False

    print(f"Symbol {symbol} er klart for handel")
    return True

# Bruk
if await validate_symbol_ready(account, "EURUSD"):
    # Trygt å plassere ordre
    print("Fortsetter med handel...")
else:
    print("Kan ikke handle - symbolet er ikke klart")
```

---

## 📚 Se også

* [symbol_select](./symbol_select.md) - Velg / fjern valg av symbol i Market Watch
* [symbol_exist](./symbol_exist.md) - Sjekk om symbolet finnes
* [symbol_info_tick](./symbol_info_tick.md) - Hent gjeldende tick-data (krever synkronisert symbol)
* [symbol_info_integer](./symbol_info_integer.md) - Hent heltallsegenskaper for symbolet
