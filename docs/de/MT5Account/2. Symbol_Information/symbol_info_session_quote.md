# Abrufen der Zeiten der Kurs-Session eines Symbols

> **Anfrage:** die Start- und Endzeiten der Kurs-Session für ein Symbol abrufen.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.symbol_info_session_quote(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.MarketInfo`
* **Proto-Definition:** `SymbolInfoSessionQuote` (definiert in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **Low-Level-Client (generiert):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Die Start- und Endzeiten der Kurs-Session für ein Symbol an einem bestimmten Wochentag abrufen.
* **Wozu es dient.** Wissen, wann Sie Kurse für Symbole empfangen können, und die Marktzeiten verstehen.
* **Wann verwenden.** Verwenden Sie es, um die Kursverfügbarkeit eines Symbols zu prüfen, Zeitpläne für automatischen Handel zu planen und die Marktöffnungszeiten zu validieren.

---

## 🎯 Zweck

Verwenden Sie es, um Zeitpläne von Kurs-Sessions abzufragen:

* Die Stunden der Kurs-Session eines Symbols für jeden Tag abrufen
* Prüfen, wann Kursaktualisierungen verfügbar sind
* Marktöffnungs-/-schlusszeiten validieren
* Zeitpläne für die Kursüberwachung planen
* Session-Pausen verstehen
* Mit Handels-Sessions abstimmen

---

## 📚 Anleitung

Für eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [symbol_info_session_quote - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## Methoden-Signatur

```python
async def symbol_info_session_quote(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionQuoteData
```

**Anfrage-Nachricht:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Antwort-Nachricht:**

```protobuf
message SymbolInfoSessionQuoteReply {
  oneof response {
    SymbolInfoSessionQuoteData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionQuoteData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## 🔽 Eingabe

| Parameter       | Typ                       | Beschreibung                 |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (erforderlich)      | Name des Symbols             |
| `day_of_week`   | `DayOfWeek` (enum)        | Wochentag (SUNDAY, MONDAY usw.) |
| `session_index` | `int` (erforderlich)      | Session-Index (normalerweise 0 für die Haupt-Session) |
| `deadline`    | `datetime` (optional)     | Deadline für den gRPC-Aufruf (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | Event zum Abbrechen der Operation |

---

## ⬆️ Ausgabe

| Feld    | Typ         | Python-Typ  | Beschreibung          |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Startzeit der Session (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Endzeit der Session (google.protobuf.Timestamp)   |

**Rückgabewert:** Die Methode gibt ein `SymbolInfoSessionQuoteData`-Objekt mit den Timestamp-Feldern `from` und `to` zurück.

---

## 🧱 Zugehörige Enums (aus proto)

> **Hinweis:** Verwenden Sie im Python-Code die Konstanten direkt aus dem market_info-Modul.

### `DayOfWeek`

Definiert in `mt5-term-api-market-info.proto`.

| Konstante | Wert | Beschreibung |
|----------|-------|-------------|
| `SUNDAY` | 0 | Sonntag |
| `MONDAY` | 1 | Montag |
| `TUESDAY` | 2 | Dienstag |
| `WEDNESDAY` | 3 | Mittwoch |
| `THURSDAY` | 4 | Donnerstag |
| `FRIDAY` | 5 | Freitag |
| `SATURDAY` | 6 | Samstag |

**Verwendung in Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Kurs-Session für Montag abrufen
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Von: {getattr(session, 'from').seconds}s, Bis: {session.to.seconds}s")
```

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Eingebauter Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Standard-Timeout:** Wenn `deadline` gleich `None` ist, wartet die Methode unbegrenzt (oder bis zum Server-Timeout).
* **Timestamp-Format:** Die Felder `from` und `to` sind `google.protobuf.Timestamp`-Objekte mit den Attributen `seconds` und `nanos`.
* **Zeitinterpretation:** Die Zeiten stellen Sekunden ab Mitternacht (00:00) für den angegebenen Tag dar.
* **Session-Index:** Die meisten Symbole haben eine Haupt-Session (Index 0). Einige können mehrere Sessions haben (Mittagspausen usw.).
* **Mehrere Sessions:** Wenn ein Symbol mehrere Kurs-Sessions pro Tag hat, verwenden Sie verschiedene session_index-Werte (0, 1, 2...).
* **Zeitzone:** Die Zeiten sind in der Serverzeitzone des Brokers angegeben, nicht in UTC.
* **Keine Session:** Wenn keine Session existiert, kann die Methode einen Fehler oder Null-Zeitstempel zurückgeben.

---

## 🔗 Anwendungsbeispiele

### 1) Kurs-Session für Montag abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Kurs-Session für Montag abrufen
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Montag Quote-Session:")
print(f"  Von: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Bis: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Alle wöchentlichen Kurs-Sessions abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Sunday",
    market_info_pb2.MONDAY: "Monday",
    market_info_pb2.TUESDAY: "Tuesday",
    market_info_pb2.WEDNESDAY: "Wednesday",
    market_info_pb2.THURSDAY: "Thursday",
    market_info_pb2.FRIDAY: "Friday",
    market_info_pb2.SATURDAY: "Saturday"
}

print("EURUSD Quote-Sessions:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} Keine Session")
```

### 3) Zeitstempel in lesbare Zeit umwandeln

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """Convert protobuf Timestamp to datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# Session abrufen
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# In time-Objekte umwandeln
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Quote-Session: {from_time} - {to_time}")
# Ausgabe: Quote session: 00:00:00 - 23:59:59
```

### 4) Prüfen, ob ein Symbol an einem bestimmten Tag eine Kurs-Session hat

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """Check if symbol has quote session on specified day"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Prüfen, ob die Session gültige Zeiten hat (nicht null)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# Verwendung
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD hat Kurse am Samstag")
else:
    print("EURUSD hat KEINE Kurse am Samstag")
```

### 5) Session mit Timeout abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_quote(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"Session erfolgreich abgerufen")
except Exception as e:
    print(f"Timeout oder Fehler: {e}")
```

### 6) Auf mehrere Sessions prüfen (Mittagspausen)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """Get all quote sessions for a symbol on a specific day"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Max. 10 Sessions
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Prüfen, ob die Session gültig ist
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# Verwendung
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"{len(sessions)} Quote-Session(s) gefunden:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 Siehe auch

* [symbol_info_session_trade](./symbol_info_session_trade.md) - Zeiten der Handels-Session abrufen
* [symbol_info_integer](./symbol_info_integer.md) - Andere Integer-Eigenschaften des Symbols abrufen
* [symbol_info_double](./symbol_info_double.md) - double-Eigenschaften des Symbols abrufen
