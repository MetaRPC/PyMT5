# Tjek om et symbol er synkroniseret

> **Anmodning:** tjek om symboldata er synkroniseret med serveren.

**API-information:**

* **Lav-niveau-API:** `MT5Account.symbol_is_synchronized(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolIsSynchronized` (defineret i `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Lav-niveau-klient (genereret):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Tjek om et symbols markedsdata aktuelt er synkroniseret med brokerens server.
* **Hvorfor du har brug for det.** Sikr at symbolet har valide, opdaterede data, før du forespørger på priser eller placerer ordrer.
* **Hvornår du skal bruge det.** Efter valg af et symbol, før læsning af tick-data, eller når symbolets tilgængelighed valideres.

---

## 🎯 Formål

Brug den til at verificere symboldatas tilgængelighed:

* Tjek symbolets synkroniseringsstatus før handel
* Validér symboldata efter kald af `symbol_select()`
* Sikr at tick-data er aktuelle og valide
* Diagnosticér manglende eller forældede markedsdata
* Implementér retry-logik for symbolvalg
* Verificér symbolets forbindelse før operationer

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [symbol_is_synchronized - Sådan virker det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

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

**Anmodningsmeddelelse:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Svarmeddelelse:**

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

## 🔽 Input

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (påkrævet)        | Symbolnavn der skal tjekkes                             |
| `deadline`    | `datetime` (valgfri)    | Deadline for gRPC-kaldet (UTC datetime)                 |
| `cancellation_event` | `asyncio.Event` (valgfri) | Event til at annullere operationen               |

---

## ⬆️ Output

| Felt           | Type   | Python-type | Beskrivelse                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True hvis symboldata er synkroniseret      |

**Returværdi:** Metoden returnerer et `SymbolIsSynchronizedData`-objekt med et boolean-felt `synchronized`.

---

## 🧩 Noter & tips

* **Automatisk genopkobling:** Indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Standard-timeout:** Hvis `deadline` er `None`, vil metoden vente uendeligt (eller indtil server-timeout).
* **Tilgå værdien:** Det returnerede objekt har et `.synchronized`-felt (ikke `.is_synchronized`).
* **Symbolvalg:** Hvis `synchronized` er `False`, kald `symbol_select(symbol, True)` for at tilføje symbolet til Market Watch.
* **Synkroniseringsforsinkelse:** Efter valg af et symbol kan synkronisering tage 1-2 sekunder.
* **Retry-logik:** Implementér polling med forsinkelser, når du venter på synkronisering.
* **Afhængighed af tick-data:** Hvis der ikke er synkroniseret, kan `symbol_info_tick()` returnere nul eller forældede værdier.
* **Ikke en fejl:** At returnere `False` er en normal tilstand, ikke en fejltilstand.

---

## 🔗 Brugseksempler

### 1) Tjek om et symbol er synkroniseret

```python

# Tjek synkroniseringsstatus
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Symbolet er synkroniseret")
else:
    print("Symbolet er IKKE synkroniseret")
```

### 2) Sørg for, at symbolet er synkroniseret, før tick hentes

```python

async def get_synchronized_tick(account, symbol: str):
    """Hent tick-data kun hvis symbolet er synkroniseret"""

    # Tjek synkronisering
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Symbol {symbol} ikke synkroniseret, vælger...")

        # Vælg symbol
        await account.symbol_select(symbol, True)

        # Vent et øjeblik på synkronisering
        import asyncio
        await asyncio.sleep(1)

        # Tjek igen
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Kunne ikke synkronisere {symbol}")

    # Nu er det sikkert at hente tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# Brug
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Vent på synkronisering med timeout

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Vent på at symbolet synkroniserer med timeout"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Tjek aktuel status
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} synkroniseret")
            return True

        # Tjek timeout
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timeout under ventetid på synkronisering af {symbol}")
            return False

        # Vent før næste tjek
        await asyncio.sleep(check_interval)

# Brug
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Klar til handel")
else:
    print("Symbol ikke tilgængeligt")
```

### 4) Batch-tjek af flere symboler

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Tjek synkroniseringsstatus for flere symboler"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Fejl ved tjek af {symbol}: {e}")
            results[symbol] = False

    # Vis resultater
    print(f"{'Symbol':<10} {'Status':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Synkroniseret" if is_synced else "Ikke synkroniseret"
        print(f"{symbol:<10} {status:<15}")

    return results

# Brug
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Vælg og vent på synkronisering

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Vælg symbol og vent på synkronisering"""

    # Tjek først om allerede synkroniseret
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} allerede synkroniseret")
        return True

    # Vælg symbol
    print(f"Vælger {symbol}...")
    await account.symbol_select(symbol, True)

    # Prøv igen med eksponentiel backoff
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synkroniseret efter {attempt + 1} forsøg")
            return True

        print(f"Forsøg {attempt + 1}/{max_retries}: venter stadig...")

    print(f"Kunne ikke synkronisere {symbol} efter {max_retries} forsøg")
    return False

# Brug
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Tjek synkronisering med timeout-parameter

```python
from datetime import datetime, timedelta, timezone

# Sæt deadline for kaldet
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Symbolet er synkroniseret")
    else:
        print("Symbolet skal synkroniseres")
except Exception as e:
    print(f"Timeout eller fejl: {e}")
```

### 7) Validér før en handelsoperation

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Omfattende tjek af at symbolet er klar til handel.
    Returnerer kun True hvis symbolet eksisterer, er valgt og synkroniseret.
    """

    # Trin 1: Tjek om symbolet eksisterer
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Symbol {symbol} eksisterer ikke")
        return False
    print(f"Symbolet eksisterer")

    # Trin 2: Tjek om valgt
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Symbol ikke valgt, tilføjer til Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Trin 3: Tjek synkronisering
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Venter på synkronisering...")

        # Vent op til 5 sekunder
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Symbol {symbol} kunne ikke synkroniseres")
            return False

    print(f"Symbol {symbol} er klar til handel")
    return True

# Brug
if await validate_symbol_ready(account, "EURUSD"):
    # Sikkert at placere ordrer
    print("Fortsætter med handel...")
else:
    print("Kan ikke handle - symbol ikke klar")
```

---

## 📚 Se også

* [symbol_select](./symbol_select.md) - Vælg/fravælg symbol i Market Watch
* [symbol_exist](./symbol_exist.md) - Tjek om et symbol eksisterer
* [symbol_info_tick](./symbol_info_tick.md) - Hent aktuelle tick-data (kræver et synkroniseret symbol)
* [symbol_info_integer](./symbol_info_integer.md) - Hent integer-egenskaber for symbolet
