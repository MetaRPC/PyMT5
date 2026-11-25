## symbol_info_session_trade — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie man bestimmt, **ob der Handel mit einem Symbol im aktuellen Moment erlaubt ist**, mit der asynchronen Low-Level-Methode `symbol_info_session_trade()`.

Im Gegensatz zu den Kurssitzungen beantworten die Handelssitzungen eine andere Frage:

> *Kann man für dieses Symbol gerade jetzt **Trades öffnen und schließen**?*

Dies ist eine typische Sicherheitsprüfung, die vor dem Senden von Orders verwendet wird.

---

## Methodensignatur

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* Die Methode ist asynchron und wird mit `await` aufgerufen
* `symbol` — Name des Handelssymbols
* `day_of_week` — Wochentag, für den die Handelssitzung geprüft wird
* `session_index` — Index der Handelssitzung innerhalb des Tages (nummeriert ab `0`)
* Die Methode gibt ein Objekt mit der Start- und Endzeit der Handelssitzung zurück

---

## 🧩 Codebeispiel — Prüfen, ob der Handel jetzt erlaubt ist

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # Sonntag
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

In diesem Beispiel wird die Methode verwendet, um **eine einzelne Handelssitzung** im aktuellen Moment zu prüfen.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Den aktuellen Wochentag bestimmen

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Hier werden die Daten für den API-Aufruf vorbereitet.

* `datetime.weekday()` gibt eine Zahl von `0` (Montag) bis `6` (Sonntag) zurück
* Das `DayOfWeek`-Enum in MT5 verwendet:

  * `0` — Sonntag
  * `1` — Montag
  * …

Der Code wandelt den Wert in das Format um, das die Methode `symbol_info_session_trade()` erwartet.

---

### 2️⃣ Die Handelssitzung anfragen

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

In diesem Schritt wird ein asynchroner Aufruf ausgeführt.

Die Methode beantwortet die Frage:

> *Gibt es für dieses Symbol an diesem Tag eine Handelssitzung mit Index 0?*

Wenn die Sitzung existiert:

* wird ein Objekt mit der Start- und Endzeit des Handels zurückgegeben

Wenn die Sitzung nicht existiert:

* gibt der Server einen Fehler zurück
* geht die Steuerung an den `except`-Block über

---

### 3️⃣ Die aktuelle Zeit in das API-Format umwandeln

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

Die Zeit der Handelssitzung wird als **Anzahl der Sekunden seit Tagesbeginn** zurückgegeben.

Um die aktuelle Zeit korrekt mit den Sitzungsgrenzen zu vergleichen, wird sie in dasselbe Format umgewandelt.

---

### 4️⃣ Prüfen, ob die Zeit im Intervall liegt

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

Dies ist die zentrale Prüfung im Beispiel.

* wenn die aktuelle Zeit innerhalb der Handelssitzung liegt
* gilt der Handel als erlaubt

Liegt die aktuelle Zeit außerhalb des Intervalls — ist der Handel geschlossen.

---

### 5️⃣ Das Fehlen einer Handelssitzung behandeln

```python
except Exception:
    return False
```

Wenn:

* die Handelssitzung nicht existiert
* der Tag ein handelsfreier Tag ist
* der Sitzungsindex nicht vorhanden ist

Gibt die Funktion `False` zurück.

Das Fehlen einer Handelssitzung wird als normale Situation betrachtet.

---

## Zusammenfassung

In diesem Beispiel wird `symbol_info_session_trade()` verwendet, um zu prüfen, ob der Handel mit dem Symbol im aktuellen Moment erlaubt ist.

Die Methode gibt die zeitlichen Grenzen einer einzelnen Handelssitzung zurück, während die gesamte Logik zur Bestimmung der aktuellen Zeit, zum Vergleich und zur Interpretation des Ergebnisses auf der Seite des Benutzercodes ausgeführt wird.
