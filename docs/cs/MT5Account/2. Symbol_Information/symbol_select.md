# Přidání nebo odebrání symbolu z Market Watch

> **Požadavek:** přidání nebo odebrání symbolu z okna Market Watch, aby byl k dispozici pro obchodování a odběry dat.

**Informace o API:**

* **API nízké úrovně:** `MT5Account.symbol_select(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **Služba gRPC:** `mt5_term_api.MarketInfo`
* **Definice proto:** `SymbolSelect` (definováno v `mt5-term-api-market-info.proto`)

### RPC

* **Služba:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Klient nízké úrovně (vygenerovaný):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Jen to nejdůležitější

* **Co to je.** Přidání nebo odebrání symbolu z okna Market Watch (zpřístupní/znepřístupní symbol pro obchodování a odběry).
* **Proč to potřebujete.** Nutné před obchodováním nebo odběrem dat symbolu – MT5 povoluje operace pouze se symboly v Market Watch.
* **Kdy použít.** Před jakýmikoli obchodními operacemi nebo odběry dat pro symbol; při úklidu nepoužívaných symbolů.

---

## 🎯 Účel

Použijte ji pro správu Market Watch:

* Přidání symbolu do Market Watch před obchodováním
* Povolení symbolu pro odběry kotací
* Odebrání nepoužívaných symbolů pro snížení zátěže
* Programová příprava obchodního prostředí
* Úklid Market Watch po obchodní session
* Ověření dostupnosti symbolu pro operace

---

## 📚 Tutoriál

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [symbol_select - Jak to funguje](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Signatura metody

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Zpráva požadavku:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Zpráva odpovědi:**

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

## 🔽 Vstup

| Parametr      | Typ                     | Popis                                                   |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (povinné)         | Název symbolu (např. "EURUSD", "BTCUSD")                |
| `select`      | `bool` (povinné)        | `True` = přidat do Market Watch, `False` = odebrat      |
| `deadline`    | `datetime` (volitelné)  | Deadline pro volání gRPC (UTC datetime)                 |
| `cancellation_event` | `asyncio.Event` (volitelné) | Událost pro zrušení operace                      |

---

## ⬆️ Výstup

| Pole      | Typ    | Typ v Pythonu | Popis                                                    |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True`, pokud operace uspěla, `False` při selhání         |

**Návratová hodnota:** Metoda vrací objekt `SymbolSelectData` se stavem úspěchu.

---

## 🧱 Související enumy

Tato metoda nepoužívá žádné enumy.

---

## 🧩 Poznámky a tipy

* **Nutné před obchodováním:** Symbol MUSÍ být v Market Watch, než jej můžete obchodovat nebo odebírat jeho data.
* **Idempotentní operace:** Přidání již vybraného symbolu nebo odebrání již odebraného symbolu vrátí úspěch.
* **Neexistující symboly:** Výběr neexistujícího symbolu vrátí `success=False`.
* **Správa Market Watch:** Použijte to pro programovou správu toho, které symboly jsou v MT5 viditelné.
* **Výkon:** Odebrání nepoužívaných symbolů z Market Watch může zlepšit výkon a snížit síťový provoz.
* **Skupiny symbolů:** Někteří brokeři organizují symboly do skupin – ujistěte se, že název symbolu je přesný včetně přípon.
* **Rozlišuje velikost písmen:** Názvy symbolů rozlišují velikost písmen (obvykle velká písmena).
* **Indikátor úspěchu:** Vždy zkontrolujte `data.success`, abyste ověřili, že operace proběhla úspěšně.

---

## 🔗 Příklady použití

### 1) Přidání symbolu do Market Watch (DOPORUČENO)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Přidá symbol do Market Watch před obchodováním"""

    # Přidání symbolu
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} přidán do Market Watch")
        return True
    else:
        print(f"Nepodařilo se přidat {symbol} do Market Watch")
        return False

# Použití
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Odebrání symbolu z Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Odebere symbol z Market Watch za účelem úklidu"""

    # Odebrání symbolu
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} odebrán z Market Watch")
        return True
    else:
        print(f"Nepodařilo se odebrat {symbol}")
        return False

# Použití
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Přidání více symbolů s ošetřením chyb

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Přidá více symbolů do Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nPřidáno: {len(results['added'])}, Selhalo: {len(results['failed'])}")
    return results

# Použití
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Nastavení obchodního prostředí

```python
async def setup_trading_symbols(account: MT5Account):
    """Nastaví symboly před obchodní session"""

    # Definice požadovaných symbolů
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Nastavuji obchodní prostředí...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} připraven")
        else:
            print(f"  {symbol} SELHAL - zkontrolujte název symbolu")
            return False

    print("Všechny symboly připraveny k obchodování!")
    return True

# Použití
if await setup_trading_symbols(account):
    print("Spouštím obchodní strategii...")
```

### 5) Úklid nepoužívaných symbolů

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Odebere všechny symboly kromě zadaných"""

    # Získání všech symbolů aktuálně v Market Watch

    # Získání celkového počtu symbolů
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Nejprve shromáždit všechny názvy: indexy se při odebírání symbolů posouvají,
    # takže neodebírejte během procházení seznamu podle indexu.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Poté v samostatné smyčce odebrat ty, které nejsou v seznamu k ponechání
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Odebráno: {symbol}")

    print(f"\nOdebráno {len(removed)} symbolů z Market Watch")
    return removed

# Použití
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Ověření výběru symbolu s timeoutem

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Vybere symbol s timeoutem"""

    # Výpočet deadline
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "přidán do" if select else "odebrán z"
        verb = "přidat" if select else "odebrat"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"Nepodařilo se {verb} {symbol}")

        return data.success

    except Exception as e:
        print(f"Timeout nebo chyba při výběru {symbol}: {e}")
        return False

# Použití
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Příprava symbolů pro strategii

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Připraví Market Watch pro obchodní strategii

    Args:
        strategy_symbols: Slovník {symbol: should_select}
    """

    print("Konfiguruji Market Watch pro strategii...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Přidávám" if should_select else "Odebírám"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "do" if should_select else "z"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nVýsledky: {success_count} uspělo, {fail_count} selhalo")

    if fail_count > 0:
        print("VAROVÁNÍ: Některé symboly selhaly - zkontrolujte názvy symbolů")
        return False

    return True

# Použití
strategy_config = {
    "EURUSD": True,   # Přidat
    "GBPUSD": True,   # Přidat
    "USDJPY": True,   # Přidat
    "XAUUSD": False,  # Odebrat
    "BTCUSD": False   # Odebrat
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch úspěšně nakonfigurován!")
```

---

## 📚 Související

* [symbol_exist](./symbol_exist.md) - Kontrola, zda symbol existuje na serveru
* [symbol_name](./symbol_name.md) - Získání názvu symbolu podle indexu
* [symbols_total](./symbols_total.md) - Získání celkového počtu symbolů
* [symbol_info_tick](./symbol_info_tick.md) - Získání dat ticku symbolu (vyžaduje nejprve vybraný symbol)
