# Controleren of een symbool gesynchroniseerd is

> **Verzoek:** controleren of de symboolgegevens gesynchroniseerd zijn met de server.

**API-informatie:**

* **Low-level API:** `MT5Account.symbol_is_synchronized(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definitie:** `SymbolIsSynchronized` (gedefinieerd in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Low-level client (gegenereerd):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Controleer of de marktgegevens van een symbool momenteel gesynchroniseerd zijn met de server van de broker.
* **Waarom je het nodig hebt.** Zorg ervoor dat het symbool geldige, actuele gegevens heeft voordat je prijzen opvraagt of orders plaatst.
* **Wanneer te gebruiken.** Na het selecteren van een symbool, vóór het lezen van tickgegevens, of bij het valideren van de beschikbaarheid van een symbool.

---

## 🎯 Doel

Gebruik het om de beschikbaarheid van symboolgegevens te verifiëren:

* Controleer de synchronisatiestatus van het symbool vóór het handelen
* Valideer de symboolgegevens na het aanroepen van `symbol_select()`
* Zorg ervoor dat de tickgegevens actueel en geldig zijn
* Diagnosticeer ontbrekende of verouderde marktgegevens
* Implementeer herhaallogica voor symboolselectie
* Verifieer de symboolconnectiviteit vóór operaties

---

## 📚 Tutorial

Voor een gedetailleerde uitleg regel voor regel met voorbeelden, zie:
**-> [symbol_is_synchronized - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Methodehandtekening

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Verzoekbericht:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter     | Type                    | Beschrijving                                           |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (vereist)         | Symboolnaam om te controleren                           |
| `deadline`    | `datetime` (optioneel)  | Deadline voor de gRPC-aanroep (UTC-datetime)            |
| `cancellation_event` | `asyncio.Event` (optioneel) | Gebeurtenis om de operatie te annuleren          |

---

## ⬆️ Uitvoer

| Veld           | Type   | Python-type | Beschrijving                               |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True als de symboolgegevens gesynchroniseerd zijn |

**Retourwaarde:** De methode geeft een `SymbolIsSynchronizedData`-object terug met het booleaanse veld `synchronized`.

---

## 🧩 Opmerkingen en tips

* **Automatische herverbinding:** Ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Standaard timeout:** Als `deadline` `None` is, wacht de methode voor onbepaalde tijd (of totdat de server-timeout verstrijkt).
* **Toegang tot de waarde:** Het teruggegeven object heeft een `.synchronized`-veld (niet `.is_synchronized`).
* **Symboolselectie:** Als `synchronized` `False` is, roep dan `symbol_select(symbol, True)` aan om het symbool toe te voegen aan Market Watch.
* **Synchronisatievertraging:** Na het selecteren van een symbool kan de synchronisatie 1-2 seconden duren.
* **Herhaallogica:** Implementeer polling met vertragingen wanneer je wacht op synchronisatie.
* **Afhankelijkheid van tickgegevens:** Als het symbool niet gesynchroniseerd is, kan `symbol_info_tick()` nul of verouderde waarden teruggeven.
* **Geen fout:** Het teruggeven van `False` is een normale toestand, geen foutconditie.

---

## 🔗 Gebruiksvoorbeelden

### 1) Controleren of een symbool gesynchroniseerd is

```python

# Synchronisatiestatus controleren
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Symbool is gesynchroniseerd")
else:
    print("Symbool is NIET gesynchroniseerd")
```

### 2) Garanderen dat het symbool gesynchroniseerd is vóór het ophalen van een tick

```python

async def get_synchronized_tick(account, symbol: str):
    """Haalt tickgegevens alleen op als het symbool gesynchroniseerd is"""

    # Synchronisatie controleren
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Symbool {symbol} niet gesynchroniseerd, wordt geselecteerd...")

        # Symbool selecteren
        await account.symbol_select(symbol, True)

        # Even wachten op synchronisatie
        import asyncio
        await asyncio.sleep(1)

        # Opnieuw controleren
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Kon {symbol} niet synchroniseren")

    # Nu is het veilig om de tick op te halen
    tick = await account.symbol_info_tick(symbol)
    return tick

# Gebruik
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Wachten op synchronisatie met timeout

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Wacht tot het symbool synchroniseert, met timeout"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Huidige status controleren
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} gesynchroniseerd")
            return True

        # Timeout controleren
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timeout bij het wachten op synchronisatie van {symbol}")
            return False

        # Wachten vóór de volgende controle
        await asyncio.sleep(check_interval)

# Gebruik
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Klaar om te handelen")
else:
    print("Symbool niet beschikbaar")
```

### 4) Meerdere symbolen in batch controleren

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Controleert de synchronisatiestatus voor meerdere symbolen"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Fout bij het controleren van {symbol}: {e}")
            results[symbol] = False

    # Resultaten weergeven
    print(f"{'Symbool':<10} {'Status':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Gesynchroniseerd" if is_synced else "Niet gesynchroniseerd"
        print(f"{symbol:<10} {status:<15}")

    return results

# Gebruik
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Het symbool selecteren en wachten op synchronisatie

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Selecteert het symbool en wacht op synchronisatie"""

    # Eerst controleren of het al gesynchroniseerd is
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} al gesynchroniseerd")
        return True

    # Symbool selecteren
    print(f"{symbol} selecteren...")
    await account.symbol_select(symbol, True)

    # Opnieuw proberen met exponentiële backoff
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} gesynchroniseerd na {attempt + 1} poging(en)")
            return True

        print(f"Poging {attempt + 1}/{max_retries}: nog steeds aan het wachten...")

    print(f"Kon {symbol} niet synchroniseren na {max_retries} pogingen")
    return False

# Gebruik
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Synchronisatie controleren met timeout-parameter

```python
from datetime import datetime, timedelta, timezone

# Deadline voor de aanroep instellen
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Symbool is gesynchroniseerd")
    else:
        print("Symbool heeft synchronisatie nodig")
except Exception as e:
    print(f"Timeout of fout: {e}")
```

### 7) Valideren vóór een handelsoperatie

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Volledige controle dat het symbool klaar is om te handelen.
    Geeft alleen True terug als het symbool bestaat, geselecteerd is en gesynchroniseerd is.
    """

    # Stap 1: Controleren of het symbool bestaat
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Symbool {symbol} bestaat niet")
        return False
    print(f"Symbool bestaat")

    # Stap 2: Controleren of het geselecteerd is
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Symbool niet geselecteerd, wordt toegevoegd aan Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Stap 3: Synchronisatie controleren
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Wachten op synchronisatie...")

        # Wacht tot 5 seconden
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Symbool {symbol} kon niet synchroniseren")
            return False

    print(f"Symbool {symbol} is klaar om te handelen")
    return True

# Gebruik
if await validate_symbol_ready(account, "EURUSD"):
    # Veilig om orders te plaatsen
    print("Doorgaan met de trade...")
else:
    print("Kan niet handelen - symbool niet klaar")
```

---

## 📚 Zie ook

* [symbol_select](./symbol_select.md) - Symbool selecteren/deselecteren in Market Watch
* [symbol_exist](./symbol_exist.md) - Controleren of een symbool bestaat
* [symbol_info_tick](./symbol_info_tick.md) - Huidige tickgegevens ophalen (vereist een gesynchroniseerd symbool)
* [symbol_info_integer](./symbol_info_integer.md) - Geheel getal-eigenschappen van het symbool ophalen
