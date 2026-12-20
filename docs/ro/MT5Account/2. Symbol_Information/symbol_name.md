# Citirea numelui instrumentului după index

> Citește numele instrumentului de la poziția indicată în listă.

**Date despre API:**

* **API de nivel jos:** `MT5Account.symbol_name(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.MarketInfo`
* **Definiție Protobuf:** `SymbolName` (definită în `mt5-term-api-market-info.proto`)

### RPC

* **Serviciu:** `mt5_term_api.MarketInfo`
* **Metodă:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Client generat de nivel jos:** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Returnează numele instrumentului de la indexul indicat.
* **De ce e utilă.** Poți parcurge programatic lista de instrumente.
* **Când o folosești.** Combin-o cu `symbols_total()` pentru a parcurge toate instrumentele sau doar lista Market Watch.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* parcurge toate instrumentele disponibile;
* citi instrumentele din Market Watch după poziție;
* construi automat liste de instrumente;
* crea un selector de instrumente în interfață;
* descoperi instrumentele disponibile pentru tranzacționare;
* asocia indexurile cu numele instrumentelor.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**→ [Cum funcționează symbol_name](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Semnătura metodei

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Mesajul cererii:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Mesajul răspunsului:**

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

## 🔽 Parametri

| Parametru | Tip | Descriere |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index` | `int` (obligatoriu) | Indexul instrumentului, începând de la 0 |
| `selected` | `bool` (obligatoriu) | `True` pentru Market Watch, `False` pentru toate instrumentele disponibile |
| `deadline` | `datetime` (opțional) | Termen-limită pentru apelul gRPC (dată și oră în UTC) |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii |

---

## ⬆️ Rezultat

| Câmp | Tip | Tip în Python | Descriere |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str` | Numele instrumentului de la indexul indicat |

**Valoare returnată:** Metoda returnează un obiect `SymbolNameData`. Câmpul `name` conține numele instrumentului.

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` gestionează erorile gRPC temporare și poate restabili conexiunea.
* **Limită de timp:** Dacă `deadline` este `None`, apelul poate aștepta până la limita impusă de server, dacă există.
* **Acces la rezultat:** Citește numele prin atributul `.name`.
* **Indexuri valide:** Indexurile merg de la 0 până la numărul de instrumente minus 1. Un index din afara intervalului produce o eroare.
* **Alegerea listei:** Folosește `selected=True` pentru Market Watch sau `selected=False` pentru toate instrumentele brokerului.
* **Ordinea în listă:** Dacă modifici Market Watch între apeluri, ordinea instrumentelor se poate schimba.
* **Primul instrument** se află la indexul 0.
* **Numărul de instrumente:** Apelează mai întâi `symbols_total()` pentru lista pe care o vei parcurge.

---

## 🔗 Exemple de utilizare

### 1) Listează instrumentele din Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Listează toate instrumentele din Market Watch."""

    # Numără instrumentele din Market Watch
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"În Market Watch sunt {total} instrumente")

    # Parcurge lista și colectează numele instrumentelor
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Exemplu de utilizare
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Instrumente din Market Watch: {mw_symbols}")
```

### 2) Listează toate instrumentele brokerului

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Listează toate instrumentele disponibile la broker."""

    # Citește numărul total de instrumente
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"Brokerul oferă {total} instrumente")

    # Parcurge lista și colectează numele instrumentelor
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Exemplu de utilizare
all_symbols = await get_all_broker_symbols(account)
print(f"Număr total de instrumente disponibile: {len(all_symbols)}")
```

### 3) Afișează primele 10 instrumente din Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Afișează primele N instrumente din Market Watch."""

    print(f"Primele {count} instrumente din Market Watch:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[EROARE] Indexul {i}: {e}")
            break

# Exemplu de utilizare
await print_first_symbols(account, count=10)
```

### 4) Caută instrumente după o parte din nume

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Găsește instrumentele al căror nume conține textul căutat."""

    # Citește numărul total
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Caută instrumentele care corespund
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Exemplu de utilizare
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"Am găsit {len(usd_symbols)} instrumente cu «USD» în nume: {usd_symbols}")
```

### 5) Compară lista Market Watch cu oferta completă

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Compară numărul de instrumente din Market Watch cu totalul disponibil."""

    # Numără instrumentele din Market Watch
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Numără toate instrumentele brokerului
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Statistici despre instrumente:")
    print(f"  În Market Watch: {mw_total} instrumente")
    print(f"  Disponibile la broker: {all_total} instrumente")
    print(f"  În afara listei Market Watch: {all_total - mw_total} instrumente")

# Exemplu de utilizare
await compare_symbol_lists(account)
```

### 6) Tratează erorile în timpul parcurgerii listei

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Citește instrumentele și tratează erorile de interogare."""

    symbols = []

    try:
        # Citește numărul total de instrumente
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Parcurge lista și tratează erorile
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Nu am putut citi instrumentul de la indexul {i}: {e}")
                # Continuă cu instrumentul următor
                continue

        print(f"Am citit {len(symbols)} din {total} instrumente")

    except Exception as e:
        print(f"Nu am putut citi numărul de instrumente: {e}")

    return symbols

# Exemplu de utilizare
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Citește numele instrumentului cu termen-limită

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Stabilește termenul-limită
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"Primul instrument: {symbol_data.name}")
except Exception as e:
    print(f"Termen-limită depășit sau eroare: {e}")
```

### 8) Construiește un dicționar cu metadatele instrumentelor

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Asociază fiecărui index datele despre instrument."""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Citește informațiile suplimentare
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

# Exemplu de utilizare
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (zecimale={info['digits']})")
```

---

## 📚 Vezi și

* [symbols_total](./symbols_total.md) — obține numărul de instrumente înainte de a apela `symbol_name`.
* [symbol_exist](./symbol_exist.md) — verifică dacă instrumentul există.
* [symbol_select](./symbol_select.md) — adaugă sau scoate instrumente din Market Watch.
