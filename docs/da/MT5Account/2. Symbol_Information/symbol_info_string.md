# Hent streng-egenskab for symbol

> **Anmodning:** hent værdien af en egenskab af strengtype for et symbol.

**API-information:**

* **Lav-niveau-API:** `MT5Account.symbol_info_string(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolInfoString` (defineret i `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Lav-niveau-klient (genereret):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent værdien af en enkelt egenskab af strengtype for et symbol (DESCRIPTION, CURRENCY_BASE, PATH osv.).
* **Hvorfor du har brug for det.** Få specifikke tekst-egenskaber for symbolet, såsom valutakoder, beskrivelser og metadata.
* **Hvornår du skal bruge det.** Brug `symbol_params_many()` til flere egenskaber. Brug denne metode til forespørgsler på en enkelt egenskab.

---

## 🎯 Formål

Brug den til at forespørge på specifikke streng-egenskaber for et symbol:

* Hent symbolets beskrivelse og visningsnavne
* Hent valutakoder (base, profit, margin)
* Tjek symbolets path og kategorisering
* Hent exchange- og ISIN-information
* Forespørg på symbolets formel og metadata
* Tjek bank- og landeinformation

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [symbol_info_string - Sådan virker det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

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

**Anmodningsmeddelelse:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Svarmeddelelse:**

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

## 🔽 Input

| Parameter   | Type                             | Beskrivelse                                    |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (påkrævet)                 | Symbolnavn                                     |
| `property`  | `SymbolInfoStringProperty` (enum) | Egenskab der skal hentes (DESCRIPTION, PATH osv.) |
| `deadline`    | `datetime` (valgfri)             | Deadline for gRPC-kaldet (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (valgfri) | Event til at annullere operationen |

---

## ⬆️ Output

| Felt    | Type     | Python-type | Beskrivelse                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | Strengværdien for egenskaben       |

**Returværdi:** Metoden returnerer et `SymbolInfoStringData`-objekt med et `value`-felt, der indeholder den ønskede egenskab.

---

## 🧱 Relaterede enums (fra proto)

> **Bemærk:** I Python-kode skal du bruge den fulde enum-path fra market_info-modulet.

### `SymbolInfoStringProperty`

Defineret i `mt5-term-api-market-info.proto`.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Symbolets basis |
| `SYMBOL_CATEGORY` | 1 | Symbolets kategori |
| `SYMBOL_COUNTRY` | 2 | Symbolets land |
| `SYMBOL_SECTOR_NAME` | 3 | Sektornavn |
| `SYMBOL_INDUSTRY_NAME` | 4 | Branchenavn |
| `SYMBOL_CURRENCY_BASE` | 5 | Basisvaluta |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Profitvaluta |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Margin-valuta |
| `SYMBOL_BANK` | 8 | Feeder-bank |
| `SYMBOL_DESCRIPTION` | 9 | Symbolets beskrivelse |
| `SYMBOL_EXCHANGE` | 10 | Exchange-navn |
| `SYMBOL_FORMULA` | 11 | Formel for brugerdefinerede symboler |
| `SYMBOL_ISIN` | 12 | ISIN-kode |
| `SYMBOL_PAGE` | 13 | URL til webside |
| `SYMBOL_PATH` | 14 | Symbolets path i symboltræet |

**Brug i Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent symbolets beskrivelse
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Beskrivelse: {desc.value}")

# Hent valutapar
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Par: {base.value}/{profit.value}")
```

---

## 🧩 Noter & tips

* **Automatisk genopkobling:** Indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Standard-timeout:** Hvis `deadline` er `None`, vil metoden vente uendeligt (eller indtil server-timeout).
* **Tilgå værdien:** Det returnerede `SymbolInfoStringData`-objekt har et `.value`-felt, der indeholder strengen.
* **Valuta-egenskaber:** CURRENCY_BASE, CURRENCY_PROFIT og CURRENCY_MARGIN er essentielle for margin- og profitberegninger.
* **Path-format:** SYMBOL_PATH bruger backslash som separator (f.eks. "Forex\\Majors\\EURUSD").
* **Tomme værdier:** Nogle egenskaber kan returnere tomme strenge, hvis de ikke er angivet af brokeren.
* **ISIN-koder:** Kun tilgængelige for værdipapirer som aktier og obligationer.

---

## 🔗 Brugseksempler

### 1) Hent symbolets beskrivelse

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent symbolets beskrivelse
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Beskrivelse: {result.value}")  # Output: Beskrivelse: Euro vs US Dollar
```

### 2) Hent valutatriplet (base, profit, margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent alle tre valutakoder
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
print(f"  Base: {base.value}")      # XAU (guld)
print(f"  Profit: {profit.value}")  # USD
print(f"  Margin: {margin.value}")  # USD
```

### 3) Hent symbolets path og parse hierarkiet

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Parse path-hierarkiet
path = result.value
folders = path.split("\\")

print(f"Symbolets path: {path}")
print(f"Hierarki: {' > '.join(folders)}")
# Output: Hierarki: Forex > Majors > EURUSD
```

### 4) Hent ISIN-kode for aktier

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL ISIN: {result.value}")
else:
    print("ISIN ikke tilgængelig")
```

### 5) Hent exchange-navn

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Exchange: {result.value}")
```

### 6) Vis symbolets metadata

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Vis omfattende streng-metadata for et symbol"""

    # Hent beskrivelse
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Hent path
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

    print(f"Symbol-metadata: {symbol}")
    print(f"  Beskrivelse: {desc.value}")
    print(f"  Path: {path.value}")
    print(f"  Basisvaluta: {base_curr.value}")
    print(f"  Profitvaluta: {profit_curr.value}")

# Brug
await display_symbol_metadata(account, "EURUSD")
```

### 7) Hent symbol med timeout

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
    print(f"Timeout eller fejl: {e}")
```

---

## 📚 Se også

* [symbol_info_double](./symbol_info_double.md) - Hent double-egenskaber
* [symbol_info_integer](./symbol_info_integer.md) - Hent integer-egenskaber
* [symbol_params_many](./symbol_params_many.md) - Hent alle symbol-parametre på én gang
