# Szimbólum szöveges tulajdonság lekérése

> **Kérés:** egy szimbólum szöveges típusú tulajdonságának értéke.

**API információk:**

* **Alacsony szintű API:** `MT5Account.symbol_info_string(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.MarketInfo`
* **Proto definíció:** `SymbolInfoString` (definiálva: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Alacsony szintű kliens (generált):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Egyetlen szöveges szimbólumtulajdonság (DESCRIPTION, CURRENCY_BASE, PATH stb.).
* **Miért kell.** Pénznemkódok, leírások, metaadatok célzott lekérése.
* **Mikor használd.** Több tulajdonsághoz `symbol_params_many()`. Egy értékhez ez a metódus.

---

## 🎯 Cél

Konkrét szöveges szimbólumtulajdonságok lekérdezésére:

* Szimbólum leírás és megjelenített nevek
* Pénznemkódok (base, profit, margin)
* Szimbólum útvonal és kategorizálás
* Tőzsde és ISIN adat
* Képlet és metaadat
* Bank és ország információ

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [symbol_info_string – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Metódus szignatúra

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Kérés üzenet:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Válasz üzenet:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 Bemenet

| Paraméter   | Típus                             | Leírás                                    |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (kötelező)                 | Szimbólumnév                                    |
| `property`  | `SymbolInfoStringProperty` (enum) | Lekérdezendő tulajdonság (DESCRIPTION, PATH, etc.) |
| `deadline`    | `datetime` (opcionális)             | A gRPC hívás határideje (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény |

---

## ⬆️ Kimenet

| Mező   | Típus     | Python típus | Leírás                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | A tulajdonság szöveges értéke   |

**Visszatérési érték:** A metódus `SymbolInfoStringData` objektumot ad vissza; a kért érték a `.value` mezőben van.

---

## 🧱 Kapcsolódó enumok (a proto-ból)

> **Megjegyzés:** Pythonban a market_info modul enum útvonalát használd.

### `SymbolInfoStringProperty`

Definiálva: `mt5-term-api-market-info.proto`.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Szimbólum alapja |
| `SYMBOL_CATEGORY` | 1 | Szimbólum kategória |
| `SYMBOL_COUNTRY` | 2 | Szimbólum országa |
| `SYMBOL_SECTOR_NAME` | 3 | Szektor neve |
| `SYMBOL_INDUSTRY_NAME` | 4 | Iparág neve |
| `SYMBOL_CURRENCY_BASE` | 5 | Bázis pénznem |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Profit pénznem |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Margin pénznem |
| `SYMBOL_BANK` | 8 | Feed bank |
| `SYMBOL_DESCRIPTION` | 9 | Szimbólum leírása |
| `SYMBOL_EXCHANGE` | 10 | Tőzsde neve |
| `SYMBOL_FORMULA` | 11 | Képlet egyedi szimbólumokhoz |
| `SYMBOL_ISIN` | 12 | ISIN kód |
| `SYMBOL_PAGE` | 13 | Weboldal URL |
| `SYMBOL_PATH` | 14 | Szimbólum útvonala a fában |

**Használat Pythonban:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get symbol description
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Description: {desc.value}")

# Get currency pair
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Pair: {base.value}/{profit.value}")
```

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** Beépített védelem átmeneti gRPC hibák ellen az `execute_with_reconnect` révén.
* **Alap timeout:** Ha a `deadline` `None`, a metódus határozatlan ideig vár (vagy a szerver timeoutjáig).
* **Érték elérése:** A `SymbolInfoStringData` objektum `.value` mezője a szöveget tartalmazza.
* **Pénznem mezők:** CURRENCY_BASE, CURRENCY_PROFIT, CURRENCY_MARGIN fontos margin- és profit számításhoz.
* **Útvonal formátum:** SYMBOL_PATH backslash elválasztót használ (pl. „Forex\\Majors\\EURUSD”).
* **Üres értékek:** Egyes mezők üres stringet adhatnak, ha a bróker nem töltötte ki.
* **ISIN:** Elsősorban részvényeknél és kötvényeknél érhető el.

---

## 🔗 Használati példák

### 1) Szimbólumleírás

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get symbol description
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Description: {result.value}")  # Output: Description: Euro vs US Dollar
```

### 2) Deviza-hármas (base, profit, margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get all three currency codes
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"XAUUSD Currencies:")
print(f"  Base: {base.value}")      # XAU (Gold)
print(f"  Profit: {profit.value}")  # USD
print(f"  Margin: {margin.value}")  # USD
```

### 3) Szimbólumútvonal és hierarchia

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Parse path hierarchy
path = result.value
folders = path.split("\\")

print(f"Symbol Path: {path}")
print(f"Hierarchy: {' > '.join(folders)}")
# Output: Hierarchy: Forex > Majors > EURUSD
```

### 4) ISIN kód részvényekhez

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL ISIN: {result.value}")
else:
    print("ISIN not available")
```

### 5) Tőzsdenév

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Exchange: {result.value}")
```

### 6) Szimbólum metaadat megjelenítése

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Display comprehensive string metadata for a symbol"""

    # Get description
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Get path
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Get currencies
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Symbol Metadata: {symbol}")
    print(f"  Description: {desc.value}")
    print(f"  Path: {path.value}")
    print(f"  Base Currency: {base_curr.value}")
    print(f"  Profit Currency: {profit_curr.value}")

# Usage
await display_symbol_metadata(account, "EURUSD")
```

### 7) Szimbólum timeouttal

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"Description: {result.value}")
except Exception as e:
    print(f"Timeout or error: {e}")
```

---

## 📚 Lásd még

* [symbol_info_double](./symbol_info_double.md) – double tulajdonságok
* [symbol_info_integer](./symbol_info_integer.md) – egész tulajdonságok
* [symbol_params_many](./symbol_params_many.md) – minden szimbólum paraméter egyszerre
