# Tekst-eigenschap van een symbool ophalen

> **Verzoek:** de waarde van een eigenschap van het type tekst voor een symbool ophalen.

**API-informatie:**

* **Low-level API:** `MT5Account.symbol_info_string(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definitie:** `SymbolInfoString` (gedefinieerd in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Low-level client (gegenereerd):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Haal de waarde van één tekst-eigenschap voor een symbool op (DESCRIPTION, CURRENCY_BASE, PATH, enz.).
* **Waarom je het nodig hebt.** Haal specifieke teksteigenschappen van een symbool op, zoals valutacodes, beschrijvingen en metadata.
* **Wanneer te gebruiken.** Gebruik `symbol_params_many()` voor meerdere eigenschappen. Gebruik deze methode voor het opvragen van één eigenschap.

---

## 🎯 Doel

Gebruik het om specifieke teksteigenschappen van een symbool op te vragen:

* Haal de symboolbeschrijving en weergavenamen op
* Haal valutacodes op (basis, winst, marge)
* Controleer het symboolpad en de categorisering
* Haal beurs- en ISIN-informatie op
* Vraag de symboolformule en metadata op
* Controleer de bank- en landinformatie

---

## 📚 Tutorial

Voor een gedetailleerde uitleg regel voor regel met voorbeelden, zie:
**-> [symbol_info_string - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Methodehandtekening

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Verzoekbericht:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter   | Type                             | Beschrijving                                   |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (vereist)                  | Symboolnaam                                    |
| `property`  | `SymbolInfoStringProperty` (enum) | Op te halen eigenschap (DESCRIPTION, PATH, enz.) |
| `deadline`    | `datetime` (optioneel)             | Deadline voor de gRPC-aanroep (UTC-datetime) |
| `cancellation_event` | `asyncio.Event` (optioneel) | Gebeurtenis om de operatie te annuleren |

---

## ⬆️ Uitvoer

| Veld    | Type     | Python-type | Beschrijving                       |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | De tekstwaarde van de eigenschap   |

**Retourwaarde:** De methode geeft een `SymbolInfoStringData`-object terug met het veld `value`, dat de opgevraagde eigenschap bevat.

---

## 🧱 Gerelateerde enums (uit proto)

> **Opmerking:** Gebruik in Python-code het volledige enum-pad uit de market_info-module.

### `SymbolInfoStringProperty`

Gedefinieerd in `mt5-term-api-market-info.proto`.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Basis van het symbool |
| `SYMBOL_CATEGORY` | 1 | Categorie van het symbool |
| `SYMBOL_COUNTRY` | 2 | Land van het symbool |
| `SYMBOL_SECTOR_NAME` | 3 | Naam van de sector |
| `SYMBOL_INDUSTRY_NAME` | 4 | Naam van de industrie |
| `SYMBOL_CURRENCY_BASE` | 5 | Basisvaluta |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Winstvaluta |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Margevaluta |
| `SYMBOL_BANK` | 8 | Koersleverende bank |
| `SYMBOL_DESCRIPTION` | 9 | Beschrijving van het symbool |
| `SYMBOL_EXCHANGE` | 10 | Naam van de beurs |
| `SYMBOL_FORMULA` | 11 | Formule voor aangepaste symbolen |
| `SYMBOL_ISIN` | 12 | ISIN-code |
| `SYMBOL_PAGE` | 13 | URL van de webpagina |
| `SYMBOL_PATH` | 14 | Pad van het symbool in de symboolboom |

**Gebruik in Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Symboolbeschrijving ophalen
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Beschrijving: {desc.value}")

# Valutapaar ophalen
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Paar: {base.value}/{profit.value}")
```

---

## 🧩 Opmerkingen en tips

* **Automatische herverbinding:** Ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Standaard timeout:** Als `deadline` `None` is, wacht de methode voor onbepaalde tijd (of totdat de server-timeout verstrijkt).
* **Toegang tot de waarde:** Het teruggegeven `SymbolInfoStringData`-object heeft een `.value`-veld met de string.
* **Valuta-eigenschappen:** CURRENCY_BASE, CURRENCY_PROFIT en CURRENCY_MARGIN zijn essentieel voor marge- en winstberekeningen.
* **Padnotatie:** SYMBOL_PATH gebruikt backslashes als scheidingstekens (bijv. "Forex\\Majors\\EURUSD").
* **Lege waarden:** Sommige eigenschappen kunnen lege strings teruggeven als de broker ze niet heeft ingesteld.
* **ISIN-codes:** Alleen beschikbaar voor effecten zoals aandelen en obligaties.

---

## 🔗 Gebruiksvoorbeelden

### 1) De symboolbeschrijving ophalen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Symboolbeschrijving ophalen
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Beschrijving: {result.value}")  # Uitvoer: Beschrijving: Euro vs US Dollar
```

### 2) Het valutadrietal ophalen (basis, winst, marge)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Alle drie de valutacodes ophalen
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

print(f"XAUUSD-valuta's:")
print(f"  Basis: {base.value}")      # XAU (goud)
print(f"  Winst: {profit.value}")  # USD
print(f"  Marge: {margin.value}")  # USD
```

### 3) Het symboolpad ophalen en de hiërarchie parsen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# De padhiërarchie parsen
path = result.value
folders = path.split("\\")

print(f"Symboolpad: {path}")
print(f"Hiërarchie: {' > '.join(folders)}")
# Uitvoer: Hiërarchie: Forex > Majors > EURUSD
```

### 4) De ISIN-code voor aandelen ophalen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"ISIN van AAPL: {result.value}")
else:
    print("ISIN niet beschikbaar")
```

### 5) De naam van de beurs ophalen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Beurs: {result.value}")
```

### 6) De symboolmetadata weergeven

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Geeft volledige tekstmetadata voor een symbool weer"""

    # Beschrijving ophalen
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Pad ophalen
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Valuta's ophalen
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Symboolmetadata: {symbol}")
    print(f"  Beschrijving: {desc.value}")
    print(f"  Pad: {path.value}")
    print(f"  Basisvaluta: {base_curr.value}")
    print(f"  Winstvaluta: {profit_curr.value}")

# Gebruik
await display_symbol_metadata(account, "EURUSD")
```

### 7) Een symbool ophalen met timeout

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
    print(f"Beschrijving: {result.value}")
except Exception as e:
    print(f"Timeout of fout: {e}")
```

---

## 📚 Zie ook

* [symbol_info_double](./symbol_info_double.md) - Double-eigenschappen ophalen
* [symbol_info_integer](./symbol_info_integer.md) - Geheel getal-eigenschappen ophalen
* [symbol_params_many](./symbol_params_many.md) - Alle symboolparameters in één keer ophalen
