# Hämta integer-egenskap för symbol

> **Begäran:** hämta värdet för en egenskap av integer-typ för en symbol.

**API-information:**

* **Low-level API:** `MT5Account.symbol_info_integer(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolInfoInteger` (definierad i `mt5-term-api-market-info.proto`)

### RPC

* **Tjänst:** `mt5_term_api.MarketInfo`
* **Metod:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Lågnivåklient (genererad):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta ett enda värde av integer-typ för en symbol (DIGITS, SPREAD, TRADE_MODE, osv.).
* **Varför du behöver det.** Hämta specifika integer-egenskaper för en symbol utan att hämta alla symboldata.
* **När du använder det.** Använd `symbol_params_many()` för flera egenskaper. Använd den här metoden för frågor om en enda egenskap.

---

## 🎯 Syfte

Använd den för att fråga efter specifika integer-egenskaper för en symbol:

* Hämta symbolens siffror (decimaler)
* Kontrollera aktuell spread i points
* Fråga efter handelslägen och utförandelägen
* Hämta tidsstämplar (starttid, utgång)
* Kontrollera volymparametrar
* Hämta trade stops- och freeze-nivåer
* Fråga efter swap-rollover-inställningar
* Övervaka order- och fyllningslägen

---

## 📚 Tutorial

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [symbol_info_integer - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Metodsignatur

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Begäranmeddelande:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter   | Typ                               | Beskrivning                               |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (obligatorisk)              | Symbolnamn                                |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Egenskap att hämta (DIGITS, SPREAD, osv.) |
| `deadline`    | `datetime` (valfri)             | Deadline för gRPC-anropet (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (valfri) | Händelse för att avbryta operationen |

---

## ⬆️ Utdata

| Field   | Type    | Python Type | Beskrivning                        |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | Egenskapens heltalsvärde           |

**Returvärde:** metoden returnerar ett `SymbolInfoIntegerData`-objekt med fältet `value` som innehåller den begärda egenskapen.

---

## 🧱 Relaterade enums (från proto)

> **Obs!** I Python-kod använder du den fullständiga enum-sökvägen från market_info-modulen.

### `SymbolInfoIntegerProperty`

Definierad i `mt5-term-api-market-info.proto`.

### Symbolstatus och visning

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | Flagga för att symbolen finns |
| `SYMBOL_SELECT` | 7 | Symbol vald i MarketWatch |
| `SYMBOL_VISIBLE` | 8 | Symbol synlig i MarketWatch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Prenumerationsfördröjning |
| `SYMBOL_CUSTOM` | 3 | Flagga för anpassad symbol |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Bakgrundsfärg |
| `SYMBOL_CHART_MODE` | 5 | Diagramläge |

### Klassificering

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Sektor |
| `SYMBOL_INDUSTRY` | 2 | Bransch |

### Tid och precision

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Tid för senaste notering |
| `SYMBOL_TIME_MSC` | 16 | Tid för senaste notering i millisekunder |
| `SYMBOL_DIGITS` | 17 | Antal siffror efter decimaltecken |
| `SYMBOL_START_TIME` | 23 | Symbolens starttid |
| `SYMBOL_EXPIRATION_TIME` | 24 | Symbolens utgångstid |

### Spread och volym

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Spread-värde i points |
| `SYMBOL_SPREAD_FLOAT` | 18 | Flagga för rörlig spread |
| `SYMBOL_VOLUME` | 12 | Volym för senaste affär |
| `SYMBOL_VOLUMEHIGH` | 13 | Högsta volym för dagen |
| `SYMBOL_VOLUMELOW` | 14 | Lägsta volym för dagen |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | Högsta antal förfrågningar som visas i DOM |

### Sessionsdata

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Antal affärer i aktuell session |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Antal köporder |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Antal säljorder |

### Handelsegenskaper

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Beräkningsläge för kontraktspris |
| `SYMBOL_TRADE_MODE` | 22 | Tillåtet handelsläge för symbolen |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Minsta avstånd för stops |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Avstånd för att frysa handelsoperationer |
| `SYMBOL_TRADE_EXEMODE` | 27 | Utförandeläge för affärer |

### Order- och utgångslägen

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | Flaggor för tillåtna utgångslägen |
| `SYMBOL_FILLING_MODE` | 32 | Flaggor för tillåtna fyllningslägen |
| `SYMBOL_ORDER_MODE` | 33 | Flaggor för tillåtna ordertyper |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Utgång för väntande order i GTC-läge |

### Swap och marginal

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Beräkningsmodell för swap |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Veckodag då 3 dagars swap debiteras |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Beräkning av hedgad marginal med det större benet |

### Optioner

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Optionstyp |
| `SYMBOL_OPTION_RIGHT` | 36 | Optionsrätt (Call/Put) |

**Användning i Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hämta symbolens siffror
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Siffror: {digits_data.value}")

# Kontrollera spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** Inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Standard-timeout:** Om `deadline` är `None` väntar metoden på obestämd tid (eller tills serverns timeout inträffar).
* **Åtkomst till värdet:** Det returnerade `SymbolInfoIntegerData`-objektet har ett `.value`-fält som innehåller heltalet.
* **Handelslägen:** Lägesegenskaper returnerar heltalsflaggor – se MT5-dokumentationen för flaggornas betydelse.
* **Tidsstämplar:** Egenskaperna TIME och TIME_MSC returnerar Unix-tidsstämplar (sekunder eller millisekunder).
* **Spread-enheter:** SYMBOL_SPREAD returnerar spread i points, inte pips.
* **Booleska flaggor:** Egenskaper som SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE returnerar 0 eller 1.

---

## 🔗 Användningsexempel

### 1) Hämta symbolens siffror och spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hämta siffror (decimaler)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Siffror: {result.value}")  # Utdata: Siffror: 5

# Hämta spread i points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Utdata: Spread: 10 points
```

### 2) Kontrollera om symbolen är vald i MarketWatch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Symbolen finns i MarketWatch")
else:
    print("Symbolen finns INTE i MarketWatch")
```

### 3) Hämta handelsläge

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Koppla till namn på handelslägen
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Handelsläge: {mode_name} (värde: {result.value})")
```

### 4) Hämta tidsstämpel för senaste notering

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Hämta tidsstämpel i sekunder
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Konvertera till datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Tid för senaste notering: {quote_time}")

# Eller hämta tidsstämpel i millisekunder
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Tid för senaste notering (ms-precision): {quote_time_msc}")
```

### 5) Kontrollera stops-nivå före order

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Minsta stops-nivå: {stops_level} points")
print(f"SL/TP måste vara minst {stops_level} points från aktuellt pris")
```

### 6) Hämta freeze-nivå

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Freeze-nivå: {freeze_level} points")
    print(f"Order kan inte ändras när priset är inom {freeze_level} points")
else:
    print("Ingen freeze-nivå inställd")
```

### 7) Kontrollera tillåtna ordertyper

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE är ett bitfält
order_flags = result.value

# Kontrollera specifika ordertyper (exempel på flaggvärden)
if order_flags & 1:
    print("Market-order tillåtna")
if order_flags & 2:
    print("Limit-order tillåtna")
if order_flags & 4:
    print("Stop-order tillåtna")
if order_flags & 8:
    print("Stop Limit-order tillåtna")
```

---

## 📚 Se även

* [symbol_info_double](./symbol_info_double.md) - Hämta double-egenskaper
* [symbol_info_string](./symbol_info_string.md) - Hämta string-egenskaper
* [symbol_params_many](./symbol_params_many.md) - Hämta alla symbolparametrar på en gång
