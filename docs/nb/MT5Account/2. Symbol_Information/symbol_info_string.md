# Hente strengegenskap for symbol

> **Forespørsel:** hent verdien til en strengegenskap for et symbol.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.symbol_info_string(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definisjon:** `SymbolInfoString` (definert i `mt5-term-api-market-info.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Lavnivåklient (generert):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent én strengegenskap for et symbol (DESCRIPTION, CURRENCY_BASE, PATH osv.).
* **Hvorfor du trenger det.** Hent bestemte tekstegenskaper for symbolet, som valutakoder, beskrivelser og metadata.
* **Når du bruker den.** Bruk `symbol_params_many()` for flere egenskaper. Bruk denne metoden for spørringer om én egenskap.

---

## 🎯 Formål

Bruk den til å spørre om bestemte strengegenskaper for symbolet:

* Hent symbolbeskrivelse og visningsnavn
* Hent valutakoder (base, fortjeneste, margin)
* Sjekk symbolsti og kategorisering
* Hent børs- og ISIN-informasjon
* Spør om symbolformel og metadata
* Sjekk bank- og landinformasjon

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [symbol_info_string - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Metodesignatur

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Forespørselsmelding:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Svarsmelding:**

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

## 🔽 Inndata

| Parameter   | Type                             | Beskrivelse                                    |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (påkrevd)                  | Symbolnavn                                     |
| `property`  | `SymbolInfoStringProperty` (enum) | Egenskap som skal hentes (DESCRIPTION, PATH osv.) |
| `deadline`    | `datetime` (valgfri)             | Deadline for gRPC-kallet (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen |

---

## ⬆️ Utdata

| Felt    | Type     | Python-type | Beskrivelse                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | Strengverdien til egenskapen       |

**Returverdi:** Metoden returnerer et `SymbolInfoStringData`-objekt med feltet `value` som inneholder den forespurte egenskapen.

---

## 🧱 Relaterte enum (fra proto)

> **Merknad:** I Python-kode bruker du den fulle enum-stien fra market_info-modulen.

### `SymbolInfoStringProperty`

Definert i `mt5-term-api-market-info.proto`.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Symbolgrunnlag |
| `SYMBOL_CATEGORY` | 1 | Symbolkategori |
| `SYMBOL_COUNTRY` | 2 | Land for symbolet |
| `SYMBOL_SECTOR_NAME` | 3 | Sektornavn |
| `SYMBOL_INDUSTRY_NAME` | 4 | Bransjenavn |
| `SYMBOL_CURRENCY_BASE` | 5 | Basisvaluta |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Fortjenestevaluta |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Margin-valuta |
| `SYMBOL_BANK` | 8 | Feed-bank |
| `SYMBOL_DESCRIPTION` | 9 | Symbolbeskrivelse |
| `SYMBOL_EXCHANGE` | 10 | Børsnavn |
| `SYMBOL_FORMULA` | 11 | Formel for egendefinerte symboler |
| `SYMBOL_ISIN` | 12 | ISIN-kode |
| `SYMBOL_PAGE` | 13 | URL til nettside |
| `SYMBOL_PATH` | 14 | Symbolsti i symboltreet |

**Bruk i Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent symbolbeskrivelse
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Beskrivelse: {desc.value}")

# Hent valutapar
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Par: {base.value}/{profit.value}")
```

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Standard tidsavbrudd:** Hvis `deadline` er `None`, venter metoden uten tidsgrense (eller til serverens tidsavbrudd).
* **Tilgang til verdien:** Det returnerte `SymbolInfoStringData`-objektet har et `.value`-felt som inneholder strengen.
* **Valutaegenskaper:** CURRENCY_BASE, CURRENCY_PROFIT og CURRENCY_MARGIN er vesentlige for beregning av margin og fortjeneste.
* **Stiformat:** SYMBOL_PATH bruker omvendt skråstrek som skilletegn (f.eks. "Forex\\Majors\\EURUSD").
* **Tomme verdier:** Noen egenskaper kan returnere tomme strenger hvis brokeren ikke har satt dem.
* **ISIN-koder:** Bare tilgjengelig for verdipapirer som aksjer og obligasjoner.

---

## 🔗 Brukseksempler

### 1) Hent symbolbeskrivelse

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent symbolbeskrivelse
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Beskrivelse: {result.value}")  # Utdata: Beskrivelse: Euro vs US Dollar
```

### 2) Hent valutatriplett (base, fortjeneste, margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent alle tre valutakodene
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

print(f"XAUUSD-valutaer:")
print(f"  Base: {base.value}")      # XAU (gull)
print(f"  Fortjeneste: {profit.value}")  # USD
print(f"  Margin: {margin.value}")  # USD
```

### 3) Hent symbolsti og tolk hierarkiet

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Tolk stihierarkiet
path = result.value
folders = path.split("\\")

print(f"Symbolsti: {path}")
print(f"Hierarki: {' > '.join(folders)}")
# Utdata: Hierarki: Forex > Majors > EURUSD
```

### 4) Hent ISIN-kode for aksjer

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL ISIN: {result.value}")
else:
    print("ISIN er ikke tilgjengelig")
```

### 5) Hent børsnavn

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Børs: {result.value}")
```

### 6) Vis symbolmetadata

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Vis omfattende strengmetadata for et symbol"""

    # Hent beskrivelse
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Hent sti
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Hent valutaer
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Symbolmetadata: {symbol}")
    print(f"  Beskrivelse: {desc.value}")
    print(f"  Sti: {path.value}")
    print(f"  Basisvaluta: {base_curr.value}")
    print(f"  Fortjenestevaluta: {profit_curr.value}")

# Bruk
await display_symbol_metadata(account, "EURUSD")
```

### 7) Hent symbol med tidsavbrudd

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
    print(f"Beskrivelse: {result.value}")
except Exception as e:
    print(f"Tidsavbrudd eller feil: {e}")
```

---

## 📚 Se også

* [symbol_info_double](./symbol_info_double.md) - Hent double-egenskaper
* [symbol_info_integer](./symbol_info_integer.md) - Hent heltallsegenskaper
* [symbol_params_many](./symbol_params_many.md) - Hent alle symbolparametere på én gang
