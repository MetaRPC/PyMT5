# Geheel getal-eigenschap van een symbool ophalen

> **Verzoek:** de waarde van een eigenschap van het type geheel getal voor een symbool ophalen.

**API-informatie:**

* **Low-level API:** `MT5Account.symbol_info_integer(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definitie:** `SymbolInfoInteger` (gedefinieerd in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Low-level client (gegenereerd):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Haal de waarde van één geheel getal-eigenschap voor een symbool op (DIGITS, SPREAD, TRADE_MODE, enz.).
* **Waarom je het nodig hebt.** Haal specifieke geheel getal-symbooleigenschappen op zonder alle symboolgegevens op te halen.
* **Wanneer te gebruiken.** Gebruik `symbol_params_many()` voor meerdere eigenschappen. Gebruik deze methode voor het opvragen van één eigenschap.

---

## 🎯 Doel

Gebruik het om specifieke geheel getal-eigenschappen van een symbool op te vragen:

* Haal het aantal decimalen van het symbool op
* Controleer de huidige spread in points
* Vraag de handelsmodi en uitvoeringsmodi op
* Haal tijdstempels op (starttijd, vervaldatum)
* Controleer de volumeparameters
* Haal de trade stops en freeze-niveaus op
* Vraag de swap-rollover-instellingen op
* Bewaak de order- en filling-modi

---

## 📚 Tutorial

Voor een gedetailleerde uitleg regel voor regel met voorbeelden, zie:
**-> [symbol_info_integer - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Methodehandtekening

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Verzoekbericht:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter   | Type                              | Beschrijving                              |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (vereist)                   | Symboolnaam                               |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Op te halen eigenschap (DIGITS, SPREAD, enz.) |
| `deadline`    | `datetime` (optioneel)             | Deadline voor de gRPC-aanroep (UTC-datetime) |
| `cancellation_event` | `asyncio.Event` (optioneel) | Gebeurtenis om de operatie te annuleren |

---

## ⬆️ Uitvoer

| Veld    | Type    | Python-type | Beschrijving                       |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | De geheel getal-waarde van de eigenschap |

**Retourwaarde:** De methode geeft een `SymbolInfoIntegerData`-object terug met het veld `value`, dat de opgevraagde eigenschap bevat.

---

## 🧱 Gerelateerde enums (uit proto)

> **Opmerking:** Gebruik in Python-code het volledige enum-pad uit de market_info-module.

### `SymbolInfoIntegerProperty`

Gedefinieerd in `mt5-term-api-market-info.proto`.

### Symboolstatus en weergave

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | Indicator dat het symbool bestaat |
| `SYMBOL_SELECT` | 7 | Symbool geselecteerd in MarketWatch |
| `SYMBOL_VISIBLE` | 8 | Symbool zichtbaar in MarketWatch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Abonnementsvertraging |
| `SYMBOL_CUSTOM` | 3 | Indicator voor aangepast symbool |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Achtergrondkleur |
| `SYMBOL_CHART_MODE` | 5 | Grafiekmodus |

### Classificatie

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Sector |
| `SYMBOL_INDUSTRY` | 2 | Industrie |

### Tijd en precisie

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Tijd van de laatste koers |
| `SYMBOL_TIME_MSC` | 16 | Tijd van de laatste koers in milliseconden |
| `SYMBOL_DIGITS` | 17 | Cijfers achter de komma |
| `SYMBOL_START_TIME` | 23 | Starttijd van het symbool |
| `SYMBOL_EXPIRATION_TIME` | 24 | Vervaltijd van het symbool |

### Spread en volume

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Spread-waarde in points |
| `SYMBOL_SPREAD_FLOAT` | 18 | Indicator voor variabele spread |
| `SYMBOL_VOLUME` | 12 | Volume van de laatste deal |
| `SYMBOL_VOLUMEHIGH` | 13 | Maximaal volume van de dag |
| `SYMBOL_VOLUMELOW` | 14 | Minimaal volume van de dag |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | Maximaal aantal verzoeken dat in de DOM wordt getoond |

### Sessiegegevens

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Aantal deals in de huidige sessie |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Aantal kooporders |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Aantal verkooporders |

### Handelseigenschappen

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Modus voor berekening van de contractprijs |
| `SYMBOL_TRADE_MODE` | 22 | Toegestane handelsmodus voor het symbool |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Minimale afstand van de stops |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Afstand waarbinnen handelsoperaties worden bevroren |
| `SYMBOL_TRADE_EXEMODE` | 27 | Uitvoeringsmodus voor deals |

### Order- en vervalmodi

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | Indicatoren van de toegestane vervalmodi |
| `SYMBOL_FILLING_MODE` | 32 | Indicatoren van de toegestane filling-modi |
| `SYMBOL_ORDER_MODE` | 33 | Indicatoren van de toegestane ordertypen |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Vervalregeling van openstaande orders in GTC-modus |

### Swap en marge

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Berekeningsmodel voor swap |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Dag van de week waarop 3 dagen swap wordt berekend |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Berekening van de hedged marge op basis van de grootste leg |

### Opties

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Optietype |
| `SYMBOL_OPTION_RIGHT` | 36 | Optierecht (Call/Put) |

**Gebruik in Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Cijfers van het symbool ophalen
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Digits: {digits_data.value}")

# Spread controleren
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 Opmerkingen en tips

* **Automatische herverbinding:** Ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Standaard timeout:** Als `deadline` `None` is, wacht de methode voor onbepaalde tijd (of totdat de server-timeout verstrijkt).
* **Toegang tot de waarde:** Het teruggegeven `SymbolInfoIntegerData`-object heeft een `.value`-veld met het gehele getal.
* **Handelsmodi:** Moduseigenschappen geven gehele indicatoren (flags) terug - raadpleeg de MT5-documentatie voor de betekenis van de flags.
* **Tijdstempels:** De eigenschappen TIME en TIME_MSC geven Unix-tijdstempels terug (seconden of milliseconden).
* **Spread-eenheden:** SYMBOL_SPREAD geeft de spread in points terug, niet in pips.
* **Booleaanse flags:** Eigenschappen zoals SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE geven 0 of 1 terug.

---

## 🔗 Gebruiksvoorbeelden

### 1) De symbool-digits en spread ophalen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Digits ophalen (decimalen)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")  # Uitvoer: Digits: 5

# Spread in points ophalen
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Uitvoer: Spread: 10 points
```

