# Symbolnamen anhand des Index abrufen

> **Anfrage:** Symbolnamen anhand der Indexposition abrufen.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.symbol_name(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.MarketInfo`
* **Proto-Definition:** `SymbolName` (definiert in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Low-Level-Client (generiert):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Symbolnamen anhand seiner numerischen Indexposition in der Symbolliste abrufen.
* **Wozu es dient.** Symbole sequenziell aufzählen, verfügbare Symbole programmatisch durchlaufen.
* **Wann verwenden.** Zusammen mit `symbols_total()` verwenden, um alle Symbole oder die Market-Watch-Symbole zu durchlaufen.

---

## 🎯 Zweck

Verwenden Sie es zum Aufzählen von Symbolen:

* Alle verfügbaren Symbole durchlaufen
* Market-Watch-Symbole nach Position abrufen
* Symbollisten programmatisch erstellen
* Eine Oberfläche zur Symbolauswahl implementieren
* Verfügbare Handelsinstrumente ermitteln
* Indexpositionen auf Symbolnamen abbilden

---

## 📚 Anleitung

Für eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [symbol_name - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Methoden-Signatur

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Anfrage-Nachricht:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Antwort-Nachricht:**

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

## 🔽 Eingabe

| Parameter     | Typ                     | Beschreibung                                            |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (erforderlich)    | Symbol-Index (nullbasiert, beginnend bei 0)             |
| `selected`    | `bool` (erforderlich)   | True = nur Market Watch, False = alle verfügbaren Symbole |
| `deadline`    | `datetime` (optional)   | Deadline für den gRPC-Aufruf (UTC datetime)             |
| `cancellation_event` | `asyncio.Event` (optional) | Event zum Abbrechen der Operation                |

---

## ⬆️ Ausgabe

| Feld   | Typ      | Python-Typ  | Beschreibung                        |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | Symbolname am angegebenen Index    |

**Rückgabewert:** Die Methode gibt ein `SymbolNameData`-Objekt mit dem Feld `name` zurück, das den Symbolnamen enthält.

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Eingebauter Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Standard-Timeout:** Wenn `deadline` gleich `None` ist, wartet die Methode unbegrenzt (oder bis zum Server-Timeout).
* **Zugriff auf den Wert:** Das zurückgegebene Objekt hat ein Feld `.name`, das den String mit dem Symbolnamen enthält.
* **Index-Bereich:** Gültige Indizes reichen von 0 bis `symbols_total() - 1`. Indizes außerhalb des Bereichs lösen einen Fehler aus.
* **Selected vs. alle:** Verwenden Sie `selected=True` für Market-Watch-Symbole, `selected=False` für alle Broker-Symbole.
* **Abhängigkeit von der Reihenfolge:** Die Reihenfolge der Symbole kann sich zwischen Aufrufen ändern, wenn Market Watch geändert wird.
* **Nullbasierte Indizierung:** Das erste Symbol befindet sich am Index 0, nicht 1.
* **Mit symbols_total kombinieren:** Rufen Sie immer zuerst `symbols_total()` auf, um den gültigen Index-Bereich zu erhalten.

---

## 🔗 Anwendungsbeispiele

### 1) Alle Market-Watch-Symbole abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Get list of all symbols in Market Watch"""

    # Gesamtzahl der Market-Watch-Symbole abrufen
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"{total} Symbole in Market Watch gefunden")

    # Durchlaufen und alle Symbolnamen sammeln
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Verwendung
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Market-Watch-Symbole: {mw_symbols}")
```

### 2) Alle vom Broker verfügbaren Symbole abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Get list of ALL symbols available from broker"""

    # Gesamtzahl aller Symbole abrufen
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"{total} Symbole gesamt vom Broker gefunden")

    # Durchlaufen und alle Symbolnamen sammeln
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Verwendung
all_symbols = await get_all_broker_symbols(account)
print(f"Verfügbare Symbole gesamt: {len(all_symbols)}")
```

### 3) Die ersten 10 Market-Watch-Symbole ausgeben

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Display first N symbols from Market Watch"""

    print(f"Erste {count} Market-Watch-Symbole:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] Index {i}: {e}")
            break

# Verwendung
await print_first_symbols(account, count=10)
```

### 4) Symbole anhand eines Musters finden

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Find symbols matching a text pattern"""

    # Gesamtzahl abrufen
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Nach übereinstimmenden Symbolen suchen
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Verwendung
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"{len(usd_symbols)} Symbole mit 'USD' gefunden: {usd_symbols}")
```

### 5) Market Watch mit allen verfügbaren Symbolen vergleichen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Compare Market Watch symbols with all available symbols"""

    # Market-Watch-Symbole abrufen
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Alle Broker-Symbole abrufen
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Symbol-Statistik:")
    print(f"  Market Watch: {mw_total} Symbole")
    print(f"  Verfügbar vom Broker: {all_total} Symbole")
    print(f"  Nicht in Market Watch: {all_total - mw_total} Symbole")

# Verwendung
await compare_symbol_lists(account)
```

### 6) Symbole mit Fehlerbehandlung abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Get symbols with robust error handling"""

    symbols = []

    try:
        # Gesamtzahl abrufen
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Mit Fehlerbehandlung durchlaufen
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Fehler beim Abrufen von Symbol mit Index {i}: {e}")
                # Mit dem nächsten Symbol fortfahren
                continue

        print(f"{len(symbols)} von {total} Symbolen erfolgreich abgerufen")

    except Exception as e:
        print(f"Fehler beim Abrufen der Symbolanzahl: {e}")

    return symbols

# Verwendung
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Symbolnamen mit Timeout abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Deadline setzen
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"Erstes Symbol: {symbol_data.name}")
except Exception as e:
    print(f"Timeout oder Fehler: {e}")
```

### 8) Symbol-Dictionary mit Metadaten erstellen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Build dictionary mapping indices to symbol info"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Zusätzliche Informationen abrufen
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

# Verwendung
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (Nachkommastellen={info['digits']})")
```

---

## 📚 Siehe auch

* [symbols_total](./symbols_total.md) - Gesamtzahl der Symbole abrufen (vor dem Aufruf von symbol_name verwenden)
* [symbol_exist](./symbol_exist.md) - Prüfen, ob ein bestimmtes Symbol existiert
* [symbol_select](./symbol_select.md) - Symbole zu Market Watch hinzufügen/daraus entfernen
