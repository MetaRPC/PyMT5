# Hämta string-egenskap för symbol

> **Begäran:** hämta värdet för en egenskap av string-typ för en symbol.

**API-information:**

* **Low-level API:** `MT5Account.symbol_info_string(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolInfoString` (definierad i `mt5-term-api-market-info.proto`)

### RPC

* **Tjänst:** `mt5_term_api.MarketInfo`
* **Metod:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Lågnivåklient (genererad):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta ett enda värde av string-typ för en symbol (DESCRIPTION, CURRENCY_BASE, PATH, osv.).
* **Varför du behöver det.** Hämta specifika textegenskaper för en symbol, såsom valutakoder, beskrivningar och metadata.
* **När du använder det.** Använd `symbol_params_many()` för flera egenskaper. Använd den här metoden för frågor om en enda egenskap.

---

## 🎯 Syfte

Använd den för att fråga efter specifika string-egenskaper för en symbol:

* Hämta symbolbeskrivning och visningsnamn
* Hämta valutakoder (bas, vinst, marginal)
* Kontrollera symbolsökväg och kategorisering
* Hämta börs- och ISIN-information
* Fråga efter symbolens formel och metadata
* Kontrollera bank- och landsinformation

---

## 📚 Tutorial

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [symbol_info_string - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Metodsignatur

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Begäranmeddelande:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter   | Typ                              | Beskrivning                                    |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (obligatorisk)             | Symbolnamn                                     |
| `property`  | `SymbolInfoStringProperty` (enum) | Egenskap att hämta (DESCRIPTION, PATH, osv.) |
| `deadline`    | `datetime` (valfri)             | Deadline för gRPC-anropet (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (valfri) | Händelse för att avbryta operationen |

---

## ⬆️ Utdata

| Field   | Type     | Python Type | Beskrivning                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | Egenskapens strängvärde            |

**Returvärde:** metoden returnerar ett `SymbolInfoStringData`-objekt med fältet `value` som innehåller den begärda egenskapen.

---

## 🧱 Relaterade enums (från proto)

> **Obs!** I Python-kod använder du den fullständiga enum-sökvägen från market_info-modulen.

### `SymbolInfoStringProperty`

Definierad i `mt5-term-api-market-info.proto`.

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Symbolens bas |
| `SYMBOL_CATEGORY` | 1 | Symbolkategori |
| `SYMBOL_COUNTRY` | 2 | Symbolens land |
| `SYMBOL_SECTOR_NAME` | 3 | Sektornamn |
| `SYMBOL_INDUSTRY_NAME` | 4 | Branschnamn |
| `SYMBOL_CURRENCY_BASE` | 5 | Basvaluta |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Vinstvaluta |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Marginalvaluta |
| `SYMBOL_BANK` | 8 | Leverantörsbank |
| `SYMBOL_DESCRIPTION` | 9 | Symbolbeskrivning |
| `SYMBOL_EXCHANGE` | 10 | Börsnamn |
| `SYMBOL_FORMULA` | 11 | Formel för anpassade symboler |
| `SYMBOL_ISIN` | 12 | ISIN-kod |
| `SYMBOL_PAGE` | 13 | URL till webbsida |
| `SYMBOL_PATH` | 14 | Symbolsökväg i symbolträdet |

**Användning i Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hämta symbolbeskrivning
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Beskrivning: {desc.value}")

# Hämta valutapar
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Par: {base.value}/{profit.value}")
```

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** Inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Standard-timeout:** Om `deadline` är `None` väntar metoden på obestämd tid (eller tills serverns timeout inträffar).
* **Åtkomst till värdet:** Det returnerade `SymbolInfoStringData`-objektet har ett `.value`-fält som innehåller strängen.
* **Valutaegenskaper:** CURRENCY_BASE, CURRENCY_PROFIT och CURRENCY_MARGIN är avgörande för beräkningar av marginal och vinst.
* **Sökvägsformat:** SYMBOL_PATH använder omvänt snedstreck som avgränsare (t.ex. "Forex\\Majors\\EURUSD").
* **Tomma värden:** Vissa egenskaper kan returnera tomma strängar om de inte har angetts av brokern.
* **ISIN-koder:** Endast tillgängliga för värdepapper som aktier och obligationer.

---

## 🔗 Användningsexempel

### 1) Hämta symbolbeskrivning

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hämta symbolbeskrivning
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Beskrivning: {result.value}")  # Utdata: Beskrivning: Euro vs US Dollar
```

### 2) Hämta valutatriplett (bas, vinst, marginal)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hämta alla tre valutakoderna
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

print(f"XAUUSD-valutor:")
print(f"  Bas: {base.value}")      # XAU (Guld)
print(f"  Vinst: {profit.value}")  # USD
print(f"  Marginal: {margin.value}")  # USD
```

### 3) Hämta symbolsökväg och tolka hierarkin

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Tolka sökvägshierarkin
path = result.value
folders = path.split("\\")

print(f"Symbolsökväg: {path}")
print(f"Hierarki: {' > '.join(folders)}")
# Utdata: Hierarki: Forex > Majors > EURUSD
```

### 4) Hämta ISIN-kod för aktier

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL ISIN: {result.value}")
else:
    print("ISIN inte tillgänglig")
```

### 5) Hämta börsnamn

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Börs: {result.value}")
```

### 6) Visa symbolens metadata

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Visa omfattande string-metadata för en symbol"""

    # Hämta beskrivning
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Hämta sökväg
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Hämta valutor
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Symbolens metadata: {symbol}")
    print(f"  Beskrivning: {desc.value}")
    print(f"  Sökväg: {path.value}")
    print(f"  Basvaluta: {base_curr.value}")
    print(f"  Vinstvaluta: {profit_curr.value}")

# Användning
await display_symbol_metadata(account, "EURUSD")
```

### 7) Hämta symbol med timeout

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
    print(f"Beskrivning: {result.value}")
except Exception as e:
    print(f"Timeout eller fel: {e}")
```

---

## 📚 Se även

* [symbol_info_double](./symbol_info_double.md) - Hämta double-egenskaper
* [symbol_info_integer](./symbol_info_integer.md) - Hämta integer-egenskaper
* [symbol_params_many](./symbol_params_many.md) - Hämta alla symbolparametrar på en gång
