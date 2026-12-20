# Hente heltallsegenskap for symbol

> **Forespørsel:** hent verdien til en heltallsegenskap for et symbol.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.symbol_info_integer(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definisjon:** `SymbolInfoInteger` (definert i `mt5-term-api-market-info.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Lavnivåklient (generert):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent én heltallsegenskap for et symbol (DIGITS, SPREAD, TRADE_MODE osv.).
* **Hvorfor du trenger det.** Hent bestemte heltallsegenskaper for symbolet uten å laste alle symboldata.
* **Når du bruker den.** Bruk `symbol_params_many()` for flere egenskaper. Bruk denne metoden for spørringer om én egenskap.

---

## 🎯 Formål

Bruk den til å spørre om bestemte heltallsegenskaper for symbolet:

* Hent antall siffer for symbolet (desimaler)
* Sjekk gjeldende spread i punkter
* Spør om handelsmodus og utførelsesmodus
* Hent tidsstempler (starttid, utløp)
* Sjekk volumparametere
* Hent stopp- og frysenivåer
* Spør om innstillinger for swap-rollover
* Overvåk ordre- og fyllingsmodus

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [symbol_info_integer - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_integer_HOW.md)**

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

**Forespørselsmelding:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Svarsmelding:**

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

## 🔽 Inndata

| Parameter   | Type                              | Beskrivelse                               |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (påkrevd)                   | Symbolnavn                                |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Egenskap som skal hentes (DIGITS, SPREAD osv.) |
| `deadline`    | `datetime` (valgfri)             | Deadline for gRPC-kallet (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen |

---

## ⬆️ Utdata

| Felt    | Type    | Python-type | Beskrivelse                        |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | Heltallsverdien til egenskapen     |

**Returverdi:** Metoden returnerer et `SymbolInfoIntegerData`-objekt med feltet `value` som inneholder den forespurte egenskapen.

---

## 🧱 Relaterte enum (fra proto)

> **Merknad:** I Python-kode bruker du den fulle enum-stien fra market_info-modulen.

### `SymbolInfoIntegerProperty`

Definert i `mt5-term-api-market-info.proto`.

### Symbolstatus og visning

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | Flagg for at symbolet finnes |
| `SYMBOL_SELECT` | 7 | Symbol valgt i MarketWatch |
| `SYMBOL_VISIBLE` | 8 | Symbol synlig i MarketWatch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Abonnementsforsinkelse |
| `SYMBOL_CUSTOM` | 3 | Flagg for egendefinert symbol |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Bakgrunnsfarge |
| `SYMBOL_CHART_MODE` | 5 | Diagrammodus |

### Klassifisering

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Sektor |
| `SYMBOL_INDUSTRY` | 2 | Bransje |

### Tid og presisjon

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Tidspunkt for siste kurs |
| `SYMBOL_TIME_MSC` | 16 | Tidspunkt for siste kurs i millisekunder |
| `SYMBOL_DIGITS` | 17 | Siffer etter desimaltegnet |
| `SYMBOL_START_TIME` | 23 | Starttid for symbolet |
| `SYMBOL_EXPIRATION_TIME` | 24 | Utløpstid for symbolet |

### Spread og volum

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Spread-verdi i punkter |
| `SYMBOL_SPREAD_FLOAT` | 18 | Flagg for flytende spread |
| `SYMBOL_VOLUME` | 12 | Volum for siste handel |
| `SYMBOL_VOLUMEHIGH` | 13 | Høyeste volum for dagen |
| `SYMBOL_VOLUMELOW` | 14 | Laveste volum for dagen |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | Maksimalt antall forespørsler vist i DOM |

### Sesjonsdata

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Antall handler i gjeldende økt |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Antall kjøpsordre |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Antall salgsordre |

### Handelsegenskaper

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Beregningsmodus for kontraktspris |
| `SYMBOL_TRADE_MODE` | 22 | Tillatt handelsmodus for symbolet |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Minste avstand for stopp |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Avstand for å fryse handelsoperasjoner |
| `SYMBOL_TRADE_EXEMODE` | 27 | Utførelsesmodus for handel |

### Ordre- og utløpsmodus

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | Flagg for tillatte utløpsmoduser |
| `SYMBOL_FILLING_MODE` | 32 | Flagg for tillatte fyllingsmoduser |
| `SYMBOL_ORDER_MODE` | 33 | Flagg for tillatte ordretyper |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Utløp for ventende ordre i GTC-modus |

### Swap og margin

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Modell for swap-beregning |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Ukedag for å belaste 3 dagers swap |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Beregning av hedge-margin med største ben |

### Opsjoner

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Opsjonstype |
| `SYMBOL_OPTION_RIGHT` | 36 | Opsjonsrett (Call/Put) |

**Bruk i Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent antall siffer for symbolet
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Siffer: {digits_data.value}")

# Sjekk spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} punkter")
```

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Standard tidsavbrudd:** Hvis `deadline` er `None`, venter metoden uten tidsgrense (eller til serverens tidsavbrudd).
* **Tilgang til verdien:** Det returnerte `SymbolInfoIntegerData`-objektet har et `.value`-felt som inneholder heltallet.
* **Handelsmoduser:** Modusegenskaper returnerer heltallsflagg - se MT5-dokumentasjonen for hva flaggene betyr.
* **Tidsstempler:** TIME- og TIME_MSC-egenskapene returnerer Unix-tidsstempler (sekunder eller millisekunder).
* **Spread-enheter:** SYMBOL_SPREAD returnerer spread i punkter, ikke pip.
* **Boolske flagg:** Egenskaper som SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE returnerer 0 eller 1.

---

## 🔗 Brukseksempler

### 1) Hent siffer og spread for symbolet

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent siffer (desimaler)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Siffer: {result.value}")  # Utdata: Siffer: 5

# Hent spread i punkter
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} punkter")  # Utdata: Spread: 10 punkter
```

### 2) Sjekk om symbolet er valgt i MarketWatch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Symbolet ligger i MarketWatch")
else:
    print("Symbolet ligger IKKE i MarketWatch")
```

### 3) Hent handelsmodus

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Kartlegg til navn på handelsmodus
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Handelsmodus: {mode_name} (verdi: {result.value})")
```

### 4) Hent tidsstempel for siste kurs

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Hent tidsstempel i sekunder
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Konverter til datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Tidspunkt for siste kurs: {quote_time}")

# Eller hent tidsstempel i millisekunder
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Tidspunkt for siste kurs (ms-presisjon): {quote_time_msc}")
```

### 5) Sjekk stoppnivå før du plasserer ordre

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Minste stoppnivå: {stops_level} punkter")
print(f"SL/TP må ligge minst {stops_level} punkter unna gjeldende pris")
```

### 6) Hent frysenivå

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Frysenivå: {freeze_level} punkter")
    print(f"Ordre kan ikke endres når prisen ligger innenfor {freeze_level} punkter")
else:
    print("Ingen frysenivå er satt")
```

### 7) Sjekk tillatte ordretyper

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE er et bitfelt
order_flags = result.value

# Sjekk bestemte ordretyper (eksempel på flaggverdier)
if order_flags & 1:
    print("Markedsordre tillatt")
if order_flags & 2:
    print("Limit-ordre tillatt")
if order_flags & 4:
    print("Stop-ordre tillatt")
if order_flags & 8:
    print("Stop Limit-ordre tillatt")
```

---

## 📚 Se også

* [symbol_info_double](./symbol_info_double.md) - Hent double-egenskaper
* [symbol_info_string](./symbol_info_string.md) - Hent strengegenskaper
* [symbol_params_many](./symbol_params_many.md) - Hent alle symbolparametere på én gang
