# Abrufen der Zeiten der Handels-Session eines Symbols

> **Anfrage:** die Start- und Endzeiten der Handels-Session für ein Symbol abrufen.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.symbol_info_session_trade(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.MarketInfo`
* **Proto-Definition:** `SymbolInfoSessionTrade` (definiert in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **Low-Level-Client (generiert):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Die Start- und Endzeiten der Handels-Session für ein Symbol an einem bestimmten Wochentag abrufen.
* **Wozu es dient.** Wissen, wann Sie Trades für Symbole platzieren können, und die Handelszeiten im Vergleich zu den Kurszeiten verstehen.
* **Wann verwenden.** Verwenden Sie es, um zu prüfen, wann der Handel erlaubt ist, die Zeiten für die Order-Platzierung zu validieren und Zeitpläne für automatischen Handel zu planen.

---

## 🎯 Zweck

Verwenden Sie es, um Zeitpläne von Handels-Sessions abzufragen:

* Die Stunden der Handels-Session eines Symbols für jeden Tag abrufen
* Prüfen, wann die Order-Platzierung erlaubt ist
* Handelszeiten im Vergleich zu Kurszeiten validieren
* Zeitpläne für automatischen Handel planen
* Session-Pausen verstehen
* Mit den Marktzeiten abstimmen

---

## 📚 Anleitung

Für eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [symbol_info_session_trade - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## Methoden-Signatur

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**Anfrage-Nachricht:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Antwort-Nachricht:**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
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

**Rückgabewert:** Die Methode gibt ein `SymbolInfoSessionTradeData`-Objekt mit den Timestamp-Feldern `from` und `to` zurück.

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

# Handels-Session für Montag abrufen
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Handelszeiten: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Eingebauter Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Standard-Timeout:** Wenn `deadline` gleich `None` ist, wartet die Methode unbegrenzt (oder bis zum Server-Timeout).
* **Timestamp-Format:** Die Felder `from` und `to` sind `google.protobuf.Timestamp`-Objekte mit den Attributen `seconds` und `nanos`.
* **Zeitinterpretation:** Die Zeiten stellen Sekunden ab Mitternacht (00:00) für den angegebenen Tag dar.
* **Session-Index:** Die meisten Symbole haben eine Haupt-Session (Index 0). Einige können mehrere Sessions haben (Mittagspausen usw.).
* **Mehrere Sessions:** Wenn ein Symbol mehrere Handels-Sessions pro Tag hat, verwenden Sie verschiedene session_index-Werte (0, 1, 2...).
* **Zeitzone:** Die Zeiten sind in der Serverzeitzone des Brokers angegeben, nicht in UTC.
* **Keine Session:** Wenn keine Session existiert, kann die Methode einen Fehler oder Null-Zeitstempel zurückgeben.
* **Handels- vs. Kurs-Sessions:** Handels-Sessions (wann Orders platziert werden können) können von Kurs-Sessions (wann Kurse aktualisiert werden) abweichen. Verwenden Sie beide Methoden, um den vollständigen Marktzeitplan zu verstehen.

---

## 🔗 Anwendungsbeispiele

### 1) Handels-Session für Montag abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Handels-Session für Montag abrufen
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Montag Trade-Session:")
print(f"  Von: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Bis: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Alle wöchentlichen Handels-Sessions abrufen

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

print("EURUSD Trade-Sessions:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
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

### 3) Handels- und Kurs-Sessions vergleichen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Handels-Session abrufen
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Kurs-Session abrufen
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"XAUUSD Montag-Sessions:")
print(f"  Trade: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Quote: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  Trade- und Quote-Sessions unterscheiden sich!")
```

### 4) Prüfen, ob der Handel jetzt erlaubt ist

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Check if trading is allowed at current time"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Montag=1 in datetime, Montag=1 im enum
    if day_of_week == 7:  # Sonntag
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Aktuelle Zeit in Sekunden ab Mitternacht
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # Prüfen, ob wir innerhalb der Handels-Session liegen
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Verwendung
if await is_trading_allowed(account, "EURUSD"):
    print("Handel ist ERLAUBT")
else:
    print("Handel ist GESCHLOSSEN")
```

### 5) Alle Sessions für einen Tag abrufen (mehrere Sessions)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Get all trade sessions for a symbol on a specific day"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Max. 10 Sessions
        try:
            session = await account.symbol_info_session_trade(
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
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"{len(sessions)} Trade-Session(s) gefunden:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) Session mit Timeout abrufen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"Session erfolgreich abgerufen")
except Exception as e:
    print(f"Timeout oder Fehler: {e}")
```

---

## 📚 Siehe auch

* [symbol_info_session_quote](./symbol_info_session_quote.md) - Zeiten der Kurs-Session abrufen
* [symbol_info_integer](./symbol_info_integer.md) - Andere Integer-Eigenschaften des Symbols abrufen
* [symbol_info_double](./symbol_info_double.md) - double-Eigenschaften des Symbols abrufen
