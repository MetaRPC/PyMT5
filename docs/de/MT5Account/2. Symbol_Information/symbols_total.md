# Gesamtzahl der Symbole abrufen

> **Anfrage:** Gesamtzahl der verfügbaren Symbole auf der Handelsplattform.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.symbols_total(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.MarketInfo`
* **Proto-Definition:** `SymbolsTotal` (definiert in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Low-Level-Client (generiert):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Die Gesamtzahl der auf der Plattform verfügbaren Symbole abrufen.
* **Wozu es dient.** Prüfen, wie viele Symbole verfügbar sind: alle Symbole oder nur die Market-Watch-Symbole.
* **Wann verwenden.** Für eine schnelle Symbolzählung verwenden. Zum Durchlaufen von Symbolen `symbol_params_many()` (ein Aufruf) gegenüber vielen `symbol_name()`-Aufrufen bevorzugen.

---

## 🎯 Zweck

Verwenden Sie es, um die Anzahl der Symbole abzurufen:

* Gesamtzahl der Symbole auf der Plattform prüfen
* Symbole in Market Watch zählen
* Verfügbarkeit von Symbolen prüfen
* Schnelle Prüfung vor dem Durchlaufen von Symbolen
* Änderungen der Symbolliste überwachen

---

## 📚 Anleitung

Für eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [symbols_total - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Methoden-Signatur

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Anfrage-Nachricht:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Antwort-Nachricht:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**Parameter-Zuordnung:**
- Der Python-Parameter `selected_only` wird auf das protobuf-Feld `mode` abgebildet

---

## 🔽 Eingabe

| Parameter     | Typ                     | Beschreibung                                            |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (erforderlich) | True = nur Market-Watch-Symbole zählen, False = alle zählen |
| `deadline`    | `datetime` (optional)   | Deadline für den gRPC-Aufruf (UTC datetime)            |
| `cancellation_event` | `asyncio.Event` (optional) | Event zum Abbrechen der Operation                |

**Verwendung:**

```python
from datetime import datetime, timedelta

# Alle Symbole zählen
data = await account.symbols_total(selected_only=False)

# Nur Market-Watch-Symbole zählen
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Ausgabe - `SymbolsTotalData`

| Feld    | Typ     | Python-Typ  | Beschreibung                                     |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | Gesamtzahl der Symbole                           |

**Rückgabewert:** Die Methode gibt ein `SymbolsTotalData`-Objekt mit dem Feld `total` zurück.

---

## 🧱 Zugehörige Enums (aus proto)

Diese Methode verwendet keine Enums.

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Eingebauter Schutz gegen vorübergehende gRPC-Fehler.
* **Market Watch vs. Alle:** `selected_only=True` zählt nur die in Market Watch sichtbaren Symbole; `False` zählt alle verfügbaren Symbole.
* **Verbindung erforderlich:** Rufen Sie zuerst `connect_by_host_port()` oder `connect_by_server_name()` auf.
* **Thread-Sicherheit:** Kann sicher parallel aus mehreren asyncio-Tasks aufgerufen werden.
* **Performance:** Dies ist ein leichtgewichtiger Aufruf - verwenden Sie ihn bedenkenlos zur Validierung vor Operationen.
* **Rückgabetyp:** Die Methode gibt ein protobuf-Objekt `SymbolsTotalData` zurück (der Python-Typ entspricht den Feldtypen).

---

## 🔗 Anwendungsbeispiele

### 1) Gesamtzahl der Symbole abrufen

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Alle Symbole zählen
        data_all = await account.symbols_total(selected_only=False)
        print(f"Verfügbare Symbole gesamt: {data_all.total}")

        # Market-Watch-Symbole zählen
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Market-Watch-Symbole: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Market Watch mit allen Symbolen vergleichen

```python
async def compare_symbol_counts(account: MT5Account):
    """Compare Market Watch vs all available symbols"""
    # Anzahlen abrufen
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nSymbol-Statistik:")
    print(f"  Alle verfügbaren: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Nicht in Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Verwendung:
stats = await compare_symbol_counts(account)
```

### 3) Verfügbarkeit von Symbolen prüfen

```python
async def has_symbols(account: MT5Account) -> bool:
    """Check if any symbols are available"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} Symbole verfügbar")
        return True
    else:
        print("[WARNING] Keine Symbole verfügbar")
        return False

# Verwendung:
if await has_symbols(account):
    print("Bereit zum Handeln")
```

### 4) Änderungen der Symbolanzahl überwachen

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Monitor for changes in symbol count"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Symbol zu Market Watch hinzugefügt: {count} gesamt")
                else:
                    print(f"[-] Symbol aus Market Watch entfernt: {count} gesamt")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} Symbole")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Verwendung:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Validierung vor dem Durchlaufen

```python
async def iterate_symbols_safe(account: MT5Account):
    """Safely iterate through symbols with validation"""
    # Zuerst die Anzahl prüfen
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Keine Symbole in Market Watch")
        return []

    print(f"[OK] {data.total} Symbole gefunden")

    # Jetzt ist das Durchlaufen sicher
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Verwendung:
symbols = await iterate_symbols_safe(account)
print(f"Symbole: {symbols}")
```

### 6) Market-Watch-Auslastung berechnen

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Calculate Market Watch usage statistics"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nMarket-Watch-Auslastung:")
    print(f"  {used} von {total} Symbolen genutzt ({usage_pct:.1f}%)")

    return result

# Verwendung:
usage = await calculate_mw_usage(account)
```

### 7) Auf das Laden der Symbole warten

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Wait until minimum number of symbols available"""
    import time
    start_time = time.time()

    print(f"Warte auf mindestens {min_symbols} Symbol(e)...")

    while True:
        # Timeout prüfen
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: symbols not loaded after {timeout_seconds}s")

        # Symbolanzahl prüfen
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} Symbole geladen")
            return count

        print(f"[INFO] Warte... ({count} Symbole)")
        await asyncio.sleep(check_interval)

# Verwendung:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) Symbolstatistik loggen

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Log comprehensive symbol statistics"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("SYMBOL STATISTICS")
    logging.info("=" * 60)
    logging.info(f"Total symbols available: {all_data.total}")
    logging.info(f"Market Watch symbols: {mw_data.total}")
    logging.info(f"Hidden symbols: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Verwendung:
await log_symbol_statistics(account)
```

---

## Gängige Muster

### Schnelle Anzahlprüfung

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Get Market Watch symbol count"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Laden der Symbole validieren

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Check if symbols are loaded"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Siehe auch

* [symbol_params_many](./symbol_params_many.md) - Vollständige Parameter für alle Symbole abrufen (EMPFOHLEN zum Durchlaufen)
* [symbol_name](./symbol_name.md) - Symbolnamen anhand des Index abrufen
* [symbol_exist](./symbol_exist.md) - Prüfen, ob ein bestimmtes Symbol existiert
* [symbol_select](./symbol_select.md) - Symbol zu Market Watch hinzufügen/daraus entfernen
