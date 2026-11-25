## symbol_info_session_quote — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel demonstriert, wie man die **Kurssitzungen** für ein Handelssymbol mit der asynchronen Low-Level-Methode `symbol_info_session_quote()` abruft.

Die Methode wird verwendet, um zu bestimmen, **zu welchen Stunden das Terminal Kurse veröffentlicht** für ein bestimmtes Symbol an einem bestimmten Wochentag.

Wichtig:

* Dies betrifft *Kurse*, nicht die Handelsverfügbarkeit
* Die Sitzungen können sich je nach Wochentag unterscheiden
* Ein einzelner Tag kann mehrere Sitzungen haben

---

## Methodensignatur

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* Die Methode ist asynchron und muss mit `await` aufgerufen werden
* `symbol` — Name des Handelssymbols (z. B. `"EURUSD"`)
* `day_of_week` — ein bestimmter Wochentag
* `session_index` — Index der Sitzung innerhalb des Tages (die Nummerierung beginnt bei `0`)
* Die Methode gibt ein Objekt mit der Start- und Endzeit der Sitzung zurück

---

## 🧩 Codebeispiel — Alle Kurssitzungen der Woche abrufen

```python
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

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} Keine Session")
```

In diesem Beispiel wird für jeden Wochentag die **erste Kurssitzung (`session_index = 0`)** angefragt.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Die Wochentage durchlaufen

```python
for day_enum, day_name in days.items():
```

Der Code durchläuft nacheinander alle Wochentage.

* `day_enum` wird beim Aufruf der API verwendet
* `day_name` wird nur für die formatierte Ausgabe verwendet

Jeder Tag wird unabhängig verarbeitet.

---

### 2️⃣ Eine Kurssitzung anfragen

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

In diesem Schritt wird ein asynchroner Aufruf ausgeführt.

Die Methode beantwortet die Frage:

> *Gibt es für dieses Symbol an diesem Tag eine Kurssitzung mit Index 0?*

Wenn die Sitzung existiert:

* Wird ein Objekt mit Start- und Endzeit zurückgegeben

Wenn es keine Sitzung gibt:

* Gibt der Server einen Fehler zurück
* Geht die Steuerung an `except` über

---

### 3️⃣ Das Zeitformat der Sitzung

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

Die Start- und Endzeit der Sitzung wird als **Anzahl der Sekunden seit Tagesbeginn** zurückgegeben.

Die Umwandlung in das Format `HH:MM` erfolgt vollständig auf der Seite des Benutzercodes.

Die API gibt nur die rohen Zeitwerte zurück.

---

### 4️⃣ Die Sitzungsinformationen anzeigen

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Wenn die Sitzung existiert:

* Wird der Wochentag angezeigt
* Wird das Kursintervall angezeigt

Dies ist eine rein visuelle Darstellung der Daten.

---

### 5️⃣ Eine fehlende Sitzung behandeln

```python
except Exception:
    print(f"  {day_name:10s} Keine Session")
```

Wenn es für den gegebenen Tag keine Kurssitzung mit Index `0` gibt:

* Wird die Ausnahme abgefangen
* Wird die Meldung `No session` angezeigt

Das Fehlen einer Sitzung wird als normale Situation betrachtet.

---

## Zusammenfassung

In diesem Beispiel wird `symbol_info_session_quote()` verwendet, um Informationen über die Kurssitzungen eines Handelssymbols abzurufen.

Die Methode gibt die Start- und Endzeit einer Sitzung für den angegebenen Wochentag und Index zurück, und die gesamte Logik zum Durchlaufen der Tage, zum Formatieren der Zeit und zum Behandeln fehlender Sitzungen verbleibt auf der Seite des Benutzercodes.
