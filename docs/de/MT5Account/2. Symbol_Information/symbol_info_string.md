# Get Symbol String Property

> **Anfrage:** den Wert einer Eigenschaft vom Typ String für ein Symbol abrufen.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.symbol_info_string(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.MarketInfo`
* **Proto-Definition:** `SymbolInfoString` (definiert in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Low-Level-Client (generiert):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Einen einzelnen Wert einer Eigenschaft vom Typ String für ein Symbol abrufen (DESCRIPTION, CURRENCY_BASE, PATH usw.).
* **Wozu es dient.** Bestimmte Text-Eigenschaften des Symbols abrufen, etwa Währungscodes, Beschreibungen und Metadaten.
* **Wann verwenden.** Verwenden Sie `symbol_params_many()` für mehrere Eigenschaften. Verwenden Sie diese Methode für Abfragen einer einzelnen Eigenschaft.

---

## 🎯 Zweck

Verwenden Sie es, um bestimmte String-Symbol-Eigenschaften abzufragen:

* Beschreibung des Symbols und Anzeigenamen abrufen
* Währungscodes abrufen (Basis, Gewinn, Margin)
* Pfad und Kategorisierung des Symbols prüfen
* Börsen- und ISIN-Informationen abrufen
* Formel und Metadaten des Symbols abfragen
* Bank- und Länderinformationen prüfen

---

## 📚 Anleitung

Für eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [symbol_info_string - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Methoden-Signatur

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Anfrage-Nachricht:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Antwort-Nachricht:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 Eingabe

| Parameter   | Typ                             | Beschreibung                                    |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (erforderlich)                 | Name des Symbols                                    |
| `property`  | `SymbolInfoStringProperty` (enum) | Abzurufende Eigenschaft (DESCRIPTION, PATH usw.) |
| `deadline`    | `datetime` (optional)             | Deadline für den gRPC-Aufruf (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | Event zum Abbrechen der Operation |

---

## ⬆️ Ausgabe

| Feld   | Typ     | Python-Typ | Beschreibung                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | Der String-Wert der Eigenschaft   |

**Rückgabewert:** Die Methode gibt ein `SymbolInfoStringData`-Objekt zurück, dessen Feld `value` die angeforderte Eigenschaft enthält.

---

## 🧱 Zugehörige Enums (aus proto)

> **Hinweis:** Verwenden Sie im Python-Code den vollständigen Enum-Pfad aus dem market_info-Modul.

### `SymbolInfoStringProperty`

Definiert in `mt5-term-api-market-info.proto`.

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Basis des Symbols |
| `SYMBOL_CATEGORY` | 1 | Kategorie des Symbols |
| `SYMBOL_COUNTRY` | 2 | Land des Symbols |
| `SYMBOL_SECTOR_NAME` | 3 | Name des Sektors |
| `SYMBOL_INDUSTRY_NAME` | 4 | Name der Branche |
| `SYMBOL_CURRENCY_BASE` | 5 | Basiswährung |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Gewinnwährung |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Margin-Währung |
| `SYMBOL_BANK` | 8 | Kurs liefernde Bank |
| `SYMBOL_DESCRIPTION` | 9 | Beschreibung des Symbols |
| `SYMBOL_EXCHANGE` | 10 | Name der Börse |
| `SYMBOL_FORMULA` | 11 | Formel für benutzerdefinierte Symbole |
| `SYMBOL_ISIN` | 12 | ISIN-Code |
| `SYMBOL_PAGE` | 13 | URL der Webseite |
| `SYMBOL_PATH` | 14 | Pfad des Symbols im Symbolbaum |

**Verwendung in Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Beschreibung des Symbols abrufen
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Beschreibung: {desc.value}")

# Währungspaar abrufen
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Paar: {base.value}/{profit.value}")
```

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Eingebauter Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Standard-Timeout:** Wenn `deadline` gleich `None` ist, wartet die Methode unbegrenzt (oder bis zum Server-Timeout).
* **Zugriff auf den Wert:** Das zurückgegebene `SymbolInfoStringData`-Objekt hat ein Feld `.value`, das den String enthält.
* **Währungs-Eigenschaften:** CURRENCY_BASE, CURRENCY_PROFIT und CURRENCY_MARGIN sind für Margin- und Gewinnberechnungen unerlässlich.
* **Pfad-Format:** SYMBOL_PATH verwendet Backslashes als Trennzeichen (z. B. "Forex\\Majors\\EURUSD").
* **Leere Werte:** Einige Eigenschaften können leere Strings zurückgeben, wenn sie vom Broker nicht gesetzt wurden.
* **ISIN-Codes:** Nur für Wertpapiere wie Aktien und Anleihen verfügbar.

---

## 🔗 Anwendungsbeispiele

### 1) Beschreibung des Symbols abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Beschreibung des Symbols abrufen
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Beschreibung: {result.value}")  # Ausgabe: Description: Euro vs US Dollar
```

### 2) Währungs-Triplett abrufen (Basis, Gewinn, Margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Alle drei Währungscodes abrufen
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"XAUUSD Währungen:")
print(f"  Basis: {base.value}")      # XAU (Gold)
print(f"  Gewinn: {profit.value}")  # USD
print(f"  Margin: {margin.value}")  # USD
```

### 3) Pfad des Symbols abrufen und die Hierarchie parsen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Pfad-Hierarchie parsen
path = result.value
folders = path.split("\\")

print(f"Symbol-Pfad: {path}")
print(f"Hierarchie: {' > '.join(folders)}")
# Ausgabe: Hierarchy: Forex > Majors > EURUSD
```

### 4) ISIN-Code für Aktien abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL ISIN: {result.value}")
else:
    print("ISIN nicht verfügbar")
```

### 5) Name der Börse abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Börse: {result.value}")
```

### 6) Metadaten des Symbols anzeigen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Display comprehensive string metadata for a symbol"""

    # Beschreibung abrufen
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Pfad abrufen
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Währungen abrufen
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Symbol-Metadaten: {symbol}")
    print(f"  Beschreibung: {desc.value}")
    print(f"  Pfad: {path.value}")
    print(f"  Basiswährung: {base_curr.value}")
    print(f"  Gewinnwährung: {profit_curr.value}")

# Verwendung
await display_symbol_metadata(account, "EURUSD")
```

### 7) Symbol mit Timeout abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"Beschreibung: {result.value}")
except Exception as e:
    print(f"Timeout oder Fehler: {e}")
```

---

## 📚 Siehe auch

* [symbol_info_double](./symbol_info_double.md) - double-Eigenschaften abrufen
* [symbol_info_integer](./symbol_info_integer.md) - Integer-Eigenschaften abrufen
* [symbol_params_many](./symbol_params_many.md) - Alle Symbolparameter auf einmal abrufen
