# Integer-Eigenschaft eines Symbols abrufen

> **Anfrage:** den Wert einer Eigenschaft vom Typ Integer für ein Symbol abrufen.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.symbol_info_integer(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.MarketInfo`
* **Proto-Definition:** `SymbolInfoInteger` (definiert in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Low-Level-Client (generiert):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Einen einzelnen Wert einer Eigenschaft vom Typ Integer für ein Symbol abrufen (DIGITS, SPREAD, TRADE_MODE usw.).
* **Wozu es dient.** Bestimmte Integer-Eigenschaften eines Symbols abrufen, ohne alle Symboldaten zu laden.
* **Wann verwenden.** Verwenden Sie `symbol_params_many()` für mehrere Eigenschaften. Verwenden Sie diese Methode für Abfragen einer einzelnen Eigenschaft.

---

## 🎯 Zweck

Verwenden Sie es, um bestimmte Integer-Eigenschaften eines Symbols abzufragen:

* Nachkommastellen des Symbols abrufen (Dezimalstellen)
* Aktuellen Spread in Punkten prüfen
* Handelsmodi und Ausführungsmodi abfragen
* Zeitstempel abrufen (Startzeit, Verfall)
* Volumen-Parameter prüfen
* Trade-Stops- und Freeze-Level abrufen
* Einstellungen für den Swap-Rollover abfragen
* Order- und Filling-Modi überwachen

---

## 📚 Anleitung

Für eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [symbol_info_integer - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Methoden-Signatur

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Anfrage-Nachricht:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Antwort-Nachricht:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 Eingabe

| Parameter   | Typ                              | Beschreibung                               |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (erforderlich)                  | Symbolname                               |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Abzurufende Eigenschaft (DIGITS, SPREAD usw.) |
| `deadline`    | `datetime` (optional)             | Deadline für den gRPC-Aufruf (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | Event zum Abbrechen der Operation |

---

## ⬆️ Ausgabe

| Feld   | Typ    | Python-Typ | Beschreibung                        |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | Der Integer-Wert der Eigenschaft  |

**Rückgabewert:** Die Methode gibt ein `SymbolInfoIntegerData`-Objekt mit dem Feld `value` zurück, das die angeforderte Eigenschaft enthält.

---

## 🧱 Zugehörige Enums (aus proto)

> **Hinweis:** Verwenden Sie im Python-Code den vollständigen Enum-Pfad aus dem Modul market_info.

### `SymbolInfoIntegerProperty`

Definiert in `mt5-term-api-market-info.proto`.

### Status & Anzeige des Symbols

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | Flag für die Existenz des Symbols |
| `SYMBOL_SELECT` | 7 | Symbol in der MarketWatch ausgewählt |
| `SYMBOL_VISIBLE` | 8 | Symbol in der MarketWatch sichtbar |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Abonnement-Verzögerung |
| `SYMBOL_CUSTOM` | 3 | Flag für benutzerdefiniertes Symbol |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Hintergrundfarbe |
| `SYMBOL_CHART_MODE` | 5 | Chart-Modus |

### Klassifizierung

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Sektor |
| `SYMBOL_INDUSTRY` | 2 | Branche |

### Zeit & Genauigkeit

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Zeit des letzten Kurses |
| `SYMBOL_TIME_MSC` | 16 | Zeit des letzten Kurses in Millisekunden |
| `SYMBOL_DIGITS` | 17 | Stellen nach dem Dezimalpunkt |
| `SYMBOL_START_TIME` | 23 | Startzeit des Symbols |
| `SYMBOL_EXPIRATION_TIME` | 24 | Verfallszeit des Symbols |

### Spread & Volumen

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Spread-Wert in Punkten |
| `SYMBOL_SPREAD_FLOAT` | 18 | Flag für variablen Spread |
| `SYMBOL_VOLUME` | 12 | Volumen des letzten Deals |
| `SYMBOL_VOLUMEHIGH` | 13 | Maximales Volumen des Tages |
| `SYMBOL_VOLUMELOW` | 14 | Minimales Volumen des Tages |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | Maximale Anzahl der im DOM angezeigten Anfragen |

### Session-Daten

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Anzahl der Deals in der aktuellen Session |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Anzahl der Buy-Orders |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Anzahl der Sell-Orders |

### Handels-Eigenschaften

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Modus der Kontraktkurs-Berechnung |
| `SYMBOL_TRADE_MODE` | 22 | Erlaubter Handelsmodus für das Symbol |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Minimale Distanz der Stops |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Distanz zum Einfrieren von Handelsoperationen |
| `SYMBOL_TRADE_EXEMODE` | 27 | Modus der Deal-Ausführung |

### Order- & Verfall-Modi

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | Flags der erlaubten Verfall-Modi |
| `SYMBOL_FILLING_MODE` | 32 | Flags der erlaubten Filling-Modi |
| `SYMBOL_ORDER_MODE` | 33 | Flags der erlaubten Order-Typen |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Verfall von Pending-Orders im GTC-Modus |

### Swap & Margin

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Modell der Swap-Berechnung |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Wochentag für die Berechnung des dreifachen Swaps |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Berechnung der Hedged Margin anhand der größeren Leg |

### Optionen

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Optionstyp |
| `SYMBOL_OPTION_RIGHT` | 36 | Optionsrecht (Call/Put) |

**Verwendung in Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Nachkommastellen des Symbols abrufen
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Nachkommastellen: {digits_data.value}")

# Spread prüfen
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Eingebauter Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Standard-Timeout:** Wenn `deadline` gleich `None` ist, wartet die Methode unbegrenzt (oder bis zum Server-Timeout).
* **Zugriff auf den Wert:** Das zurückgegebene `SymbolInfoIntegerData`-Objekt hat ein Feld `.value`, das den Integer enthält.
* **Handelsmodi:** Modus-Eigenschaften geben Integer-Flags zurück — die Bedeutung der Flags finden Sie in der MT5-Dokumentation.
* **Zeitstempel:** Die Eigenschaften TIME und TIME_MSC geben Unix-Zeitstempel zurück (Sekunden oder Millisekunden).
* **Spread-Einheiten:** SYMBOL_SPREAD gibt den Spread in Punkten zurück, nicht in Pips.
* **Boolesche Flags:** Eigenschaften wie SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE geben 0 oder 1 zurück.

---

## 🔗 Anwendungsbeispiele

### 1) Nachkommastellen und Spread eines Symbols abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Nachkommastellen abrufen (Dezimalstellen)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Nachkommastellen: {result.value}")  # Ausgabe: Digits: 5

# Spread in Punkten abrufen
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Ausgabe: Spread: 10 points
```

### 2) Prüfen, ob ein Symbol in der MarketWatch ausgewählt ist

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Symbol ist in MarketWatch")
else:
    print("Symbol ist NICHT in MarketWatch")
```

### 3) Handelsmodus abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Auf Namen der Handelsmodi abbilden
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Trade-Modus: {mode_name} (Wert: {result.value})")
```

### 4) Zeitstempel des letzten Kurses abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Zeitstempel in Sekunden abrufen
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# In datetime umwandeln
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Letzte Quote-Zeit: {quote_time}")

# Oder Zeitstempel in Millisekunden abrufen
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Letzte Quote-Zeit (ms-Präzision): {quote_time_msc}")
```

### 5) Stops-Level vor dem Platzieren einer Order prüfen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Minimales Stops-Level: {stops_level} points")
print(f"SL/TP muss mindestens {stops_level} points vom aktuellen Preis entfernt sein")
```

### 6) Freeze-Level abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Freeze-Level: {freeze_level} points")
    print(f"Orders können nicht geändert werden, wenn der Preis innerhalb von {freeze_level} points liegt")
else:
    print("Kein Freeze-Level gesetzt")
```

### 7) Erlaubte Order-Typen prüfen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE ist ein Bitfeld
order_flags = result.value

# Bestimmte Order-Typen prüfen (Beispiel-Flag-Werte)
if order_flags & 1:
    print("Market-Orders erlaubt")
if order_flags & 2:
    print("Limit-Orders erlaubt")
if order_flags & 4:
    print("Stop-Orders erlaubt")
if order_flags & 8:
    print("Stop-Limit-Orders erlaubt")
```

---

## 📚 Siehe auch

* [symbol_info_double](./symbol_info_double.md) - Eigenschaften vom Typ double abrufen
* [symbol_info_string](./symbol_info_string.md) - String-Eigenschaften abrufen
* [symbol_params_many](./symbol_params_many.md) - Alle Symbol-Parameter auf einmal abrufen