### 2) Controleren of het symbool geselecteerd is in MarketWatch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Symbool staat in MarketWatch")
else:
    print("Symbool staat NIET in MarketWatch")
```

### 3) De handelsmodus ophalen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Toewijzen aan namen van handelsmodi
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Handelsmodus: {mode_name} (waarde: {result.value})")
```

### 4) De tijdstempel van de laatste koers ophalen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Tijdstempel in seconden ophalen
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Converteren naar datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Tijd van de laatste koers: {quote_time}")

# Of de tijdstempel in milliseconden ophalen
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Tijd van de laatste koers (ms-precisie): {quote_time_msc}")
```

### 5) Het stops-niveau controleren vóór het plaatsen van een order

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Minimaal stops-niveau: {stops_level} points")
print(f"SL/TP moet minstens {stops_level} points van de huidige prijs verwijderd zijn")
```

### 6) Het freeze-niveau ophalen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Freeze-niveau: {freeze_level} points")
    print(f"Orders kunnen niet worden gewijzigd wanneer de prijs binnen {freeze_level} points ligt")
else:
    print("Geen freeze-niveau ingesteld")
```

### 7) De toegestane ordertypen controleren

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE is een bitveld
order_flags = result.value

# Specifieke ordertypen controleren (voorbeeld-flagwaarden)
if order_flags & 1:
    print("Marktorders toegestaan")
if order_flags & 2:
    print("Limit orders toegestaan")
if order_flags & 4:
    print("Stop orders toegestaan")
if order_flags & 8:
    print("Stop Limit orders toegestaan")
```

---

## 📚 Zie ook

* [symbol_info_double](./symbol_info_double.md) - Double-eigenschappen ophalen
* [symbol_info_string](./symbol_info_string.md) - Tekst-eigenschappen ophalen
* [symbol_params_many](./symbol_params_many.md) - Alle symboolparameters in één keer ophalen
