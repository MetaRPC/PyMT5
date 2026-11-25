# Abrufen des aktuellen Ticks eines Symbols

> **Anfrage:** die aktuellen Tick-Daten für ein Symbol abrufen (bid, ask, last, Volumen, Zeit).

**API-Informationen:**

* **Low-Level-API:** `MT5Account.symbol_info_tick(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.MarketInfo`
* **Proto-Definition:** `SymbolInfoTick` (definiert in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Low-Level-Client (generiert):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Die neueste Tick-Momentaufnahme für ein Symbol mit bid/ask-Kursen, Volumen und Zeitstempeln abrufen.
* **Wozu es dient.** Echtzeit-Kursdaten für Kurse, Spread-Berechnung und Aktualitätsprüfungen vor dem Handel abrufen.
* **Wann verwenden.** Verwenden Sie es für einzelne Tick-Abfragen. Für kontinuierliche Aktualisierungen verwenden Sie die Streaming-Methode `on_symbol_tick()`.

---

## 🎯 Zweck

Verwenden Sie es, um aktuelle Marktdaten abzurufen:

* Live-bid/ask-Kurse in der UI anzeigen
* Aktuellen Spread berechnen
* Aktualität des Kurses prüfen (Alter des Ticks)
* Kurs und Volumina des letzten Trades abrufen
* Marktdaten vor der Order-Platzierung validieren
* Tick-Zeitstempel auf Latenz überwachen

---

## 📚 Anleitung

Für eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [symbol_info_tick - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Methoden-Signatur

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Anfrage-Nachricht:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Antwort-Nachricht:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 Eingabe

| Parameter   | Typ                     | Beschreibung         |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (erforderlich)    | Name des Symbols     |
| `deadline`    | `datetime` (optional)             | Deadline für den gRPC-Aufruf (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | Event zum Abbrechen der Operation |

---

## ⬆️ Ausgabe

| Feld          | Typ      | Python-Typ  | Beschreibung                                     |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Tick-Zeit, Unix-Zeitstempel in der Serverzeitzone des Brokers (Sekunden)           |
| `time_utc`    | `int64`  | `int`       | `time` ausgedrückt in UTC (derselbe Zeitpunkt)    |
| `bid`         | `double` | `float`     | Aktueller bester Bid-Kurs                           |
| `ask`         | `double` | `float`     | Aktueller bester Ask-Kurs                           |
| `last`        | `double` | `float`     | Kurs des letzten Deals (falls zutreffend)                  |
| `volume`      | `uint64` | `int`       | Tick-Volumen (Anzahl der Ticks)                    |
| `time_msc`    | `int64`  | `int`       | Tick-Zeit in der Serverzeitzone des Brokers (Millisekunden)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` ausgedrückt in UTC (derselbe Zeitpunkt)|
| `flags`       | `uint32` | `int`       | Bitmaske der Tick-Flags (MT5-Tick-Flags)              |
| `volume_real` | `double` | `float`     | Reales Volumen (falls vom Broker bereitgestellt)              |

**Rückgabewert:** Die Methode gibt ein `MrpcMqlTick`-Objekt mit allen Tick-Datenfeldern zurück.

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Eingebauter Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Standard-Timeout:** Wenn `deadline` gleich `None` ist, wartet die Methode unbegrenzt (oder bis zum Server-Timeout).
* **Symbol-Synchronisation:** Das Symbol muss ausgewählt und synchronisiert sein, damit die Daten gültig sind. Wenn bid/ask null sind, rufen Sie zuerst `symbol_select()` und `symbol_is_synchronized()` auf.
* **Zeit-Felder:** `time` (Sekunden) und `time_msc` (Millisekunden) sind Unix-Zeitstempel in der Serverzeitzone des Brokers. Verwenden Sie `time_utc` / `time_msc_utc` für dieselben Zeitpunkte in UTC.
* **Spread-Berechnung:** Spread = `ask - bid`. Mittelkurs = `(ask + bid) / 2`.
* **Volumen-Felder:** `volume` ist die Tick-Anzahl (uint64), `volume_real` ist das tatsächlich gehandelte Volumen (double).
* **Flags-Feld:** Bitmaske, die Tick-Eigenschaften angibt (Änderung von bid, ask, last, Volumen).
* **Aktualitätsprüfung:** Vergleichen Sie `time` mit dem aktuellen Zeitstempel, um veraltete Daten zu erkennen.
* **Null-Werte:** Wenn die Tick-Daten null sind, ist das Symbol möglicherweise nicht synchronisiert oder nicht ausgewählt.

---

## 🔗 Anwendungsbeispiele

### 1) Aktuelle bid/ask und Spread abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Aktuellen Tick abrufen
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Symbol: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Mitte: {(tick.bid + tick.ask) / 2}")
```

### 2) Aktualität des Ticks prüfen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Tick abrufen und das Alter prüfen
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Tick-Alter: {age_seconds} Sekunden")

    if age_seconds > 5:
        print("Warnung: Tick-Daten könnten veraltet sein!")
    else:
        print("Tick-Daten sind frisch")
else:
    print("Keine Tick-Zeit verfügbar")
```

### 3) Sicherstellen, dass das Symbol vor dem Abrufen des Ticks synchronisiert ist

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Prüfen, ob das Symbol synchronisiert ist
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Symbol {symbol} nicht synchronisiert, wähle aus...")

    # Symbol auswählen
    await account.symbol_select(symbol, True)

    # Auf Synchronisation warten
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Synchronisiert: {sync_status.is_synchronized}")

# Jetzt den Tick abrufen
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) Volumen-Informationen anzeigen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Tick mit Volumen-Daten abrufen
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Volumen-Informationen:")
print(f"  Tick-Volumen (Anzahl): {tick.volume}")
print(f"  Reales Volumen: {tick.volume_real}")
print(f"  Letzter Trade-Preis: {tick.last}")
```

### 5) Zeitstempel in lesbares Format umwandeln

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Tick abrufen
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Zeitstempel umwandeln
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Tick-Zeit: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Tick-Zeit (ms): {time_msc_dt.isoformat()}")
    print(f"Millisekunden-Präzision: {tick.time_msc_utc % 1000}ms")
```

### 6) Tick mit Timeout abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Abbruch-Event erstellen
cancel_event = asyncio.Event()

# Deadline setzen
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick abgerufen: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout oder Fehler: {e}")
```

### 7) Tick-Daten vor dem Handel validieren

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Validate that tick data is fresh and valid for trading"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Prüfen, ob bid/ask ungleich null sind
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Ungültige Preise: bid={tick.bid}, ask={tick.ask}")
            return False

        # Prüfen, ob der Spread vernünftig ist (nicht null, nicht zu breit)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Ungültiger Spread: {spread}")
            return False

        # Aktualität des Ticks prüfen (weniger als 10 Sekunden alt)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick zu alt: {age} Sekunden")
                return False

        print(f"Tick-Validierung bestanden")
        return True

    except Exception as e:
        print(f"Validierungsfehler: {e}")
        return False

# Verwendung
if await validate_tick(account, "EURUSD"):
    print("Bereit, Order zu platzieren")
else:
    print("Tick-Validierung fehlgeschlagen, Handel nicht möglich")
```

---

## 📚 Siehe auch

* [symbol_is_synchronized](./symbol_is_synchronized.md) - Synchronisationsstatus des Symbols prüfen
* [symbol_select](./symbol_select.md) - Symbol in Market Watch auswählen/abwählen
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - Echtzeit-Tick-Aktualisierungen abonnieren
* [symbol_info_double](./symbol_info_double.md) - double-Eigenschaften des Symbols abrufen
