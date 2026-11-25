# Prüfen, ob ein Symbol synchronisiert ist

> **Anfrage:** prüfen, ob die Daten eines Symbols mit dem Server synchronisiert sind.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.symbol_is_synchronized(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.MarketInfo`
* **Proto-Definition:** `SymbolIsSynchronized` (definiert in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Low-Level-Client (generiert):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Prüfen, ob die Marktdaten eines Symbols aktuell mit dem Server des Brokers synchronisiert sind.
* **Wozu es dient.** Sicherstellen, dass das Symbol gültige, aktuelle Daten hat, bevor Kurse abgefragt oder Orders platziert werden.
* **Wann verwenden.** Nach der Auswahl eines Symbols, vor dem Lesen von Tick-Daten oder beim Validieren der Verfügbarkeit eines Symbols.

---

## 🎯 Zweck

Verwenden Sie es, um die Verfügbarkeit der Symboldaten zu überprüfen:

* Synchronisationsstatus eines Symbols vor dem Handel prüfen
* Symboldaten nach dem Aufruf von `symbol_select()` validieren
* Sicherstellen, dass die Tick-Daten aktuell und gültig sind
* Fehlende oder veraltete Marktdaten diagnostizieren
* Retry-Logik für die Symbolauswahl implementieren
* Verbindung eines Symbols vor Operationen überprüfen

---

## 📚 Anleitung

Für eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [symbol_is_synchronized - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Methoden-Signatur

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Anfrage-Nachricht:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Antwort-Nachricht:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 Eingabe

| Parameter     | Typ                    | Beschreibung                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (erforderlich)        | Zu prüfender Symbolname                                    |
| `deadline`    | `datetime` (optional)   | Deadline für den gRPC-Aufruf (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (optional) | Event zum Abbrechen der Operation                    |

---

## ⬆️ Ausgabe

| Feld          | Typ   | Python-Typ | Beschreibung                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True, wenn die Symboldaten synchronisiert sind        |

**Rückgabewert:** Die Methode gibt ein `SymbolIsSynchronizedData`-Objekt mit dem booleschen Feld `synchronized` zurück.

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Eingebauter Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Standard-Timeout:** Wenn `deadline` gleich `None` ist, wartet die Methode unbegrenzt (oder bis zum Server-Timeout).
* **Zugriff auf den Wert:** Das zurückgegebene Objekt hat ein Feld `.synchronized` (nicht `.is_synchronized`).
* **Symbolauswahl:** Wenn `synchronized` gleich `False` ist, rufen Sie `symbol_select(symbol, True)` auf, um das Symbol zur Market Watch hinzuzufügen.
* **Synchronisationsverzögerung:** Nach der Auswahl eines Symbols kann die Synchronisation 1-2 Sekunden dauern.
* **Retry-Logik:** Implementieren Sie ein Polling mit Verzögerungen, wenn Sie auf die Synchronisation warten.
* **Abhängigkeit von Tick-Daten:** Wenn nicht synchronisiert, kann `symbol_info_tick()` null oder veraltete Werte zurückgeben.
* **Kein Fehler:** Die Rückgabe von `False` ist ein normaler Zustand, keine Fehlerbedingung.

---

## 🔗 Anwendungsbeispiele

### 1) Prüfen, ob ein Symbol synchronisiert ist

```python

# Synchronisationsstatus prüfen
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Symbol ist synchronisiert")
else:
    print("Symbol ist NICHT synchronisiert")
```

### 2) Sicherstellen, dass das Symbol vor dem Abrufen des Ticks synchronisiert ist

```python

async def get_synchronized_tick(account, symbol: str):
    """Get tick data only if symbol is synchronized"""

    # Synchronisation prüfen
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Symbol {symbol} nicht synchronisiert, wähle aus...")

        # Symbol auswählen
        await account.symbol_select(symbol, True)

        # Einen Moment auf die Synchronisation warten
        import asyncio
        await asyncio.sleep(1)

        # Erneut prüfen
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Failed to synchronize {symbol}")

    # Jetzt ist es sicher, den Tick abzurufen
    tick = await account.symbol_info_tick(symbol)
    return tick

# Verwendung
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Mit Timeout auf die Synchronisation warten

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Wait for symbol to synchronize with timeout"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Aktuellen Status prüfen
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} synchronisiert")
            return True

        # Timeout prüfen
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timeout beim Warten auf Synchronisation von {symbol}")
            return False

        # Vor der nächsten Prüfung warten
        await asyncio.sleep(check_interval)

# Verwendung
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Bereit zum Handeln")
else:
    print("Symbol nicht verfügbar")
```

### 4) Mehrere Symbole im Batch prüfen

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Check synchronization status for multiple symbols"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Fehler beim Prüfen von {symbol}: {e}")
            results[symbol] = False

    # Ergebnisse anzeigen
    print(f"{'Symbol':<10} {'Status':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Synchronized" if is_synced else "Not synced"
        print(f"{symbol:<10} {status:<15}")

    return results

# Verwendung
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Symbol auswählen und auf Synchronisation warten

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Select symbol and wait for synchronization"""

    # Zuerst prüfen, ob bereits synchronisiert
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} bereits synchronisiert")
        return True

    # Symbol auswählen
    print(f"Wähle {symbol} aus...")
    await account.symbol_select(symbol, True)

    # Mit exponentiellem Backoff wiederholen
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} nach {attempt + 1} Versuch(en) synchronisiert")
            return True

        print(f"Versuch {attempt + 1}/{max_retries}: warte noch...")

    print(f"Synchronisierung von {symbol} nach {max_retries} Versuchen fehlgeschlagen")
    return False

# Verwendung
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Synchronisation mit Timeout-Parameter prüfen

```python
from datetime import datetime, timedelta, timezone

# Deadline für den Aufruf setzen
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Symbol ist synchronisiert")
    else:
        print("Symbol benötigt Synchronisation")
except Exception as e:
    print(f"Timeout oder Fehler: {e}")
```

### 7) Vor einer Handelsoperation validieren

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Comprehensive check that symbol is ready for trading.
    Returns True only if symbol exists, is selected, and synchronized.
    """

    # Schritt 1: Prüfen, ob das Symbol existiert
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Symbol {symbol} existiert nicht")
        return False
    print(f"Symbol existiert")

    # Schritt 2: Prüfen, ob es ausgewählt ist
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Symbol nicht ausgewählt, wird zu Market Watch hinzugefügt...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Schritt 3: Synchronisation prüfen
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Warte auf Synchronisation...")

        # Bis zu 5 Sekunden warten
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Symbol {symbol} konnte nicht synchronisiert werden")
            return False

    print(f"Symbol {symbol} ist handelsbereit")
    return True

# Verwendung
if await validate_symbol_ready(account, "EURUSD"):
    # Es ist sicher, Orders zu platzieren
    print("Fahre mit Trade fort...")
else:
    print("Handel nicht möglich - Symbol nicht bereit")
```

---

## 📚 Siehe auch

* [symbol_select](./symbol_select.md) - Symbol in der Market Watch auswählen/abwählen
* [symbol_exist](./symbol_exist.md) - Prüfen, ob ein Symbol existiert
* [symbol_info_tick](./symbol_info_tick.md) - Aktuelle Tick-Daten abrufen (erfordert ein synchronisiertes Symbol)
* [symbol_info_integer](./symbol_info_integer.md) - Integer-Eigenschaften eines Symbols abrufen
