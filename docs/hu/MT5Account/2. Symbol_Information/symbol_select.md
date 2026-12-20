# Szimbólum hozzáadása vagy eltávolítása a Piacfigyelőből

> **Kérés:** szimbólum hozzáadása vagy eltávolítása a Piacfigyelő (Market Watch) ablakból, hogy kereskedhető és feliratkozható legyen.

**API információk:**

* **Alacsony szintű API:** `MT5Account.symbol_select(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.MarketInfo`
* **Proto definíció:** `SymbolSelect` (definiálva: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Alacsony szintű kliens (generált):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Szimbólum hozzáadása vagy eltávolítása a Piacfigyelőből (elérhető/nem elérhető kereskedéshez és feliratkozáshoz).
* **Miért kell.** Kereskedés vagy adatfeliratkozás előtt kötelező – az MT5 csak Piacfigyelőben lévő szimbólumokon enged műveletet.
* **Mikor használd.** Kereskedés vagy tick/adat előtt; felesleges szimbólumok takarításakor.

---

## 🎯 Cél

Piacfigyelő kezelése:

* Szimbólum hozzáadása kereskedés előtt
* Árajánlat-feliratkozás engedélyezése
* Nem használt szimbólumok eltávolítása (kevesebb terhelés)
* Kereskedési környezet programozott előkészítése
* Piacfigyelő takarítása munkamenet után
* Műveletekhez szükséges elérhetőség ellenőrzése

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [symbol_select – hogyan működik](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_select_HOW.md)**

---

## Metódus szignatúra

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Kérés üzenet:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Válasz üzenet:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 Bemenet

| Paraméter     | Típus                    | Leírás                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (kötelező)        | Szimbólumnév (pl. „EURUSD”, „BTCUSD”)                  |
| `select`      | `bool` (kötelező)       | `True` = hozzáadás a Piacfigyelőhöz, `False` = eltávolítás          |
| `deadline`    | `datetime` (opcionális)   | A gRPC hívás határideje (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény                    |

---

## ⬆️ Kimenet

| Mező     | Típus   | Python típus | Leírás                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True`, ha sikeres a művelet, `False` ha nem         |

**Visszatérési érték:** `SymbolSelectData` objektum a siker státusszal.

---

## 🧱 Kapcsolódó enumok

Ez a metódus nem használ enumot.

---

## 🧩 Megjegyzések és tippek

* **Kereskedés előtt kötelező:** A szimbólumnak a Piacfigyelőben kell lennie kereskedéshez vagy feliratkozáshoz.
* **Idempotens:** Már kiválasztott hozzáadása vagy már eltávolított törlése is sikert adhat.
* **Nem létező szimbólum:** `success=False`.
* **Piacfigyelő kezelés:** Programozottan szabályozhatod, mi látszik az MT5-ben.
* **Teljesítmény:** Felesleges szimbólumok eltávolítása javíthatja a teljesítményt és csökkenti a hálózati forgalmat.
* **Szimbólumcsoportok:** Pontos név, utótagokkal együtt; kis- és nagybetű érzékeny (általában nagybetű).
* **Siker ellenőrzése:** Mindig nézd a `data.success` mezőt.

---

## 🔗 Használati példák

### 1) Szimbólum hozzáadása a Piacfigyelőhöz (AJÁNLOTT)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Szimbólum hozzáadása kereskedés előtt"""

    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} added to Market Watch")
        return True
    else:
        print(f"Failed to add {symbol} to Market Watch")
        return False

# Használat
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Szimbólum eltávolítása a Piacfigyelőből

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Eltávolítás takarításkor"""

    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} removed from Market Watch")
        return True
    else:
        print(f"Failed to remove {symbol}")
        return False

# Használat
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Több szimbólum hibakezeléssel

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Több szimbólum egyszerre a Piacfigyelőbe"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nAdded: {len(results['added'])}, Failed: {len(results['failed'])}")
    return results

# Használat
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Kereskedési környezet beállítása

```python
async def setup_trading_symbols(account: MT5Account):
    """Szimbólumok előkészítése munkamenet előtt"""

    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Setting up trading environment...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} ready")
        else:
            print(f"  {symbol} FAILED - check symbol name")
            return False

    print("All symbols ready for trading!")
    return True

# Használat
if await setup_trading_symbols(account):
    print("Starting trading strategy...")
```

### 5) Nem használt szimbólumok takarítása

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Minden szimbólum eltávolítása, kivéve a megadottakat"""

    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Removed: {symbol}")

    print(f"\nRemoved {len(removed)} symbols from Market Watch")
    return removed

# Használat
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Kiválasztás timeout-tal

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Kiválasztás határidővel"""

    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "added to" if select else "removed from"
        verb = "add" if select else "remove"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"Failed to {verb} {symbol}")

        return data.success

    except Exception as e:
        print(f"Timeout or error selecting {symbol}: {e}")
        return False

# Használat
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Szimbólumok előkészítése stratégiához

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Piacfigyelő konfigurálása stratégiához

    Args:
        strategy_symbols: {szimbólum: kell-e kiválasztani}
    """

    print("Configuring Market Watch for strategy...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Adding" if should_select else "Removing"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "to" if should_select else "from"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nResults: {success_count} succeeded, {fail_count} failed")

    if fail_count > 0:
        print("WARNING: Some symbols failed - check symbol names")
        return False

    return True

# Használat
strategy_config = {
    "EURUSD": True,
    "GBPUSD": True,
    "USDJPY": True,
    "XAUUSD": False,
    "BTCUSD": False
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch configured successfully!")
```

---

## 📚 Lásd még

* [symbol_exist](./symbol_exist.md) – létezik-e a szimbólum a szerveren
* [symbol_name](./symbol_name.md) – szimbólumnév index alapján
* [symbols_total](./symbols_total.md) – szimbólumok száma
* [symbol_info_tick](./symbol_info_tick.md) – tick adat (előbb ki kell választani a szimbólumot)