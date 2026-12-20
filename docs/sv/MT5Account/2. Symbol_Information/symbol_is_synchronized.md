# Kontrollera om symbolen är synkroniserad

> **Begäran:** kontrollera om symboldata är synkroniserade med servern.

**API-information:**

* **Low-level API:** `MT5Account.symbol_is_synchronized(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolIsSynchronized` (definierad i `mt5-term-api-market-info.proto`)

### RPC

* **Tjänst:** `mt5_term_api.MarketInfo`
* **Metod:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Lågnivåklient (genererad):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Kontrollera om en symbols marknadsdata för närvarande är synkroniserade med brokerns server.
* **Varför du behöver det.** Säkerställ att symbolen har giltiga, aktuella data innan du frågar efter priser eller lägger order.
* **När du använder det.** Efter att du har valt en symbol, innan du läser tickdata, eller när du validerar symboltillgänglighet.

---

## 🎯 Syfte

Använd den för att verifiera tillgången på symboldata:

* Kontrollera symbolens synkroniseringsstatus före handel
* Validera symboldata efter anrop till `symbol_select()`
* Säkerställ att tickdata är aktuella och giltiga
* Diagnostisera saknade eller inaktuella marknadsdata
* Implementera omförsökslogik för symbolval
* Verifiera symbolanslutning före operationer

---

## 📚 Tutorial

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [symbol_is_synchronized - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Metodsignatur

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Begäranmeddelande:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter     | Typ                     | Beskrivning                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (obligatorisk)    | Symbolnamn att kontrollera                              |
| `deadline`    | `datetime` (valfri)     | Deadline för gRPC-anropet (UTC datetime)                |
| `cancellation_event` | `asyncio.Event` (valfri) | Händelse för att avbryta operationen             |

---

## ⬆️ Utdata

| Field          | Type   | Python Type | Beskrivning                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True om symboldata är synkroniserade       |

**Returvärde:** metoden returnerar ett `SymbolIsSynchronizedData`-objekt med det booleska fältet `synchronized`.

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** Inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Standard-timeout:** Om `deadline` är `None` väntar metoden på obestämd tid (eller tills serverns timeout inträffar).
* **Åtkomst till värdet:** Det returnerade objektet har ett `.synchronized`-fält (inte `.is_synchronized`).
* **Symbolval:** Om `synchronized` är `False`, anropa `symbol_select(symbol, True)` för att lägga till symbolen i Market Watch.
* **Synkroniseringsfördröjning:** Efter att du valt en symbol kan synkroniseringen ta 1–2 sekunder.
* **Omförsökslogik:** Implementera polling med fördröjningar när du väntar på synkronisering.
* **Tickdataberoende:** Om den inte är synkroniserad kan `symbol_info_tick()` returnera noll eller inaktuella värden.
* **Inte ett fel:** Att returnera `False` är ett normalt tillstånd, inte ett feltillstånd.

---

## 🔗 Användningsexempel

### 1) Kontrollera om symbolen är synkroniserad

```python

# Kontrollera synkroniseringsstatus
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Symbolen är synkroniserad")
else:
    print("Symbolen är INTE synkroniserad")
```

### 2) Säkerställ att symbolen är synkroniserad innan du hämtar en tick

```python

async def get_synchronized_tick(account, symbol: str):
    """Hämta tickdata endast om symbolen är synkroniserad"""

    # Kontrollera synkroniseringen
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Symbolen {symbol} är inte synkroniserad, väljer den...")

        # Välj symbolen
        await account.symbol_select(symbol, True)

        # Vänta ett ögonblick på synkronisering
        import asyncio
        await asyncio.sleep(1)

        # Kontrollera igen
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Kunde inte synkronisera {symbol}")

    # Nu är det säkert att hämta tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# Användning
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Vänta på synkronisering med timeout

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Vänta på att symbolen synkroniseras med timeout"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Kontrollera aktuell status
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} synkroniserad")
            return True

        # Kontrollera timeout
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timeout vid väntan på synkronisering av {symbol}")
            return False

        # Vänta före nästa kontroll
        await asyncio.sleep(check_interval)

# Användning
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Redo att handla")
else:
    print("Symbolen är inte tillgänglig")
```

### 4) Batch-kontrollera flera symboler

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Kontrollera synkroniseringsstatus för flera symboler"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Fel vid kontroll av {symbol}: {e}")
            results[symbol] = False

    # Visa resultaten
    print(f"{'Symbol':<10} {'Status':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Synkroniserad" if is_synced else "Ej synkroniserad"
        print(f"{symbol:<10} {status:<15}")

    return results

# Användning
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Välj symbol och vänta på synkronisering

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Välj symbol och vänta på synkronisering"""

    # Kontrollera först om den redan är synkroniserad
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} redan synkroniserad")
        return True

    # Välj symbolen
    print(f"Väljer {symbol}...")
    await account.symbol_select(symbol, True)

    # Försök igen med exponentiell backoff
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synkroniserad efter {attempt + 1} försök")
            return True

        print(f"Försök {attempt + 1}/{max_retries}: väntar fortfarande...")

    print(f"Kunde inte synkronisera {symbol} efter {max_retries} försök")
    return False

# Användning
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Kontrollera synkronisering med timeout-parameter

```python
from datetime import datetime, timedelta, timezone

# Ställ in deadline för anropet
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Symbolen är synkroniserad")
    else:
        print("Symbolen behöver synkroniseras")
except Exception as e:
    print(f"Timeout eller fel: {e}")
```

### 7) Validera före en handelsoperation

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Omfattande kontroll av att symbolen är redo för handel.
    Returnerar True endast om symbolen finns, är vald och synkroniserad.
    """

    # Steg 1: Kontrollera om symbolen finns
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Symbolen {symbol} finns inte")
        return False
    print(f"Symbolen finns")

    # Steg 2: Kontrollera om den är vald
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Symbolen är inte vald, lägger till den i Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Steg 3: Kontrollera synkroniseringen
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Väntar på synkronisering...")

        # Vänta upp till 5 sekunder
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Symbolen {symbol} kunde inte synkroniseras")
            return False

    print(f"Symbolen {symbol} är redo för handel")
    return True

# Användning
if await validate_symbol_ready(account, "EURUSD"):
    # Säkert att lägga order
    print("Fortsätter med affären...")
else:
    print("Kan inte handla - symbolen är inte redo")
```

---

## 📚 Se även

* [symbol_select](./symbol_select.md) - Välj/avvälj symbol i Market Watch
* [symbol_exist](./symbol_exist.md) - Kontrollera om en symbol finns
* [symbol_info_tick](./symbol_info_tick.md) - Hämta aktuella tickdata (kräver synkroniserad symbol)
* [symbol_info_integer](./symbol_info_integer.md) - Hämta symbolens integer-egenskaper
