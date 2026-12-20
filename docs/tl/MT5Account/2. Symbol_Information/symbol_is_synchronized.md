# Suriin kung Naka-sync ang Symbol

> **Request:** suriin kung naka-sync ang data ng symbol sa server.

**Impormasyon sa API:**

* **Low-level API:** `MT5Account.symbol_is_synchronized(...)` (tinukoy sa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Definisyon ng proto:** `SymbolIsSynchronized` (tinukoy sa `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Low-level client (generated):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Ang mahalaga lang

* **Ano ito.** Sinusuri kung naka-sync ang market data ng symbol sa server ng broker.
* **Bakit mo kailangan ito.** Tiyaking may valid at updated na data ang symbol bago mag-query ng presyo o maglagay ng order.
* **Kailan gamitin.** Pagkatapos pumili ng symbol, bago basahin ang tick data, o kapag nagva-validate ng availability.

---

## 🎯 Layunin

Gamitin para patunayan na available ang data ng symbol:

* Suriin ang sync status ng symbol bago mag-trade
* I-validate ang data ng symbol pagkatapos tawagin ang `symbol_select()`
* Tiyaking current at valid ang tick data
* I-diagnose ang nawawala o luma na market data
* Maglagay ng retry logic sa pagpili ng symbol
* I-verify ang koneksyon ng symbol bago mag-operate

---

## 📚 Tutorial

Para sa detalyadong paliwanag nang linya-linya kasama ang mga halimbawa, tingnan:
**-> [symbol_is_synchronized - Paano gumagana](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Signature ng Metode

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Request message:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Reply message:**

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

| Parameter     | Uri                    | Deskripsyon                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (kinakailangan)        | Pangalan ng symbol na susuriin                                    |
| `deadline`    | `datetime` (opsyonal)   | Deadline para sa gRPC call (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (opsyonal) | Event para kanselahin ang operasyon                    |

---

## ⬆️ Output

| Field          | Type   | Python Type | Deskripsyon                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | `True` kung naka-sync ang data ng symbol        |

**Halagang ibinabalik:** `SymbolIsSynchronizedData` na may boolean na field na `synchronized`.

---

## 🧩 Mga tala at tip

* **Awtomatikong reconnect:** Built-in na proteksyon laban sa pansamantalang gRPC error at reconnect sa pamamagitan ng `execute_with_reconnect`.
* **Default na timeout:** Kung ang `deadline` ay `None`, maghihintay ang method nang walang hanggan (o hanggang sa timeout ng server).
* **Pag-access sa value:** May `.synchronized` field ang ibinalik na object (hindi `.is_synchronized`).
* **Pagpili ng symbol:** Kung `False` ang `synchronized`, tumawag sa `symbol_select(symbol, True)` para idagdag ang symbol sa Market Watch.
* **Delay sa sync:** Pagkatapos pumili ng symbol, maaaring tumagal ng 1–2 segundo bago mag-sync.
* **Retry logic:** Mag-polling na may delay habang naghihintay ng synchronization.
* **Depende sa tick data:** Kung hindi synchronized, maaaring magbalik ng zero o luma ang `symbol_info_tick()`.
* **Hindi error:** Normal na estado ang `False`, hindi kondisyon ng error.

---

## 🔗 Mga halimbawa ng paggamit

### 1) Suriin kung naka-sync ang symbol

```python

# Status ng synchronization
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Symbol is synchronized")
else:
    print("Symbol is NOT synchronized")
```

### 2) Siguraduhing naka-sync ang symbol bago kumuha ng tick

```python

async def get_synchronized_tick(account, symbol: str):
    """Kunin ang tick data kung naka-sync ang symbol"""

    # Suriin ang synchronization
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Symbol {symbol} not synchronized, selecting...")

        # Select symbol
        await account.symbol_select(symbol, True)

        # Wait a moment for synchronization
        import asyncio
        await asyncio.sleep(1)

        # Re-check
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Failed to synchronize {symbol}")

    # Now safe to get tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# Usage
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Wait for synchronization with timeout

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Wait for symbol to synchronize with timeout"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Check current status
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} synchronized")
            return True

        # Check timeout
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timeout waiting for {symbol} synchronization")
            return False

        # Wait before next check
        await asyncio.sleep(check_interval)

# Usage
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Ready to trade")
else:
    print("Symbol not available")
```

### 4) Batch check multiple symbols

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Check synchronization status for multiple symbols"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Error checking {symbol}: {e}")
            results[symbol] = False

    # Display results
    print(f"{'Symbol':<10} {'Status':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Synchronized" if is_synced else "Not synced"
        print(f"{symbol:<10} {status:<15}")

    return results

# Usage
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Select and wait for synchronization

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Select symbol and wait for synchronization"""

    # First check if already synchronized
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} already synchronized")
        return True

    # Select symbol
    print(f"Selecting {symbol}...")
    await account.symbol_select(symbol, True)

    # Retry with exponential backoff
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synchronized after {attempt + 1} attempt(s)")
            return True

        print(f"Attempt {attempt + 1}/{max_retries}: still waiting...")

    print(f"Failed to synchronize {symbol} after {max_retries} attempts")
    return False

# Usage
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Suriin ang synchronization na may timeout parameter

```python
from datetime import datetime, timedelta, timezone

# Set deadline for the call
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

### 7) I-validate bago mag-trade

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Komprehensibong check na handa na ang symbol sa trading.
    Nagbabalik ng True kung umiiral ang symbol, naka-select, at synchronized.
    """

    # Hakbang 1: Suriin kung umiiral ang symbol
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Symbol {symbol} does not exist")
        return False
    print(f"Symbol exists")

    # Hakbang 2: Suriin kung naka-select
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Symbol not selected, adding to Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Hakbang 3: Suriin ang synchronization
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Waiting for synchronization...")

        # Wait up to 5 seconds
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

# Usage
if await validate_symbol_ready(account, "EURUSD"):
    # Safe to place orders
    print("Proceeding with trade...")
else:
    print("Cannot trade - symbol not ready")
```

---

## 📚 Tingnan din

* [symbol_select](./symbol_select.md) — Pumili/tanggalin ang symbol sa Market Watch
* [symbol_exist](./symbol_exist.md) — Suriin kung umiiral ang symbol
* [symbol_info_tick](./symbol_info_tick.md) — Kunin ang kasalukuyang tick data (kailangan naka-sync ang symbol)
* [symbol_info_integer](./symbol_info_integer.md) — Kunin ang integer properties ng symbol
