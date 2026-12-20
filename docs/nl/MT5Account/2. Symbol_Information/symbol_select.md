# Symbool toevoegen aan of verwijderen uit Market Watch

> **Verzoek:** een symbool toevoegen aan of verwijderen uit het Market Watch-venster om het beschikbaar te maken voor handel en gegevensabonnementen.

**API-informatie:**

* **Low-level API:** `MT5Account.symbol_select(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definitie:** `SymbolSelect` (gedefinieerd in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Low-level client (gegenereerd):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Voeg een symbool toe aan of verwijder het uit het Market Watch-venster (maakt het symbool beschikbaar/onbeschikbaar voor handel en abonnementen).
* **Waarom je het nodig hebt.** Vereist vóór het handelen of het abonneren op symboolgegevens - MT5 staat alleen operaties toe op symbolen in Market Watch.
* **Wanneer te gebruiken.** Vóór handelsoperaties of gegevensabonnementen voor een symbool; bij het opschonen van ongebruikte symbolen.

---

## 🎯 Doel

Gebruik het om Market Watch te beheren:

* Voeg een symbool toe aan Market Watch vóór het handelen
* Maak een symbool geschikt voor koersabonnementen
* Verwijder ongebruikte symbolen om overhead te verminderen
* Bereid de handelsomgeving programmatisch voor
* Ruim Market Watch op na een handelssessie
* Controleer de beschikbaarheid van een symbool voor operaties

---

## 📚 Tutorial

Voor een gedetailleerde uitleg regel voor regel met voorbeelden, zie:
**-> [symbol_select - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Methodehandtekening

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Verzoekbericht:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter     | Type                    | Beschrijving                                           |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (vereist)         | Symboolnaam (bijv. "EURUSD", "BTCUSD")                  |
| `select`      | `bool` (vereist)        | `True` = toevoegen aan Market Watch, `False` = verwijderen |
| `deadline`    | `datetime` (optioneel)  | Deadline voor de gRPC-aanroep (UTC-datetime)            |
| `cancellation_event` | `asyncio.Event` (optioneel) | Gebeurtenis om de operatie te annuleren          |

---

## ⬆️ Uitvoer

| Veld      | Type   | Python-type | Beschrijving                                            |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True` als de operatie is gelukt, `False` bij mislukking |

**Retourwaarde:** De methode geeft een `SymbolSelectData`-object terug met de successtatus.

---

## 🧱 Gerelateerde enums

Deze methode gebruikt geen enums.

---

## 🧩 Opmerkingen en tips

* **Vereist vóór het handelen:** Het symbool MOET in Market Watch staan voordat je ermee kunt handelen of je kunt abonneren op de gegevens ervan.
* **Idempotente operatie:** Een reeds geselecteerd symbool toevoegen of een reeds verwijderd symbool verwijderen geeft succes terug.
* **Niet-bestaande symbolen:** Het selecteren van een niet-bestaand symbool geeft `success=False` terug.
* **Beheer van Market Watch:** Gebruik dit om programmatisch te beheren welke symbolen zichtbaar zijn in MT5.
* **Prestaties:** Het verwijderen van ongebruikte symbolen uit Market Watch kan de prestaties verbeteren en het netwerkverkeer verminderen.
* **Symboolgroepen:** Sommige brokers organiseren symbolen in groepen - zorg ervoor dat de symboolnaam exact is, inclusief achtervoegsels.
* **Hoofdlettergevoelig:** Symboolnamen zijn hoofdlettergevoelig (meestal in hoofdletters).
* **Succesindicator:** Controleer altijd `data.success` om te verifiëren dat de operatie succesvol is voltooid.

---

## 🔗 Gebruiksvoorbeelden

### 1) Een symbool toevoegen aan Market Watch (AANBEVOLEN)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Voegt een symbool toe aan Market Watch vóór het handelen"""

    # Symbool toevoegen
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} toegevoegd aan Market Watch")
        return True
    else:
        print(f"Kon {symbol} niet toevoegen aan Market Watch")
        return False

# Gebruik
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Een symbool verwijderen uit Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Verwijdert een symbool uit Market Watch om op te ruimen"""

    # Symbool verwijderen
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} verwijderd uit Market Watch")
        return True
    else:
        print(f"Kon {symbol} niet verwijderen")
        return False

# Gebruik
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Meerdere symbolen toevoegen met foutafhandeling

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Voegt meerdere symbolen toe aan Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nToegevoegd: {len(results['added'])}, Mislukt: {len(results['failed'])}")
    return results

# Gebruik
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) De handelsomgeving instellen

```python
async def setup_trading_symbols(account: MT5Account):
    """Stelt de symbolen in vóór de handelssessie"""

    # De vereiste symbolen definiëren
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Handelsomgeving instellen...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} klaar")
        else:
            print(f"  {symbol} MISLUKT - controleer de symboolnaam")
            return False

    print("Alle symbolen zijn klaar om te handelen!")
    return True

# Gebruik
if await setup_trading_symbols(account):
    print("Handelsstrategie starten...")
```

### 5) Ongebruikte symbolen opschonen

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Verwijdert alle symbolen behalve de opgegeven symbolen"""

    # Alle symbolen ophalen die momenteel in Market Watch staan

    # Het totale aantal symbolen ophalen
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Verzamel eerst alle namen: indexen verschuiven wanneer symbolen worden verwijderd,
    # dus verwijder niet terwijl je de lijst op index doorloopt.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Verwijder daarna, in een aparte lus, de symbolen die niet in de bewaarlijst staan
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Verwijderd: {symbol}")

    print(f"\n{len(removed)} symbolen verwijderd uit Market Watch")
    return removed

# Gebruik
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Symboolselectie verifiëren met timeout

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Selecteert een symbool met timeout"""

    # Deadline berekenen
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "toegevoegd aan" if select else "verwijderd uit"
        verb = "toevoegen" if select else "verwijderen"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"Kon {symbol} niet {verb}")

        return data.success

    except Exception as e:
        print(f"Timeout of fout bij het selecteren van {symbol}: {e}")
        return False

# Gebruik
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Symbolen voorbereiden voor een strategie

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Bereidt Market Watch voor op de handelsstrategie

    Argumenten:
        strategy_symbols: Dict van {symbol: should_select}
    """

    print("Market Watch configureren voor de strategie...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Toevoegen" if should_select else "Verwijderen"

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

        action_word = "aan" if should_select else "uit"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nResultaten: {success_count} geslaagd, {fail_count} mislukt")

    if fail_count > 0:
        print("WAARSCHUWING: Sommige symbolen zijn mislukt - controleer de symboolnamen")
        return False

    return True

# Gebruik
strategy_config = {
    "EURUSD": True,   # Toevoegen
    "GBPUSD": True,   # Toevoegen
    "USDJPY": True,   # Toevoegen
    "XAUUSD": False,  # Verwijderen
    "BTCUSD": False   # Verwijderen
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch is succesvol geconfigureerd!")
```

---

## 📚 Zie ook

* [symbol_exist](./symbol_exist.md) - Controleren of een symbool op de server bestaat
* [symbol_name](./symbol_name.md) - Symboolnaam ophalen op index
* [symbols_total](./symbols_total.md) - Het totale aantal symbolen ophalen
* [symbol_info_tick](./symbol_info_tick.md) - Tickgegevens van het symbool ophalen (vereist dat het symbool eerst is geselecteerd)
