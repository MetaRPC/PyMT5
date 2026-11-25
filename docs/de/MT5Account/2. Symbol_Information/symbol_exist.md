# Prüfen, ob ein Symbol existiert

> **Anfrage:** prüfen, ob ein Symbol mit dem angegebenen Namen auf der Handelsplattform existiert.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.symbol_exist(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.MarketInfo`
* **Proto-Definition:** `SymbolExist` (definiert in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Low-Level-Client (generiert):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Prüfen, ob ein Symbol existiert und ob es ein Standard- oder ein benutzerdefiniertes Symbol ist.
* **Wozu es dient.** Symbolnamen vor dem Handel oder dem Abfragen von Daten validieren.
* **Wann verwenden.** Verwenden Sie es vor dem Handel oder dem Abonnieren von Symboldaten.

---

## 🎯 Zweck

Verwenden Sie es, um Symbole zu validieren:

* Prüfen, ob ein Symbol auf der Plattform existiert
* Standard- von benutzerdefinierten Symbolen unterscheiden
* Benutzereingaben validieren
* Fehler beim Abfragen nicht existierender Symbole verhindern
* Validierung vor dem Handel

---

## 📚 Anleitung

Für eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [symbol_exist - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Methoden-Signatur

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Anfrage-Nachricht:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Antwort-Nachricht:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 Eingabe

| Parameter     | Typ                     | Beschreibung                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (erforderlich)        | Zu prüfender Symbolname                                    |
| `deadline`    | `datetime` (optional)   | Deadline für den gRPC-Aufruf (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | Event zum Abbrechen der Operation                    |

---

## ⬆️ Ausgabe - `SymbolExistData`

| Feld        | Typ    | Python-Typ  | Beschreibung                                      |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True, wenn das Symbol existiert                            |
| `is_custom` | `bool` | `bool`      | True, wenn das Symbol benutzerdefiniert ist (nicht Standard)          |

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Eingebauter Schutz gegen vorübergehende gRPC-Fehler.
* **Groß-/Kleinschreibung:** Symbolnamen beachten die Groß-/Kleinschreibung.

---

## 🔗 Anwendungsbeispiele

### 1) Prüfen, ob ein Symbol existiert

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD existiert ({symbol_type})")
    else:
        print("[ERROR] EURUSD existiert nicht")
```

### 2) Symbol vor dem Handel validieren

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Validate symbol exists before trading"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Symbol {symbol} existiert nicht")
        return False

    print(f"[OK] Symbol {symbol} validiert")
    return True

# Verwendung:
if await validate_symbol(account, "EURUSD"):
    # Trade platzieren
    pass
```

### 3) Mehrere Symbole prüfen

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Check which symbols exist"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Ergebnisse ausgeben
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'exists' if exists else 'not found'}")

    return results

# Verwendung:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Gültige Symbole filtern

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Filter out non-existent symbols"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} von {len(symbols)} Symbolen sind gültig")
    return valid_symbols

# Verwendung:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Benutzerdefinierte Symbole identifizieren

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Get symbol type (standard/custom/not found)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Verwendung:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD Typ: {symbol_type}")
```

---

## Gängige Muster

### Schnelle Existenzprüfung

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Quick check if symbol exists"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Siehe auch

* [symbols_total](./symbols_total.md) - Gesamtanzahl der Symbole abrufen
* [symbol_name](./symbol_name.md) - Symbolnamen nach Index abrufen
* [symbol_select](./symbol_select.md) - Symbol aus der Market Watch hinzufügen/entfernen
