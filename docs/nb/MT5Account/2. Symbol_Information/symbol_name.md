# Hente symbolnavn etter indeks

> **Forespørsel:** hent symbolnavn etter indeksposisjon.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.symbol_name(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definisjon:** `SymbolName` (definert i `mt5-term-api-market-info.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Lavnivåklient (generert):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent symbolnavn etter numerisk indeksposisjon i symbollisten.
* **Hvorfor du trenger det.** Tell opp symboler sekvensielt, iterer gjennom tilgjengelige symboler programmatisk.
* **Når du bruker den.** Bruk den sammen med `symbols_total()` for å iterere alle symboler eller Market Watch-symboler.

---

## 🎯 Formål

Bruk den til å telle opp symboler:

* Iterer gjennom alle tilgjengelige symboler
* Hent Market Watch-symboler etter posisjon
* Bygg symbollister programmatisk
* Implementer UI for symbolvalg
* Oppdag tilgjengelige handelsinstrumenter
* Kartlegg indeksposisjoner til symbolnavn

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [symbol_name - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_name_HOW.md)**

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

**Forespørselsmelding:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Svarsmelding:**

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

## 🔽 Inndata

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (påkrevd)         | Symbolindeks (nullbasert, starter på 0)                 |
| `selected`    | `bool` (påkrevd)        | True = bare Market Watch, False = alle tilgjengelige symboler |
| `deadline`    | `datetime` (valgfri)    | Deadline for gRPC-kallet (UTC datetime)                 |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen                    |

---

## ⬆️ Utdata

| Felt   | Type     | Python-type | Beskrivelse                        |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | Symbolnavn på den angitte indeksen |

**Returverdi:** Metoden returnerer et `SymbolNameData`-objekt med feltet `name` som inneholder symbolnavnet.

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Standard tidsavbrudd:** Hvis `deadline` er `None`, venter metoden uten tidsgrense (eller til serverens tidsavbrudd).
* **Tilgang til verdien:** Det returnerte objektet har et `.name`-felt som inneholder symbolnavnet som streng.
* **Indeksområde:** Gyldige indekser er 0 til `symbols_total() - 1`. Indekser utenfor området gir feil.
* **Valgte mot alle:** Bruk `selected=True` for Market Watch-symboler, `selected=False` for alle brokersymboler.
* **Rekkefølgeavhengighet:** Symbolrekkefølgen kan endre seg mellom kall hvis Market Watch endres.
* **Nullbasert indeksering:** Første symbol har indeks 0, ikke 1.
* **Kombiner med symbols_total:** Kall alltid `symbols_total()` først for å få gyldig indeksområde.

---

## 🔗 Brukseksempler

### 1) Hent alle Market Watch-symboler

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Hent liste over alle symboler i Market Watch"""

    # Hent totalt antall Market Watch-symboler
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Fant {total} symboler i Market Watch")

    # Iterer og samle alle symbolnavn
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Bruk
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Market Watch-symboler: {mw_symbols}")
```

### 2) Hent alle tilgjengelige symboler fra broker

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Hent liste over ALLE symboler som er tilgjengelige fra broker"""

    # Hent totalt antall symboler
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"Fant {total} symboler totalt fra broker")

    # Iterer og samle alle symbolnavn
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Bruk
all_symbols = await get_all_broker_symbols(account)
print(f"Totalt tilgjengelige symboler: {len(all_symbols)}")
```

### 3) Skriv ut de første 10 Market Watch-symbolene

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Vis de første N symbolene fra Market Watch"""

    print(f"Første {count} Market Watch-symboler:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] Indeks {i}: {e}")
            break

# Bruk
await print_first_symbols(account, count=10)
```

### 4) Finn symboler som matcher et mønster

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Finn symboler som matcher et tekstmønster"""

    # Hent totalt antall
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Søk etter matchende symboler
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Bruk
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"Fant {len(usd_symbols)} symboler som inneholder 'USD': {usd_symbols}")
```

### 5) Sammenlign Market Watch mot alle tilgjengelige symboler

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Sammenlign Market Watch-symboler med alle tilgjengelige symboler"""

    # Hent Market Watch-symboler
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Hent alle brokersymboler
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Symbolstatistikk:")
    print(f"  Market Watch: {mw_total} symboler")
    print(f"  Tilgjengelig fra broker: {all_total} symboler")
    print(f"  Ikke i Market Watch: {all_total - mw_total} symboler")

# Bruk
await compare_symbol_lists(account)
```

### 6) Hent symboler med feilhåndtering

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Hent symboler med robust feilhåndtering"""

    symbols = []

    try:
        # Hent totalt antall
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Iterer med feilhåndtering
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Feil ved henting av symbol på indeks {i}: {e}")
                # Fortsett med neste symbol
                continue

        print(f"Hentet {len(symbols)} av {total} symboler")

    except Exception as e:
        print(f"Feil ved henting av antall symboler: {e}")

    return symbols

# Bruk
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Hent symbolnavn med tidsavbrudd

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Sett deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"Første symbol: {symbol_data.name}")
except Exception as e:
    print(f"Tidsavbrudd eller feil: {e}")
```

### 8) Bygg symbolordbok med metadata

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Bygg ordbok som kartlegger indekser til symbolinfo"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Hent tilleggsinfo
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

# Bruk
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (siffer={info['digits']})")
```

---

## 📚 Se også

* [symbols_total](./symbols_total.md) - Hent totalt antall symboler (bruk før du kaller symbol_name)
* [symbol_exist](./symbol_exist.md) - Sjekk om et bestemt symbol finnes
* [symbol_select](./symbol_select.md) - Legg til / fjern symboler fra Market Watch
