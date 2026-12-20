# Hent symbolnavn efter indeks

> **Anmodning:** hent symbolnavn ud fra en indeksposition.

**API-information:**

* **Lav-niveau-API:** `MT5Account.symbol_name(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolName` (defineret i `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Lav-niveau-klient (genereret):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent symbolnavn ud fra dets numeriske indeksposition i symbollisten.
* **Hvorfor du har brug for det.** Opregn symboler sekventielt og itererer programmatisk gennem de tilgængelige symboler.
* **Hvornår du skal bruge det.** Brug den sammen med `symbols_total()` til at iterere alle symboler eller Market Watch-symboler.

---

## 🎯 Formål

Brug den til at opregne symboler:

* Iterér gennem alle tilgængelige symboler
* Hent Market Watch-symboler efter position
* Byg symbollister programmatisk
* Implementér en UI til symbolvalg
* Opdag tilgængelige handelsinstrumenter
* Mapér indekspositioner til symbolnavne

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [symbol_name - Sådan virker det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Metodesignatur

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Anmodningsmeddelelse:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Svarmeddelelse:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 Input

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (påkrævet)        | Symbolindeks (nulbaseret, starter ved 0)                |
| `selected`    | `bool` (påkrævet)       | True = kun Market Watch, False = alle tilgængelige symboler |
| `deadline`    | `datetime` (valgfri)    | Deadline for gRPC-kaldet (UTC datetime)                 |
| `cancellation_event` | `asyncio.Event` (valgfri) | Event til at annullere operationen               |

---

## ⬆️ Output

| Felt   | Type     | Python-type | Beskrivelse                        |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | Symbolnavn på det angivne indeks   |

**Returværdi:** Metoden returnerer et `SymbolNameData`-objekt med et `name`-felt, der indeholder symbolnavnet.

---

## 🧩 Noter & tips

* **Automatisk genopkobling:** Indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Standard-timeout:** Hvis `deadline` er `None`, vil metoden vente uendeligt (eller indtil server-timeout).
* **Tilgå værdien:** Det returnerede objekt har et `.name`-felt, der indeholder symbolnavnstrengen.
* **Indeksområde:** Gyldige indekser er 0 til `symbols_total() - 1`. Indekser uden for området vil udløse en fejl.
* **Valgt vs alle:** Brug `selected=True` for Market Watch-symboler, `selected=False` for alle broker-symboler.
* **Rækkefølgeafhængighed:** Symbolernes rækkefølge kan ændre sig mellem kald, hvis Market Watch ændres.
* **Nulbaseret indeksering:** Det første symbol er på indeks 0, ikke 1.
* **Kombinér med symbols_total:** Kald altid `symbols_total()` først for at få det gyldige indeksområde.

---

## 🔗 Brugseksempler

### 1) Hent alle Market Watch-symboler

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Hent liste over alle symboler i Market Watch"""

    # Hent samlet antal Market Watch-symboler
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Fandt {total} symboler i Market Watch")

    # Iterér og indsaml alle symbolnavne
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Brug
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Market Watch-symboler: {mw_symbols}")
```

### 2) Hent alle tilgængelige symboler fra brokeren

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Hent liste over ALLE symboler tilgængelige fra brokeren"""

    # Hent samlet antal af alle symboler
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"Fandt {total} symboler i alt fra brokeren")

    # Iterér og indsaml alle symbolnavne
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Brug
all_symbols = await get_all_broker_symbols(account)
print(f"Tilgængelige symboler i alt: {len(all_symbols)}")
```

### 3) Udskriv de første 10 Market Watch-symboler

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Vis de første N symboler fra Market Watch"""

    print(f"Første {count} Market Watch-symboler:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[FEJL] Indeks {i}: {e}")
            break

# Brug
await print_first_symbols(account, count=10)
```

### 4) Find symboler der matcher et mønster

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Find symboler der matcher et tekstmønster"""

    # Hent samlet antal
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Søg efter matchende symboler
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Brug
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"Fandt {len(usd_symbols)} symboler der indeholder 'USD': {usd_symbols}")
```

### 5) Sammenlign Market Watch vs alle tilgængelige symboler

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Sammenlign Market Watch-symboler med alle tilgængelige symboler"""

    # Hent Market Watch-symboler
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Hent alle broker-symboler
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Symbol-statistik:")
    print(f"  Market Watch: {mw_total} symboler")
    print(f"  Tilgængelige fra brokeren: {all_total} symboler")
    print(f"  Ikke i Market Watch: {all_total - mw_total} symboler")

# Brug
await compare_symbol_lists(account)
```

### 6) Hent symboler med fejlhåndtering

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Hent symboler med robust fejlhåndtering"""

    symbols = []

    try:
        # Hent samlet antal
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Iterér med fejlhåndtering
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Fejl ved hentning af symbol på indeks {i}: {e}")
                # Fortsæt med næste symbol
                continue

        print(f"Hentede {len(symbols)} ud af {total} symboler")

    except Exception as e:
        print(f"Fejl ved hentning af symbolantal: {e}")

    return symbols

# Brug
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Hent symbolnavn med timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Sæt deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"Første symbol: {symbol_data.name}")
except Exception as e:
    print(f"Timeout eller fejl: {e}")
```

### 8) Byg en symbolordbog med metadata

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Byg en ordbog der mapper indekser til symbolinformation"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Hent yderligere information
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# Brug
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 Se også

* [symbols_total](./symbols_total.md) - Hent samlet symbolantal (brug før kald af symbol_name)
* [symbol_exist](./symbol_exist.md) - Tjek om et specifikt symbol eksisterer
* [symbol_select](./symbol_select.md) - Tilføj/fjern symboler fra Market Watch
