# Hämta symbolnamn efter index

> **Begäran:** hämta symbolnamn efter indexposition.

**API-information:**

* **Low-level API:** `MT5Account.symbol_name(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolName` (definierad i `mt5-term-api-market-info.proto`)

### RPC

* **Tjänst:** `mt5_term_api.MarketInfo`
* **Metod:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Lågnivåklient (genererad):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta symbolnamn efter dess numeriska indexposition i symbollistan.
* **Varför du behöver det.** Räkna upp symboler sekventiellt, iterera genom tillgängliga symboler programmatiskt.
* **När du använder det.** Använd tillsammans med `symbols_total()` för att iterera alla symboler eller Market Watch-symboler.

---

## 🎯 Syfte

Använd den för att räkna upp symboler:

* Iterera genom alla tillgängliga symboler
* Hämta Market Watch-symboler efter position
* Bygg symbollistor programmatiskt
* Implementera ett användargränssnitt för symbolval
* Upptäck tillgängliga handelsinstrument
* Koppla indexpositioner till symbolnamn

---

## 📚 Tutorial

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [symbol_name - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Metodsignatur

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Begäranmeddelande:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter     | Typ                     | Beskrivning                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (obligatorisk)    | Symbolindex (nollbaserat, börjar vid 0)                 |
| `selected`    | `bool` (obligatorisk)   | True = endast Market Watch, False = alla tillgängliga symboler |
| `deadline`    | `datetime` (valfri)     | Deadline för gRPC-anropet (UTC datetime)                |
| `cancellation_event` | `asyncio.Event` (valfri) | Händelse för att avbryta operationen             |

---

## ⬆️ Utdata

| Field  | Type     | Python Type | Beskrivning                        |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | Symbolnamn vid angivet index       |

**Returvärde:** metoden returnerar ett `SymbolNameData`-objekt med fältet `name`, som innehåller symbolnamnet.

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** Inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Standard-timeout:** Om `deadline` är `None` väntar metoden på obestämd tid (eller tills serverns timeout inträffar).
* **Åtkomst till värdet:** Det returnerade objektet har ett `.name`-fält som innehåller strängen med symbolnamnet.
* **Indexintervall:** Giltiga index är 0 till `symbols_total() - 1`. Index utanför intervallet ger upphov till ett fel.
* **Selected kontra alla:** Använd `selected=True` för Market Watch-symboler, `selected=False` för alla broker-symboler.
* **Ordningsberoende:** Symbolernas ordning kan ändras mellan anrop om Market Watch ändras.
* **Nollbaserad indexering:** Den första symbolen finns vid index 0, inte 1.
* **Kombinera med symbols_total:** Anropa alltid `symbols_total()` först för att få det giltiga indexintervallet.

---

## 🔗 Användningsexempel

### 1) Hämta alla Market Watch-symboler

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Hämta en lista över alla symboler i Market Watch"""

    # Hämta totalt antal Market Watch-symboler
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Hittade {total} symboler i Market Watch")

    # Iterera och samla alla symbolnamn
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Användning
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Market Watch-symboler: {mw_symbols}")
```

### 2) Hämta alla tillgängliga symboler från brokern

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Hämta en lista över ALLA symboler som är tillgängliga från brokern"""

    # Hämta totalt antal symboler
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"Hittade {total} symboler totalt från brokern")

    # Iterera och samla alla symbolnamn
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Användning
all_symbols = await get_all_broker_symbols(account)
print(f"Totalt antal tillgängliga symboler: {len(all_symbols)}")
```

### 3) Skriv ut de första 10 Market Watch-symbolerna

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Visa de första N symbolerna från Market Watch"""

    print(f"Första {count} Market Watch-symboler:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] Index {i}: {e}")
            break

# Användning
await print_first_symbols(account, count=10)
```

### 4) Hitta symboler som matchar ett mönster

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Hitta symboler som matchar ett textmönster"""

    # Hämta totalt antal
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Sök efter matchande symboler
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Användning
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"Hittade {len(usd_symbols)} symboler som innehåller 'USD': {usd_symbols}")
```

### 5) Jämför Market Watch med alla tillgängliga symboler

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Jämför Market Watch-symboler med alla tillgängliga symboler"""

    # Hämta Market Watch-symboler
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Hämta alla broker-symboler
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Symbolstatistik:")
    print(f"  Market Watch: {mw_total} symboler")
    print(f"  Tillgängliga från brokern: {all_total} symboler")
    print(f"  Inte i Market Watch: {all_total - mw_total} symboler")

# Användning
await compare_symbol_lists(account)
```

### 6) Hämta symboler med felhantering

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Hämta symboler med robust felhantering"""

    symbols = []

    try:
        # Hämta totalt antal
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Iterera med felhantering
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Fel vid hämtning av symbol vid index {i}: {e}")
                # Fortsätt med nästa symbol
                continue

        print(f"Hämtade {len(symbols)} av {total} symboler")

    except Exception as e:
        print(f"Fel vid hämtning av antal symboler: {e}")

    return symbols

# Användning
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Hämta symbolnamn med timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Ställ in deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"Första symbolen: {symbol_data.name}")
except Exception as e:
    print(f"Timeout eller fel: {e}")
```

### 8) Bygg en symbolordbok med metadata

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Bygg en ordbok som kopplar index till symbolinformation"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Hämta ytterligare information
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

# Användning
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 Se även

* [symbols_total](./symbols_total.md) - Hämta totalt antal symboler (använd innan du anropar symbol_name)
* [symbol_exist](./symbol_exist.md) - Kontrollera om en specifik symbol finns
* [symbol_select](./symbol_select.md) - Lägg till/ta bort symboler från Market Watch
