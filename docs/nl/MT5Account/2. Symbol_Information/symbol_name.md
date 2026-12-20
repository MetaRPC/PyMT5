# Symboolnaam ophalen op index

> **Verzoek:** de symboolnaam ophalen op basis van de indexpositie.

**API-informatie:**

* **Low-level API:** `MT5Account.symbol_name(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definitie:** `SymbolName` (gedefinieerd in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Low-level client (gegenereerd):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Haal de symboolnaam op via de numerieke indexpositie in de symbolenlijst.
* **Waarom je het nodig hebt.** Som symbolen opeenvolgend op en doorloop de beschikbare symbolen programmatisch.
* **Wanneer te gebruiken.** Gebruik het samen met `symbols_total()` om alle symbolen of de Market Watch-symbolen te doorlopen.

---

## 🎯 Doel

Gebruik het om symbolen op te sommen:

* Doorloop alle beschikbare symbolen
* Haal Market Watch-symbolen op per positie
* Bouw symbolenlijsten programmatisch op
* Implementeer een UI voor symboolselectie
* Ontdek de beschikbare handelsinstrumenten
* Koppel indexposities aan symboolnamen

---

## 📚 Tutorial

Voor een gedetailleerde uitleg regel voor regel met voorbeelden, zie:
**-> [symbol_name - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Methodehandtekening

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Verzoekbericht:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter     | Type                    | Beschrijving                                           |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (vereist)         | Symboolindex (nulgebaseerd, begint bij 0)               |
| `selected`    | `bool` (vereist)        | True = alleen Market Watch, False = alle beschikbare symbolen |
| `deadline`    | `datetime` (optioneel)  | Deadline voor de gRPC-aanroep (UTC-datetime)            |
| `cancellation_event` | `asyncio.Event` (optioneel) | Gebeurtenis om de operatie te annuleren          |

---

## ⬆️ Uitvoer

| Veld   | Type     | Python-type | Beschrijving                       |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | Symboolnaam op de opgegeven index  |

**Retourwaarde:** De methode geeft een `SymbolNameData`-object terug met het veld `name`, dat de symboolnaam bevat.

---

## 🧩 Opmerkingen en tips

* **Automatische herverbinding:** Ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Standaard timeout:** Als `deadline` `None` is, wacht de methode voor onbepaalde tijd (of totdat de server-timeout verstrijkt).
* **Toegang tot de waarde:** Het teruggegeven object heeft een `.name`-veld met de string van de symboolnaam.
* **Indexbereik:** Geldige indexen lopen van 0 tot `symbols_total() - 1`. Indexen buiten dit bereik veroorzaken een fout.
* **Selected versus alle:** Gebruik `selected=True` voor Market Watch-symbolen, `selected=False` voor alle broker-symbolen.
* **Afhankelijkheid van volgorde:** De volgorde van symbolen kan tussen aanroepen veranderen als Market Watch wordt gewijzigd.
* **Nulgebaseerde indexering:** Het eerste symbool staat op index 0, niet op 1.
* **Combineer met symbols_total:** Roep altijd eerst `symbols_total()` aan om het geldige indexbereik op te halen.

---

## 🔗 Gebruiksvoorbeelden

### 1) Alle Market Watch-symbolen ophalen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Haalt de lijst met alle symbolen in Market Watch op"""

    # Het totale aantal Market Watch-symbolen ophalen
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"{total} symbolen gevonden in Market Watch")

    # Alle symboolnamen doorlopen en verzamelen
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Gebruik
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Market Watch-symbolen: {mw_symbols}")
```

### 2) Alle beschikbare symbolen van de broker ophalen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Haalt de lijst met ALLE beschikbare symbolen van de broker op"""

    # Het totale aantal van alle symbolen ophalen
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"{total} symbolen in totaal gevonden bij de broker")

    # Alle symboolnamen doorlopen en verzamelen
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Gebruik
all_symbols = await get_all_broker_symbols(account)
print(f"Totaal aantal beschikbare symbolen: {len(all_symbols)}")
```

### 3) De eerste 10 Market Watch-symbolen weergeven

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Geeft de eerste N symbolen uit Market Watch weer"""

    print(f"Eerste {count} Market Watch-symbolen:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] Index {i}: {e}")
            break

# Gebruik
await print_first_symbols(account, count=10)
```

### 4) Symbolen zoeken die overeenkomen met een patroon

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Zoekt symbolen die overeenkomen met een tekstpatroon"""

    # Het totale aantal ophalen
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Zoeken naar overeenkomende symbolen
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Gebruik
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"{len(usd_symbols)} symbolen gevonden die 'USD' bevatten: {usd_symbols}")
```

### 5) Market Watch met alle beschikbare symbolen vergelijken

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Vergelijkt de Market Watch-symbolen met alle beschikbare symbolen"""

    # Market Watch-symbolen ophalen
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Alle broker-symbolen ophalen
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Symboolstatistieken:")
    print(f"  Market Watch: {mw_total} symbolen")
    print(f"  Beschikbaar bij de broker: {all_total} symbolen")
    print(f"  Niet in Market Watch: {all_total - mw_total} symbolen")

# Gebruik
await compare_symbol_lists(account)
```

### 6) Symbolen ophalen met foutafhandeling

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Haalt symbolen op met robuuste foutafhandeling"""

    symbols = []

    try:
        # Het totale aantal ophalen
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Doorlopen met foutafhandeling
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Fout bij ophalen van symbool op index {i}: {e}")
                # Doorgaan met het volgende symbool
                continue

        print(f"{len(symbols)} van {total} symbolen succesvol opgehaald")

    except Exception as e:
        print(f"Fout bij ophalen van het aantal symbolen: {e}")

    return symbols

# Gebruik
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Symboolnaam ophalen met timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Deadline instellen
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"Eerste symbool: {symbol_data.name}")
except Exception as e:
    print(f"Timeout of fout: {e}")
```

### 8) Een symboolwoordenboek met metadata opbouwen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Bouwt een woordenboek op dat indexen koppelt aan symboolinformatie"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Aanvullende informatie ophalen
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

# Gebruik
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 Zie ook

* [symbols_total](./symbols_total.md) - Het totale aantal symbolen ophalen (gebruiken vóór het aanroepen van symbol_name)
* [symbol_exist](./symbol_exist.md) - Controleren of een specifiek symbool bestaat
* [symbol_select](./symbol_select.md) - Symbolen toevoegen aan of verwijderen uit Market Watch
