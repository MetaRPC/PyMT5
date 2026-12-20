# Získání názvu symbolu podle indexu

> **Požadavek:** získání názvu symbolu podle pozice indexu.

**Informace o API:**

* **API nízké úrovně:** `MT5Account.symbol_name(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **Služba gRPC:** `mt5_term_api.MarketInfo`
* **Definice proto:** `SymbolName` (definováno v `mt5-term-api-market-info.proto`)

### RPC

* **Služba:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Klient nízké úrovně (vygenerovaný):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Jen to nejdůležitější

* **Co to je.** Získání názvu symbolu podle jeho číselné pozice indexu v seznamu symbolů.
* **Proč to potřebujete.** Postupné vyjmenování symbolů, programové procházení dostupných symbolů.
* **Kdy použít.** Použijte spolu s `symbols_total()` pro procházení všech symbolů nebo symbolů v Market Watch.

---

## 🎯 Účel

Použijte ji pro vyjmenování symbolů:

* Procházení všech dostupných symbolů
* Získání symbolů Market Watch podle pozice
* Programové sestavení seznamů symbolů
* Implementace UI pro výběr symbolu
* Objevování dostupných obchodních instrumentů
* Mapování pozic indexů na názvy symbolů

---

## 📚 Tutoriál

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [symbol_name - Jak to funguje](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Signatura metody

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Zpráva požadavku:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Zpráva odpovědi:**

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

## 🔽 Vstup

| Parametr      | Typ                     | Popis                                                   |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (povinné)         | Index symbolu (číslováno od nuly, počínaje 0)           |
| `selected`    | `bool` (povinné)        | True = pouze Market Watch, False = všechny dostupné symboly |
| `deadline`    | `datetime` (volitelné)  | Deadline pro volání gRPC (UTC datetime)                 |
| `cancellation_event` | `asyncio.Event` (volitelné) | Událost pro zrušení operace                      |

---

## ⬆️ Výstup

| Pole   | Typ      | Typ v Pythonu | Popis                              |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | Název symbolu na zadaném indexu    |

**Návratová hodnota:** Metoda vrací objekt `SymbolNameData` s polem `name` obsahujícím název symbolu.

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Vestavěná ochrana proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Výchozí timeout:** Pokud je `deadline` `None`, metoda bude čekat neomezeně dlouho (nebo do vypršení časového limitu serveru).
* **Přístup k hodnotě:** Vrácený objekt má pole `.name` obsahující řetězec s názvem symbolu.
* **Rozsah indexu:** Platné indexy jsou 0 až `symbols_total() - 1`. Indexy mimo rozsah vyvolají chybu.
* **Selected vs. všechny:** Použijte `selected=True` pro symboly Market Watch, `selected=False` pro všechny symboly brokera.
* **Závislost na pořadí:** Pořadí symbolů se může mezi voláními změnit, pokud je Market Watch upraven.
* **Indexování od nuly:** První symbol je na indexu 0, nikoli 1.
* **Kombinujte se symbols_total:** Vždy nejprve zavolejte `symbols_total()`, abyste získali platný rozsah indexů.

---

## 🔗 Příklady použití

### 1) Získání všech symbolů z Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Získá seznam všech symbolů v Market Watch"""

    # Získání celkového počtu symbolů v Market Watch
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Nalezeno {total} symbolů v Market Watch")

    # Procházení a shromáždění všech názvů symbolů
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Použití
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Symboly Market Watch: {mw_symbols}")
```

### 2) Získání všech dostupných symbolů od brokera

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Získá seznam VŠECH symbolů dostupných od brokera"""

    # Získání celkového počtu všech symbolů
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"Nalezeno celkem {total} symbolů od brokera")

    # Procházení a shromáždění všech názvů symbolů
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Použití
all_symbols = await get_all_broker_symbols(account)
print(f"Celkem dostupných symbolů: {len(all_symbols)}")
```

### 3) Výpis prvních 10 symbolů z Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Zobrazí prvních N symbolů z Market Watch"""

    print(f"Prvních {count} symbolů z Market Watch:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[CHYBA] Index {i}: {e}")
            break

# Použití
await print_first_symbols(account, count=10)
```

### 4) Vyhledání symbolů odpovídajících vzoru

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Najde symboly odpovídající textovému vzoru"""

    # Získání celkového počtu
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Vyhledání odpovídajících symbolů
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Použití
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"Nalezeno {len(usd_symbols)} symbolů obsahujících 'USD': {usd_symbols}")
```

### 5) Porovnání Market Watch se všemi dostupnými symboly

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Porovná symboly Market Watch se všemi dostupnými symboly"""

    # Získání symbolů Market Watch
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Získání všech symbolů brokera
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Statistika symbolů:")
    print(f"  Market Watch: {mw_total} symbolů")
    print(f"  Dostupných od brokera: {all_total} symbolů")
    print(f"  Mimo Market Watch: {all_total - mw_total} symbolů")

# Použití
await compare_symbol_lists(account)
```

### 6) Získání symbolů s ošetřením chyb

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Získá symboly s robustním ošetřením chyb"""

    symbols = []

    try:
        # Získání celkového počtu
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Procházení s ošetřením chyb
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Chyba při získávání symbolu na indexu {i}: {e}")
                # Pokračovat dalším symbolem
                continue

        print(f"Úspěšně získáno {len(symbols)} z {total} symbolů")

    except Exception as e:
        print(f"Chyba při získávání počtu symbolů: {e}")

    return symbols

# Použití
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Získání názvu symbolu s timeoutem

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Nastavení deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"První symbol: {symbol_data.name}")
except Exception as e:
    print(f"Timeout nebo chyba: {e}")
```

### 8) Sestavení slovníku symbolů s metadaty

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Sestaví slovník mapující indexy na informace o symbolech"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Získání dalších informací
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

# Použití
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 Související

* [symbols_total](./symbols_total.md) - Získání celkového počtu symbolů (použijte před voláním symbol_name)
* [symbol_exist](./symbol_exist.md) - Kontrola, zda konkrétní symbol existuje
* [symbol_select](./symbol_select.md) - Přidání/odebrání symbolů z Market Watch
