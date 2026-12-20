# Szimbólumnév lekérése index alapján

> **Kérés:** szimbólumnév lekérése index pozíció alapján.

**API információk:**

* **Alacsony szintű API:** `MT5Account.symbol_name(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.MarketInfo`
* **Proto definíció:** `SymbolName` (definiálva: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Alacsony szintű kliens (generált):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Szimbólumnév lekérése numerikus index pozíció alapján a listában.
* **Miért kell.** Szimbólumok sorrendben való bejárása, programozott enumerálás.
* **Mikor használd.** A `symbols_total()`-lal együtt: összes vagy csak Piacfigyelő szimbólum.

---

## 🎯 Cél

Szimbólumok enumerálására:

* Összes elérhető szimbólum bejárása
* Piacfigyelő szimbólumok pozíció szerint
* Szimbólumlisták programozott összeállítása
* Szimbólválasztó UI
* Kereskedhető instrumentumok felfedezése
* Index → név leképezés

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [symbol_name – hogyan működik](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_name_HOW.md)**

---

## Metódus szignatúra

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Kérés üzenet:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Válasz üzenet:**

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

## 🔽 Bemenet

| Paraméter     | Típus                    | Leírás                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (kötelező)        | Szimbólum indexe (nullától indul, 0-tól)                |
| `selected`    | `bool` (kötelező)       | True = csak Piacfigyelő, False = minden brókerszimbólum |
| `deadline`    | `datetime` (opcionális)   | A gRPC hívás határideje (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény                    |

---

## ⬆️ Kimenet

| Mező  | Típus     | Python típus | Leírás                        |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | Szimbólumnév a megadott indexen |

**Visszatérési érték:** `SymbolNameData` objektum a `name` mezővel.

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** `execute_with_reconnect` átmeneti gRPC hibákra.
* **Alap timeout:** Ha `deadline` `None`, határozatlan várakozás (vagy szerver timeout).
* **Érték elérése:** A visszaadott objektum `.name` mezője tartalmazza a nevet.
* **Index tartomány:** Érvényes: 0 … `symbols_total() - 1`. Tartományon kívül hiba.
* **Selected vs. all:** `selected=True` Piacfigyelő, `selected=False` minden brókerszimbólum.
* **Sorrend:** A lista sorrendje változhat, ha a Piacfigyelőt módosítod.
* **Nulla alapú index:** Az első szimbólum indexe 0, nem 1.
* **`symbols_total` együtt:** Előbb `symbols_total()` a tartományhoz.

---

## 🔗 Használati példák

### 1) Összes Piacfigyelő szimbólum

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Piacfigyelő összes szimbóluma"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Found {total} symbols in Market Watch")

    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Használat
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Market Watch symbols: {mw_symbols}")
```

### 2) Összes brókerszimbólum

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """MINDEN brókernél elérhető szimbólum"""

    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"Found {total} total symbols from broker")

    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Használat
all_symbols = await get_all_broker_symbols(account)
print(f"Total symbols available: {len(all_symbols)}")
```

### 3) Első 10 Piacfigyelő szimbólum

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Első N szimbólum a Piacfigyelőből"""

    print(f"First {count} Market Watch symbols:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] Index {i}: {e}")
            break

# Használat
await print_first_symbols(account, count=10)
```

### 4) Minta szerinti keresés

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Szimbólumok szövegminta alapján"""

    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Használat
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"Found {len(usd_symbols)} symbols containing 'USD': {usd_symbols}")
```

### 5) Piacfigyelő vs. összes szimbólum

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Piacfigyelő és összes elérhető összehasonlítása"""

    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Symbol Statistics:")
    print(f"  Market Watch: {mw_total} symbols")
    print(f"  Available from broker: {all_total} symbols")
    print(f"  Not in Market Watch: {all_total - mw_total} symbols")

# Használat
await compare_symbol_lists(account)
```

### 6) Szimbólumok hibakezeléssel

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Szimbólumlista robusztus hibakezeléssel"""

    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Error getting symbol at index {i}: {e}")
                continue

        print(f"Successfully retrieved {len(symbols)} out of {total} symbols")

    except Exception as e:
        print(f"Error getting symbol count: {e}")

    return symbols

# Használat
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Szimbólumnév timeout-tal

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"First symbol: {symbol_data.name}")
except Exception as e:
    print(f"Timeout or error: {e}")
```

### 8) Szimbólumszótár metaadattal

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Index → szimbóluminformáció szótár"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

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

# Használat
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 Lásd még

* [symbols_total](./symbols_total.md) – összesített darabszám (`symbol_name` előtt)
* [symbol_exist](./symbol_exist.md) – konkrét szimbólum létezése
* [symbol_select](./symbol_select.md) – szimbólum hozzáadása/eltávolítása a Piacfigyelőből