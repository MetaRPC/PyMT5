# Hent integer-egenskab for symbol

> **Anmodning:** hent en egenskabsværdi af typen integer for et symbol.

**API-information:**

* **Low-level API:** `MT5Account.symbol_info_integer(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolInfoInteger` (defineret i `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Low-level-klient (genereret):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent en enkelt egenskabsværdi af typen integer for et symbol (DIGITS, SPREAD, TRADE_MODE osv.).
* **Hvorfor du har brug for det.** Hent specifikke integer-egenskaber for symboler uden at hente alle symboldata.
* **Hvornår det skal bruges.** Brug `symbol_params_many()` til flere egenskaber. Brug denne metode til forespørgsler på en enkelt egenskab.

---

## 🎯 Formål

Brug det til at forespørge specifikke integer-egenskaber for symboler:

* Hent symbolets digits (antal decimaler)
* Tjek aktuelt spread i points
* Forespørg trading-modes og execution-modes
* Hent tidsstempler (starttid, udløb)
* Tjek volumenparametre
* Hent trade-stops og freeze-niveauer
* Forespørg swap-rollover-indstillinger
* Overvåg order- og filling-modes

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [symbol_info_integer - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Metodesignatur

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Request message:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Reply message:**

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

## 🔽 Input

| Parameter   | Type                              | Beskrivelse                               |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (påkrævet)                  | Symbolnavn                                |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Egenskab der skal hentes (DIGITS, SPREAD osv.) |
| `deadline`    | `datetime` (valgfri)             | Deadline for gRPC-kaldet (UTC-datetime) |
| `cancellation_event` | `asyncio.Event` (valgfri) | Event til at annullere operationen |

---

## ⬆️ Output

| Felt    | Type    | Python-type | Beskrivelse                        |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | Egenskabens heltalsværdi           |

**Returværdi:** Metoden returnerer et `SymbolInfoIntegerData`-objekt med et `value`-felt, der indeholder den forespurgte egenskab.

---

## 🧱 Relaterede enums (fra proto)

> **Bemærk:** I Python-kode bruges den fulde enum-sti fra market_info-modulet.

### `SymbolInfoIntegerProperty`

Defineret i `mt5-term-api-market-info.proto`.

### Symbolstatus og visning

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | Flag for om symbolet findes |
| `SYMBOL_SELECT` | 7 | Symbol valgt i MarketWatch |
| `SYMBOL_VISIBLE` | 8 | Symbol synligt i MarketWatch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Abonnementsforsinkelse |
| `SYMBOL_CUSTOM` | 3 | Flag for custom-symbol |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Baggrundsfarve |
| `SYMBOL_CHART_MODE` | 5 | Chart-mode |

### Klassifikation

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Sektor |
| `SYMBOL_INDUSTRY` | 2 | Branche |

### Tid og præcision

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Tidspunkt for seneste kurs |
| `SYMBOL_TIME_MSC` | 16 | Tidspunkt for seneste kurs i millisekunder |
| `SYMBOL_DIGITS` | 17 | Antal decimaler efter kommaet |
| `SYMBOL_START_TIME` | 23 | Symbolets starttid |
| `SYMBOL_EXPIRATION_TIME` | 24 | Symbolets udløbstid |

### Spread og volumen

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Spread-værdi i points |
| `SYMBOL_SPREAD_FLOAT` | 18 | Flag for flydende spread |
| `SYMBOL_VOLUME` | 12 | Volumen for seneste handel |
| `SYMBOL_VOLUMEHIGH` | 13 | Maksimalt volumen for dagen |
| `SYMBOL_VOLUMELOW` | 14 | Minimalt volumen for dagen |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | Maksimalt antal anmodninger vist i DOM |

### Session-data

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Antal handler i den aktuelle session |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Antal buy-ordrer |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Antal sell-ordrer |

### Handelsegenskaber

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Beregningsmode for kontraktpris |
| `SYMBOL_TRADE_MODE` | 22 | Tilladt trading-mode for symbolet |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Minimal afstand for stops |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Afstand til at fryse handelsoperationer |
| `SYMBOL_TRADE_EXEMODE` | 27 | Execution-mode for handel |

### Order- og udløbs-modes

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | Flags for tilladte udløbs-modes |
| `SYMBOL_FILLING_MODE` | 32 | Flags for tilladte filling-modes |
| `SYMBOL_ORDER_MODE` | 33 | Flags for tilladte ordretyper |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Udløb af afventende ordrer i GTC-mode |

### Swap og margin

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Beregningsmodel for swap |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Ugedag hvor der opkræves 3-dages swap |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Beregn hedged margin ud fra det største leg |

### Optioner

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Optionstype |
| `SYMBOL_OPTION_RIGHT` | 36 | Optionsret (Call/Put) |

**Brug i Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent symbolets digits
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Digits: {digits_data.value}")

# Tjek spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 Noter og tips

* **Automatisk genopkobling:** Indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Standard-timeout:** Hvis `deadline` er `None`, venter metoden i det uendelige (eller indtil server-timeout).
* **Tilgå værdien:** Det returnerede `SymbolInfoIntegerData`-objekt har et `.value`-felt, der indeholder heltallet.
* **Trading-modes:** Mode-egenskaber returnerer integer-flags - se MT5-dokumentationen for betydningen af flagene.
* **Tidsstempler:** TIME- og TIME_MSC-egenskaber returnerer Unix-tidsstempler (sekunder eller millisekunder).
* **Spread-enheder:** SYMBOL_SPREAD returnerer spread i points, ikke pips.
* **Boolske flags:** Egenskaber som SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE returnerer 0 eller 1.

---

## 🔗 Eksempler på brug

### 1) Hent symbolets digits og spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent digits (antal decimaler)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")  # Output: Digits: 5

# Hent spread i points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Output: Spread: 10 points
```

### 2) Tjek om et symbol er valgt i MarketWatch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Symbolet er i MarketWatch")
else:
    print("Symbolet er IKKE i MarketWatch")
```

### 3) Hent trade-mode

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Map til navne på trade-modes
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Trade-mode: {mode_name} (værdi: {result.value})")
```

### 4) Hent tidsstempel for seneste kurs

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Hent tidsstempel i sekunder
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Konvertér til datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Tidspunkt for seneste kurs: {quote_time}")

# Eller hent tidsstempel i millisekunder
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Tidspunkt for seneste kurs (ms-præcision): {quote_time_msc}")
```

### 5) Tjek stops-niveau før placering af ordre

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Minimalt stops-niveau: {stops_level} points")
print(f"SL/TP skal være mindst {stops_level} points væk fra den aktuelle pris")
```

### 6) Hent freeze-niveau

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Freeze-niveau: {freeze_level} points")
    print(f"Ordrer kan ikke ændres, når prisen er inden for {freeze_level} points")
else:
    print("Intet freeze-niveau sat")
```

### 7) Tjek tilladte ordretyper

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE er et bitfield
order_flags = result.value

# Tjek specifikke ordretyper (eksempel på flag-værdier)
if order_flags & 1:
    print("Market-ordrer tilladt")
if order_flags & 2:
    print("Limit-ordrer tilladt")
if order_flags & 4:
    print("Stop-ordrer tilladt")
if order_flags & 8:
    print("Stop Limit-ordrer tilladt")
```

---

## 📚 Se også

* [symbol_info_double](./symbol_info_double.md) - Hent double-egenskaber
* [symbol_info_string](./symbol_info_string.md) - Hent string-egenskaber
* [symbol_params_many](./symbol_params_many.md) - Hent alle symbolparametre på én gang
