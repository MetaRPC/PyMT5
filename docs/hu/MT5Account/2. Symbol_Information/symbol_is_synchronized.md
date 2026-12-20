# Szimbólum szinkronizációjának ellenőrzése

> **Kérés:** ellenőrzi, hogy a szimbólum adatai szinkronban vannak-e a szerverrel.

**API információk:**

* **Alacsony szintű API:** `MT5Account.symbol_is_synchronized(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.MarketInfo`
* **Proto definíció:** `SymbolIsSynchronized` (definiálva: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Alacsony szintű kliens (generált):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Ellenőrzi, hogy a szimbólum piaci adatai szinkronban vannak-e a bróker szerverével.
* **Miért kell.** Érvényes, naprakész adatok árak lekérése vagy megbízás előtt.
* **Mikor használd.** Kiválasztás után, tick olvasás előtt, vagy elérhetőség validálásakor.

---

## 🎯 Cél

Szimbólumadat elérhetőségének igazolása:

* Szinkron státusz kereskedés előtt
* Validálás `symbol_select()` után
* Aktuális tick adatok
* Hiányzó vagy elavult adatok diagnosztikája
* Újrapróbálás kiválasztáskor
* Kapcsolat ellenőrzése művelet előtt

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [symbol_is_synchronized – hogyan működik](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Metódus szignatúra

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Kérés üzenet:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Válasz üzenet:**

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

## 🔽 Bemenet

| Paraméter     | Típus                    | Leírás                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (kötelező)        | Ellenőrizendő szimbólumnév                                    |
| `deadline`    | `datetime` (opcionális)   | A gRPC hívás határideje (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény                    |

---

## ⬆️ Kimenet

| Mező          | Típus   | Python típus | Leírás                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True, ha a szimbólum adatai szinkronban        |

**Visszatérési érték:** `SymbolIsSynchronizedData` objektum a `synchronized` mezővel.

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** `execute_with_reconnect` átmeneti gRPC hibákra.
* **Alap timeout:** Ha `deadline` `None`, határozatlan várakozás (vagy szerver timeout).
* **Mező neve:** `.synchronized` (nem `.is_synchronized`).
* **Kiválasztás:** Ha `False`, hívd `symbol_select(symbol, True)`-t a Piacfigyelőhöz.
* **Késleltetés:** Kiválasztás után 1–2 másodpercig tarthat a szinkron.
* **Újrapróbálás:** Pollolás késleltetéssel várakozáskor.
* **Tick függőség:** Nincs szinkron → `symbol_info_tick()` nulla vagy elavult érték lehet.
* **Nem hiba:** A `False` normál állapot, nem kivétel.

---

## 🔗 Használati példák

### 1) Szinkronizáció ellenőrzése

```python

result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Symbol is synchronized")
else:
    print("Symbol is NOT synchronized")
```

### 2) Szinkron tick lekérése

```python

async def get_synchronized_tick(account, symbol: str):
    """Tick csak szinkron szimbólumról"""

    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Symbol {symbol} not synchronized, selecting...")

        await account.symbol_select(symbol, True)

        import asyncio
        await asyncio.sleep(1)

        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Failed to synchronize {symbol}")

    tick = await account.symbol_info_tick(symbol)
    return tick

# Használat
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Várakozás szinkronra timeouttal

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Várakozás szinkronra timeouttal"""

    start_time = asyncio.get_event_loop().time()

    while True:
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} synchronized")
            return True

        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timeout waiting for {symbol} synchronization")
            return False

        await asyncio.sleep(check_interval)

# Használat
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Ready to trade")
else:
    print("Symbol not available")
```

### 4) Több szimbólum batch ellenőrzése

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Szinkron státusz több szimbólumra"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Error checking {symbol}: {e}")
            results[symbol] = False

    print(f"{'Symbol':<10} {'Status':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Synchronized" if is_synced else "Not synced"
        print(f"{symbol:<10} {status:<15}")

    return results

# Használat
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Kiválasztás és várakozás szinkronra

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Kiválasztás és szinkron várakozás"""

    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} already synchronized")
        return True

    print(f"Selecting {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synchronized after {attempt + 1} attempt(s)")
            return True

        print(f"Attempt {attempt + 1}/{max_retries}: still waiting...")

    print(f"Failed to synchronize {symbol} after {max_retries} attempts")
    return False

# Használat
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Szinkron ellenőrzés deadline-dal

```python
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Symbol is synchronized")
    else:
        print("Symbol needs synchronization")
except Exception as e:
    print(f"Timeout or error: {e}")
```

### 7) Validálás kereskedés előtt

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
  Ellenőrzi, hogy a szimbólum készen áll-e kereskedésre.
  True csak ha létezik, ki van választva és szinkronban van.
    """

    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Symbol {symbol} does not exist")
        return False
    print(f"Symbol exists")

    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Symbol not selected, adding to Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Waiting for synchronization...")

        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Symbol {symbol} failed to synchronize")
            return False

    print(f"Symbol {symbol} is ready for trading")
    return True

# Használat
if await validate_symbol_ready(account, "EURUSD"):
    print("Proceeding with trade...")
else:
    print("Cannot trade - symbol not ready")
```

---

## 📚 Lásd még

* [symbol_select](./symbol_select.md) – szimbólum a Piacfigyelőben
* [symbol_exist](./symbol_exist.md) – létezik-e a szimbólum
* [symbol_info_tick](./symbol_info_tick.md) – aktuális tick (szinkron kell)
* [symbol_info_integer](./symbol_info_integer.md) – egész számú szimbólumtulajdonságok