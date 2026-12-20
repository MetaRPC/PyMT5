# Adăugarea sau eliminarea unui instrument din Market Watch

> Adaugă un instrument în Market Watch sau scoate-l din listă. Selectarea îl pregătește pentru tranzacționare și pentru abonamentele la date.

**Date despre API:**

* **API de nivel jos:** `MT5Account.symbol_select(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.MarketInfo`
* **Definiție Protobuf:** `SymbolSelect` (definit în `mt5-term-api-market-info.proto`)

### RPC

* **Serviciu:** `mt5_term_api.MarketInfo`
* **Metodă:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Client generat de nivel jos:** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Adaugă instrumentul în Market Watch sau îl scoate din listă.
* **De ce e utilă.** Selectează instrumentul înainte să tranzacționezi sau să te abonezi la datele lui.
* **Când o folosești.** Pregătește instrumentele la începutul sesiunii și scoate-le pe cele de care nu mai ai nevoie.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* adăuga instrumentul înainte de tranzacționare;
* pregăti instrumentul pentru abonamente la cotații;
* reduce traficul prin eliminarea instrumentelor nefolosite;
* pregăti automat mediul de tranzacționare;
* reorganiza lista Market Watch la finalul sesiunii;
* verifica dacă selectarea instrumentului a reușit.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**-> [symbol_select— cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Semnătura metodei

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Mesajul cererii:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Mesajul răspunsului:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 Parametri

| Parametru     | Tip                     | Descriere                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol` | `str` (obligatoriu) | Numele instrumentului, de exemplu `"EURUSD"` sau `"BTCUSD"` |
| `select` | `bool` (obligatoriu) | `True` pentru adăugare în Market Watch, `False` pentru eliminare |
| `deadline`    | `datetime` (opțional)   | Termen-limită pentru apelul gRPC (dată și oră în UTC)               |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii                    |

---

## ⬆️ Rezultat

| Câmp      | Tip    | Tip în Python | Descriere                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool` | `True` dacă operațiunea a reușit, `False` dacă a eșuat |

**Valoare returnată:** Metoda returnează un obiect `SymbolSelectData` cu rezultatul operațiunii.

---

## 🧱 Enumerări

Metoda nu folosește enumerări.

---

## 🧩 Detalii de utilizare

* **Înainte de tranzacționare:** Adaugă instrumentul în Market Watch înainte de a tranzacționa sau de a te abona la date.
* **Apeluri repetate:** Adăugarea unui instrument deja selectat sau eliminarea unuia deja scos din listă returnează succes.
* **Instrument inexistent:** Dacă încerci să selectezi un instrument inexistent, rezultatul este `success=False`.
* **Gestionarea listei:** Poți modifica din cod instrumentele vizibile în MT5.
* **Performanță:** Eliminarea instrumentelor nefolosite poate reduce traficul de rețea.
* **Nume exacte:** Dacă brokerul folosește sufixe, include-le în numele instrumentului.
* **Majuscule și minuscule:** Numele instrumentelor țin cont de literele mari și mici.
* **Verificare:** Citește `data.success` ca să confirmi rezultatul.

---

## 🔗 Exemple de utilizare

### 1) Adaugă un instrument în Market Watch

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Adaugă instrumentul în Market Watch înainte de tranzacționare."""

    # Adaugă instrumentul
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"Instrumentul {symbol} a fost adăugat în Market Watch")
        return True
    else:
        print(f"Instrumentul {symbol} nu a putut fi adăugat în Market Watch")
        return False

# Exemplu de utilizare
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Scoate un instrument din Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Scoate un instrument nefolosit din Market Watch."""

    # Scoate instrumentul
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"Instrumentul {symbol} a fost scos din Market Watch")
        return True
    else:
        print(f"Instrumentul {symbol} nu a putut fi scos din listă")
        return False

# Exemplu de utilizare
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Adaugă mai multe instrumente și tratează erorile

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Adaugă mai multe instrumente în Market Watch."""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nAdăugate: {len(results['added'])}, eșecuri: {len(results['failed'])}")
    return results

# Exemplu de utilizare
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Pregătește mediul de tranzacționare

```python
async def setup_trading_symbols(account: MT5Account):
    """Selectează instrumentele necesare înaintea sesiunii."""

    # Definește lista instrumentelor necesare
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Pregătesc mediul de tranzacționare...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} este pregătit")
        else:
            print(f"  Nu am putut selecta {symbol}. Verifică numele instrumentului.")
            return False

    print("Toate instrumentele sunt pregătite pentru tranzacționare")
    return True

# Exemplu de utilizare
if await setup_trading_symbols(account):
    print("Pornesc strategia de tranzacționare...")
```

### 5) Scoate instrumentele nefolosite din listă

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Scoate toate instrumentele, cu excepția celor din lista de păstrat."""

    # Consultă instrumentele din Market Watch

    # Citește numărul de instrumente
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Colectează mai întâi numele, deoarece indexurile se schimbă la eliminare.
    # Parcurge lista după index înainte de a o modifica.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Într-o buclă separată, scoate instrumentele care nu trebuie păstrate
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Scos din listă: {symbol}")

    print(f"\nAm scos {len(removed)} instrumente din Market Watch")
    return removed

# Exemplu de utilizare
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Selectează un instrument cu termen-limită

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Selectează instrumentul cu un termen-limită."""

    # Calculează termenul-limită
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "adăugat în" if select else "scos din"
        verb = "adăuga" if select else "scoate"
        if data.success:
            print(f"Instrumentul {symbol} a fost {action} Market Watch")
        else:
            print(f"Nu am putut {verb} instrumentul {symbol}")

        return data.success

    except Exception as e:
        print(f"Termen-limită depășit sau eroare la selectarea instrumentului {symbol}: {e}")
        return False

# Exemplu de utilizare
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Pregătește instrumentele pentru o strategie

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Pregătește lista Market Watch pentru strategie.

    Parametri:
        strategy_symbols: Dicționar de forma {instrument: valoare_de_selectare}
    """

    print("Configurez lista Market Watch pentru strategie...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Adaugă" if should_select else "Scoate"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[EROARE]"
            fail_count += 1

        action_word = "în" if should_select else "din"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nRezultate: {success_count} reușite, {fail_count} eșecuri")

    if fail_count > 0:
        print("ATENȚIE: Unele operațiuni au eșuat. Verifică numele instrumentelor.")
        return False

    return True

# Exemplu de utilizare
strategy_config = {
    "EURUSD": True,   # Adaugă
    "GBPUSD": True,   # Adaugă
    "USDJPY": True,   # Adaugă
    "XAUUSD": False,  # Scoate
    "BTCUSD": False   # Scoate
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Lista Market Watch a fost configurată")
```

---

## 📚 Vezi și

* [symbol_exist](./symbol_exist.md) — verifică dacă instrumentul există pe server.
* [symbol_name](./symbol_name.md) — citește numele instrumentului după index.
* [symbols_total](./symbols_total.md) — numără instrumentele disponibile.
* [symbol_info_tick](./symbol_info_tick.md) — citește ultima cotație după selectarea instrumentului.
