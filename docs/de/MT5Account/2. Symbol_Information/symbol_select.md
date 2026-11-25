# Symbol zu Market Watch hinzufügen oder daraus entfernen

> **Anfrage:** ein Symbol zum Market-Watch-Fenster hinzufügen oder daraus entfernen, um es für den Handel und Datenabonnements verfügbar zu machen.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.symbol_select(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.MarketInfo`
* **Proto-Definition:** `SymbolSelect` (definiert in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Low-Level-Client (generiert):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Ein Symbol zum Market-Watch-Fenster hinzufügen oder daraus entfernen (macht das Symbol für Handel und Abonnements verfügbar/nicht verfügbar).
* **Wozu es dient.** Erforderlich vor dem Handel oder dem Abonnieren von Symboldaten - MT5 erlaubt Operationen nur für Symbole in Market Watch.
* **Wann verwenden.** Vor jeglichen Handelsoperationen oder Datenabonnements für ein Symbol; beim Aufräumen nicht verwendeter Symbole.

---

## 🎯 Zweck

Verwenden Sie es zur Verwaltung von Market Watch:

* Symbol vor dem Handel zu Market Watch hinzufügen
* Symbol für Kursabonnements aktivieren
* Nicht verwendete Symbole entfernen, um den Overhead zu reduzieren
* Die Handelsumgebung programmatisch vorbereiten
* Market Watch nach einer Handelssession aufräumen
* Verfügbarkeit eines Symbols für Operationen prüfen

---

## 📚 Anleitung

Für eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [symbol_select - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Methoden-Signatur

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Anfrage-Nachricht:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Antwort-Nachricht:**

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

## 🔽 Eingabe

| Parameter     | Typ                     | Beschreibung                                            |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (erforderlich)    | Symbolname (z. B. "EURUSD", "BTCUSD")                  |
| `select`      | `bool` (erforderlich)   | `True` = zu Market Watch hinzufügen, `False` = entfernen |
| `deadline`    | `datetime` (optional)   | Deadline für den gRPC-Aufruf (UTC datetime)             |
| `cancellation_event` | `asyncio.Event` (optional) | Event zum Abbrechen der Operation                |

---

## ⬆️ Ausgabe

| Feld      | Typ    | Python-Typ  | Beschreibung                                            |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True`, wenn die Operation erfolgreich war, `False` bei Fehlschlag |

**Rückgabewert:** Die Methode gibt ein `SymbolSelectData`-Objekt mit dem Erfolgsstatus zurück.

---

## 🧱 Zugehörige Enums

Diese Methode verwendet keine Enums.

---

## 🧩 Hinweise & Tipps

* **Erforderlich vor dem Handel:** Das Symbol MUSS in Market Watch sein, bevor Sie es handeln oder seine Daten abonnieren können.
* **Idempotente Operation:** Das Hinzufügen eines bereits ausgewählten Symbols oder das Entfernen eines bereits entfernten Symbols gibt success zurück.
* **Nicht existierende Symbole:** Die Auswahl eines nicht existierenden Symbols gibt `success=False` zurück.
* **Market-Watch-Verwaltung:** Verwenden Sie dies, um programmatisch zu steuern, welche Symbole in MT5 sichtbar sind.
* **Performance:** Das Entfernen nicht verwendeter Symbole aus Market Watch kann die Performance verbessern und den Netzwerkverkehr reduzieren.
* **Symbolgruppen:** Einige Broker organisieren Symbole in Gruppen - stellen Sie sicher, dass der Symbolname exakt ist, einschließlich Suffixe.
* **Groß-/Kleinschreibung:** Symbolnamen beachten die Groß-/Kleinschreibung (üblicherweise Großbuchstaben).
* **Erfolgsindikator:** Prüfen Sie immer `data.success`, um sicherzustellen, dass die Operation erfolgreich abgeschlossen wurde.

---

## 🔗 Anwendungsbeispiele

### 1) Symbol zu Market Watch hinzufügen (EMPFOHLEN)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Add symbol to Market Watch before trading"""

    # Symbol hinzufügen
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} zu Market Watch hinzugefügt")
        return True
    else:
        print(f"{symbol} konnte nicht zu Market Watch hinzugefügt werden")
        return False

# Verwendung
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Symbol aus Market Watch entfernen

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Remove symbol from Market Watch to clean up"""

    # Symbol entfernen
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} aus Market Watch entfernt")
        return True
    else:
        print(f"{symbol} konnte nicht entfernt werden")
        return False

# Verwendung
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Mehrere Symbole mit Fehlerbehandlung hinzufügen

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Add multiple symbols to Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nHinzugefügt: {len(results['added'])}, Fehlgeschlagen: {len(results['failed'])}")
    return results

# Verwendung
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Handelsumgebung einrichten

```python
async def setup_trading_symbols(account: MT5Account):
    """Setup symbols before trading session"""

    # Erforderliche Symbole definieren
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Richte Handelsumgebung ein...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} bereit")
        else:
            print(f"  {symbol} FEHLGESCHLAGEN - Symbolnamen prüfen")
            return False

    print("Alle Symbole handelsbereit!")
    return True

# Verwendung
if await setup_trading_symbols(account):
    print("Starte Handelsstrategie...")
```

### 5) Nicht verwendete Symbole aufräumen

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Remove all symbols except specified ones"""

    # Alle derzeit in Market Watch befindlichen Symbole abrufen

    # Gesamtzahl der Symbole abrufen
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Zuerst alle Namen sammeln: beim Entfernen verschieben sich die Indizes,
    # daher nicht während des Durchlaufens der Liste nach Index entfernen.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Dann in einer separaten Schleife die entfernen, die nicht in der Behalteliste sind
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Entfernt: {symbol}")

    print(f"\n{len(removed)} Symbole aus Market Watch entfernt")
    return removed

# Verwendung
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Symbolauswahl mit Timeout verifizieren

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Select symbol with timeout"""

    # Deadline berechnen
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "added to" if select else "removed from"
        verb = "add" if select else "remove"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"{verb} von {symbol} fehlgeschlagen")

        return data.success

    except Exception as e:
        print(f"Timeout oder Fehler beim Auswählen von {symbol}: {e}")
        return False

# Verwendung
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Symbole für eine Strategie vorbereiten

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Prepare Market Watch for trading strategy

    Args:
        strategy_symbols: Dict of {symbol: should_select}
    """

    print("Konfiguriere Market Watch für Strategie...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Adding" if should_select else "Removing"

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

        action_word = "to" if should_select else "from"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nErgebnisse: {success_count} erfolgreich, {fail_count} fehlgeschlagen")

    if fail_count > 0:
        print("WARNUNG: Einige Symbole fehlgeschlagen - Symbolnamen prüfen")
        return False

    return True

# Verwendung
strategy_config = {
    "EURUSD": True,   # Hinzufügen
    "GBPUSD": True,   # Hinzufügen
    "USDJPY": True,   # Hinzufügen
    "XAUUSD": False,  # Entfernen
    "BTCUSD": False   # Entfernen
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch erfolgreich konfiguriert!")
```

---

## 📚 Siehe auch

* [symbol_exist](./symbol_exist.md) - Prüfen, ob ein Symbol auf dem Server existiert
* [symbol_name](./symbol_name.md) - Symbolnamen anhand des Index abrufen
* [symbols_total](./symbols_total.md) - Gesamtzahl der Symbole abrufen
* [symbol_info_tick](./symbol_info_tick.md) - Tick-Daten eines Symbols abrufen (erfordert, dass das Symbol zuvor ausgewählt wurde)
