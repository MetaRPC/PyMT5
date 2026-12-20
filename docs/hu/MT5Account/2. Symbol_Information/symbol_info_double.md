# Szimbólum double tulajdonság lekérése

> **Kérés:** egy szimbólum double típusú tulajdonságának értéke.

**API információk:**

* **Alacsony szintű API:** `MT5Account.symbol_info_double(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.MarketInfo`
* **Proto definíció:** `SymbolInfoDouble` (definiálva: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Alacsony szintű kliens (generált):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Egyetlen double típusú szimbólumtulajdonság (BID, ASK, VOLUME stb.).
* **Miért kell.** Konkrét numerikus értékek anélkül, hogy az összes szimbólumadatot lehúznád.
* **Mikor használd.** Több tulajdonsághoz `symbol_params_many()`. Egy értékhez ez a metódus.

---

## 🎯 Cél

Konkrét double szimbólumtulajdonságok lekérdezésére:

* Aktuális BID/ASK árak
* Kereskedési volumenek ellenőrzése
* Margin követelmények
* Swap ráták
* Tick értékek és szerződés méret
* Session árak és limitok monitorozása

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [symbol_info_double – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Metódus szignatúra

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Kérés üzenet:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Válasz üzenet:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 Bemenet

| Paraméter   | Típus                            | Leírás                          |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (kötelező)                | Szimbólumnév                          |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Lekérdezendő tulajdonság (BID, ASK stb.) |
| `deadline`    | `datetime` (opcionális)   | A gRPC hívás határideje (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény                    |

---

## ⬆️ Kimenet – `SymbolInfoDoubleData`

| Mező   | Típus     | Python típus | Leírás                          |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | A kért tulajdonság értéke  |

**Visszatérési érték:** A metódus `SymbolInfoDoubleData` objektumot ad vissza; a numerikus érték a `.value` attribútumon érhető el.

## 🧱 Kapcsolódó enumok (a proto-ból)

> **Megjegyzés:** Pythonban a market_info modul enum útvonalát használd.

### `SymbolInfoDoubleProperty`

Definiálva: `mt5-term-api-market-info.proto`.

### Ártulajdonságok

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Aktuális Bid ár |
| `SYMBOL_BIDHIGH` | 1 | A nap maximális Bid ára |
| `SYMBOL_BIDLOW` | 2 | A nap minimális Bid ára |
| `SYMBOL_ASK` | 3 | Aktuális Ask ár |
| `SYMBOL_ASKHIGH` | 4 | A nap maximális Ask ára |
| `SYMBOL_ASKLOW` | 5 | A nap minimális Ask ára |
| `SYMBOL_LAST` | 6 | Utolsó ügylet ára |
| `SYMBOL_LASTHIGH` | 7 | A nap maximális Last ára |
| `SYMBOL_LASTLOW` | 8 | A nap minimális Last ára |

### Volumen tulajdonságok

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | A nap valós volumene |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | A nap maximális valós volumene |
| `SYMBOL_VOLUMELOW_REAL` | 11 | A nap minimális valós volumene |
| `SYMBOL_VOLUME_MIN` | 22 | Minimális ügyleti volumen |
| `SYMBOL_VOLUME_MAX` | 23 | Maximális ügyleti volumen |
| `SYMBOL_VOLUME_STEP` | 24 | Minimális volumenlépés |
| `SYMBOL_VOLUME_LIMIT` | 25 | Maximális összesített volumen |

### Kereskedési tulajdonságok

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | Szimbólum point érték |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Kiszámított tick ár pozícióhoz |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Kiszámított tick ár profithoz |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Kiszámított tick ár veszteséghez |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Minimális árváltozás |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Kereskedési szerződés méret |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Felhalmozott kamat |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Névérték |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Likviditási ráta |

### Swap ráták

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Long swap érték |
| `SYMBOL_SWAP_SHORT` | 27 | Short swap érték |
| `SYMBOL_SWAP_SUNDAY` | 28 | Swap érték vasárnapra |
| `SYMBOL_SWAP_MONDAY` | 29 | Swap érték hétfőre |
| `SYMBOL_SWAP_TUESDAY` | 30 | Swap érték keddre |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Swap érték szerdára |
| `SYMBOL_SWAP_THURSDAY` | 32 | Swap érték csütörtökre |
| `SYMBOL_SWAP_FRIDAY` | 33 | Swap érték péntekre |
| `SYMBOL_SWAP_SATURDAY` | 34 | Swap érték szombatra |

### Margin követelmények

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Kezdeti margin |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Fenntartó margin |
| `SYMBOL_MARGIN_HEDGED` | 48 | Hedged margin |

### Session tulajdonságok

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Aktuális session összesített volumene |
| `SYMBOL_SESSION_TURNOVER` | 38 | Aktuális session forgalma |
| `SYMBOL_SESSION_INTEREST` | 39 | Összesített nyitott interest |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Vételi megbízások aktuális volumene |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Eladási megbízások aktuális volumene |
| `SYMBOL_SESSION_OPEN` | 42 | Aktuális session nyitó ára |
| `SYMBOL_SESSION_CLOSE` | 43 | Aktuális session záró ára |
| `SYMBOL_SESSION_AW` | 44 | Súlyozott átlagár |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Aktuális session elszámolási ára |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Aktuális session minimális ára |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Aktuális session maximális ára |

### Árelemzés és opciók

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Opció strike ár |
| `SYMBOL_PRICE_CHANGE` | 49 | Árváltozás %-ban |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Árvolatilitás %-ban |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Elméleti opcióár |
| `SYMBOL_PRICE_DELTA` | 52 | Opció/warrant delta |
| `SYMBOL_PRICE_THETA` | 53 | Opció/warrant theta |
| `SYMBOL_PRICE_GAMMA` | 54 | Opció/warrant gamma |
| `SYMBOL_PRICE_VEGA` | 55 | Opció/warrant vega |
| `SYMBOL_PRICE_RHO` | 56 | Opció/warrant rho |
| `SYMBOL_PRICE_OMEGA` | 57 | Opció/warrant omega |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Opció/warrant érzékenység |
| `SYMBOL_COUNT` | 59 | Tulajdonságok összes száma |

**Használat Pythonban:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Árkonstansok
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Metódushívásban
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** Beépített védelem átmeneti gRPC hibák ellen az `execute_with_reconnect` révén.
* **Alap timeout:** Ha a `deadline` `None`, a metódus határozatlan ideig vár (vagy a szerver timeoutjáig).
* **Tulajdonság elérhetőség:** Nem minden tulajdonság érhető el minden szimbólumnál – nézd a bróker dokumentációját.
* **Tick értékek:** Pontos P/L-hez használd a `SYMBOL_TRADE_TICK_VALUE` tulajdonságokat.
* **Volumenlimitok:** Megbízás előtt ellenőrizd `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX`, `SYMBOL_VOLUME_STEP`.

---

## 🔗 Használati példák

### 1) BID és ASK árak

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get BID price (short format - recommended)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# Get ASK price
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Calculate spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) Volumenlimitok kereskedéshez

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Get volume constraints for a symbol"""

    # Get minimum volume
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Get maximum volume
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Get volume step
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Volume limits for {symbol}:")
    print(f"  Min: {min_vol_data.value:.2f} lots")
    print(f"  Max: {max_vol_data.value:.2f} lots")
    print(f"  Step: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Usage:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) Swap ráták

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Get long and short swap rates"""

    # Get long swap
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Get short swap
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap for {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Usage:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) Tick méret és szerződés méret

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Get tick size and contract size for precise calculations"""

    # Get tick size (minimal price change)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Get contract size
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Get point value
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Trading specs for {symbol}:")
    print(f"  Tick size: {tick_size_data.value}")
    print(f"  Contract size: {contract_size_data.value}")
    print(f"  Point value: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Usage:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Ár a session limiten belül van-e

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Check if price is within current session limits"""

    # Get session price limits
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] Price {price} is within limits [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Price {price} is outside limits [{min_price}, {max_price}]")
        return False

# Usage:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Gyakori minták

### Volumen validálás megbízás előtt

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Validate volume meets symbol requirements"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Check range
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Volume {volume} outside range [{min_vol}, {max_vol}]")
        return False

    # Check step
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Volume {volume} doesn't match step {step}")
        return False

    return True
```

### Aktuális piaci ár

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Get current market price for buy or sell"""

    if side.upper() == "BUY":
        # For buy orders, use ASK price
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # For sell orders, use BID price
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Lásd még

* [symbol_info_integer](./symbol_info_integer.md) – egész tulajdonságok
* [symbol_info_string](./symbol_info_string.md) – szöveges tulajdonságok
* [symbol_params_many](./symbol_params_many.md) – minden szimbólum paraméter egyszerre
