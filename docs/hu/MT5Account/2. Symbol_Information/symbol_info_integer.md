# Szimbólum egész tulajdonság lekérése

> **Kérés:** egy szimbólum egész típusú tulajdonságának értéke.

**API információk:**

* **Alacsony szintű API:** `MT5Account.symbol_info_integer(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.MarketInfo`
* **Proto definíció:** `SymbolInfoInteger` (definiálva: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Alacsony szintű kliens (generált):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Egyetlen egész típusú szimbólumtulajdonság (DIGITS, SPREAD, TRADE_MODE stb.).
* **Miért kell.** Konkrét egész értékek anélkül, hogy az összes szimbólumadatot lehúznád.
* **Mikor használd.** Több tulajdonsághoz `symbol_params_many()`. Egy értékhez ez a metódus.

---

## 🎯 Cél

Konkrét egész szimbólumtulajdonságok lekérdezésére:

* Szimbólum digits (tizedesjegyek)
* Aktuális spread pontokban
* Kereskedési és végrehajtási módok
* Időbélyegek (kezdés, lejárat)
* Volumen paraméterek
* Stop és freeze szintek
* Swap rollover beállítások
* Megbízás- és filling módok

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [symbol_info_integer – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Metódus szignatúra

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Kérés üzenet:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Válasz üzenet:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 Bemenet

| Paraméter   | Típus                              | Leírás                               |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (kötelező)                  | Szimbólumnév                               |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Lekérdezendő tulajdonság (DIGITS, SPREAD, etc.) |
| `deadline`    | `datetime` (opcionális)             | A gRPC hívás határideje (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény |

---

## ⬆️ Kimenet

| Mező   | Típus    | Python típus | Leírás                        |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | A tulajdonság egész értéke  |

**Visszatérési érték:** A metódus `SymbolInfoIntegerData` objektumot ad vissza; a kért érték a `.value` mezőben van.

---

## 🧱 Kapcsolódó enumok (a proto-ból)

> **Megjegyzés:** Pythonban a market_info modul enum útvonalát használd.

### `SymbolInfoIntegerProperty`

Definiálva: `mt5-term-api-market-info.proto`.

### Szimbólum állapot és megjelenítés

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | Szimbólum létezik flag |
| `SYMBOL_SELECT` | 7 | Szimbólum kiválasztva a Market Watch-ban |
| `SYMBOL_VISIBLE` | 8 | Szimbólum látható a Market Watch-ban |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Feliratkozási késleltetés |
| `SYMBOL_CUSTOM` | 3 | Egyedi szimbólum flag |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Háttérszín |
| `SYMBOL_CHART_MODE` | 5 | Chart mód |

### Osztályozás

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Szektor |
| `SYMBOL_INDUSTRY` | 2 | Iparág |

### Idő és pontosság

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Utolsó árjegyzés ideje |
| `SYMBOL_TIME_MSC` | 16 | Utolsó árjegyzés ideje milliszekundumban |
| `SYMBOL_DIGITS` | 17 | Tizedesjegyek száma |
| `SYMBOL_START_TIME` | 23 | Szimbólum kezdő időpontja |
| `SYMBOL_EXPIRATION_TIME` | 24 | Szimbólum lejárati ideje |

### Spread és volumen

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Spread érték pontokban |
| `SYMBOL_SPREAD_FLOAT` | 18 | Lebegő spread flag |
| `SYMBOL_VOLUME` | 12 | Utolsó ügylet volumene |
| `SYMBOL_VOLUMEHIGH` | 13 | A nap maximális volumene |
| `SYMBOL_VOLUMELOW` | 14 | A nap minimális volumene |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | DOM-ban megjelenő kérések max. száma |

### Session adat

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Ügyletek száma az aktuális sessionben |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Vételi megbízások száma |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Eladási megbízások száma |

### Kereskedési tulajdonságok

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Szerződésár-számítási mód |
| `SYMBOL_TRADE_MODE` | 22 | Engedélyezett kereskedési mód |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Stopok minimális távolsága |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Távolság a kereskedés befagyasztásához |
| `SYMBOL_TRADE_EXEMODE` | 27 | Ügylet végrehajtási mód |

### Megbízás és lejárat módok

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | Engedélyezett lejárati módok flagjei |
| `SYMBOL_FILLING_MODE` | 32 | Engedélyezett filling módok flagjei |
| `SYMBOL_ORDER_MODE` | 33 | Engedélyezett megbízástípusok flagjei |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Függő megbízások GTC lejárati módja |

### Swap és margin

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Swap számítási modell |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Hét napja a 3 napos swap terheléshez |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Hedged margin számítás a nagyobb lábbal |

### Opciók

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Opció típusa |
| `SYMBOL_OPTION_RIGHT` | 36 | Opció jog (Call/Put) |

**Használat Pythonban:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get symbol digits
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Digits: {digits_data.value}")

# Check spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** Beépített védelem átmeneti gRPC hibák ellen az `execute_with_reconnect` révén.
* **Alap timeout:** Ha a `deadline` `None`, a metódus határozatlan ideig vár (vagy a szerver timeoutjáig).
* **Érték elérése:** A `SymbolInfoIntegerData` objektum `.value` mezője tartalmazza az egészet.
* **Kereskedési módok:** A mód tulajdonságok egész flagként jönnek – jelentéshez lásd az MT5 dokumentációt.
* **Időbélyegek:** TIME és TIME_MSC Unix timestamp (másodperc vagy milliszekundum).
* **Spread egység:** SYMBOL_SPREAD pontokban ad spreadet, nem pip-ban.
* **Logikai flagok:** SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE: 0 vagy 1.

---

## 🔗 Használati példák

### 1) Digits és spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get digits (decimal places)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")  # Output: Digits: 5

# Get spread in points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Output: Spread: 10 points
```

### 2) Ellenőrzés: a szimbólum a Market Watch-ban van-e

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Symbol is in MarketWatch")
else:
    print("Symbol is NOT in MarketWatch")
```

### 3) Kereskedési mód

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Map to trade mode names
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Trade mode: {mode_name} (value: {result.value})")
```

### 4) Utolsó árjegyzés időbélyege

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Get timestamp in seconds
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Convert to datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Last quote time: {quote_time}")

# Or get milliseconds timestamp
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Last quote time (ms precision): {quote_time_msc}")
```

### 5) Ellenőrzés: stops level megbízás előtt

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Minimum stops level: {stops_level} points")
print(f"SL/TP must be at least {stops_level} points away from current price")
```

### 6) Freeze level

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Freeze level: {freeze_level} points")
    print(f"Orders cannot be modified when price is within {freeze_level} points")
else:
    print("No freeze level set")
```

### 7) Engedélyezett megbízástípusok ellenőrzése

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE is a bitfield
order_flags = result.value

# Check specific order types (example flag values)
if order_flags & 1:
    print("Market orders allowed")
if order_flags & 2:
    print("Limit orders allowed")
if order_flags & 4:
    print("Stop orders allowed")
if order_flags & 8:
    print("Stop Limit orders allowed")
```

---

## 📚 Lásd még

* [symbol_info_double](./symbol_info_double.md) – double tulajdonságok
* [symbol_info_string](./symbol_info_string.md) – szöveges tulajdonságok
* [symbol_params_many](./symbol_params_many.md) – minden szimbólum paraméter egyszerre
