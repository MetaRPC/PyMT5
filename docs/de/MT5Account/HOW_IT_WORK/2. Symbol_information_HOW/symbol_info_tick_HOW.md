## symbol_info_tick — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie man die asynchrone Low-Level-Methode `symbol_info_tick()` verwendet, um den aktuellen Tick zu einem Symbol abzurufen und eine **eigene Validierung der Marktdaten vor dem Handel** durchzuführen.

Ein Tick ist die letzte verfügbare Marktinformation (Bid, Ask, Zeit usw.). Für sich genommen garantiert er nicht, dass die Daten für den Handel geeignet sind, daher zeigt das Beispiel sofort, wie diese Daten auf der Seite des Benutzers geprüft werden.

---

## Methodensignatur

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* Die Methode ist asynchron und wird mit `await` aufgerufen
* `symbol` — Name des Handelssymbols
* Die Methode gibt ein Objekt mit dem letzten bekannten Tick zurück
* Die Methode führt keine Korrektheitsprüfungen der Daten durch

---

## 🧩 Codebeispiel — Tick-Validierung vor dem Handel

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Ungültige Preise: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Ungültiger Spread: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick zu alt: {age} Sekunden")
                return False

        print("Tick-Validierung bestanden")
        return True

    except Exception as e:
        print(f"Validierungsfehler: {e}")
        return False
```

Dieses Beispiel demonstriert eine typische Sicherheitsprüfung, die **vor dem Senden von Handelsoperationen** ausgeführt wird.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Den letzten Tick abrufen

```python
tick = await account.symbol_info_tick(symbol)
```

In diesem Schritt:

* wird ein asynchroner Aufruf ausgeführt
* gibt das Terminal den letzten bekannten Tick zum Symbol zurück
* enthält das `tick`-Objekt Kurse und Zeit

Die Methode gibt die Daten „so wie sie sind“ zurück, ohne Interpretation.

---

### 2️⃣ Die Bid- und Ask-Kurse prüfen

```python
if tick.bid <= 0 or tick.ask <= 0:
```

Es wird das Vorhandensein korrekter Kurse geprüft:

* Werte `<= 0` deuten auf das Fehlen gültiger Kurse hin
* solche Daten können nicht für den Handel verwendet werden

---

### 3️⃣ Den Spread prüfen

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Hier wird die logische Korrektheit der Kurse geprüft:

* Ask muss größer als Bid sein
* der Spread muss positiv sein

---

### 4️⃣ Die Aktualität des Ticks prüfen

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

Die Zeit des Ticks wird mit der aktuellen Zeit verglichen:

* `tick.time_utc` — Unix-Zeitstempel
* das Alter des Ticks wird in Sekunden berechnet

---

```python
if age > 10:
```

Im Beispiel wird eine eigene Regel verwendet:

* ein Tick, der älter als 10 Sekunden ist, gilt als ungeeignet für den Handel

Dies ist keine Regel der API, sondern eine Entscheidung des Anwendungscodes.

---

### 5️⃣ Erfolgreiche Validierung

```python
print("Tick-Validierung bestanden")
return True
```

Wenn alle Prüfungen bestanden sind, gilt der Tick als gültig.

---

### 6️⃣ Fehlerbehandlung

```python
except Exception:
    return False
```

Jeder Fehler beim Abrufen oder Prüfen des Ticks führt zum Handelsverbot.

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`symbol_info_tick()`**:

* gibt den letzten Tick zurück
* prüft seine Korrektheit nicht
* beurteilt die Aktualität der Daten nicht

**`validate_tick()`**:

* prüft die Kurse
* prüft den Spread
* prüft das Alter des Ticks
* trifft die Entscheidung, ob der Handel erlaubt ist

---

## Zusammenfassung

Dieses Beispiel veranschaulicht das grundlegende Muster der Arbeit mit der Low-Level-API:

> **Low-Level-Daten → eigene Validierung → Handelsentscheidung**

Die Methode `symbol_info_tick()` liefert rohe Marktdaten, während die gesamte Logik zu deren Interpretation und Validierung auf der Seite des Benutzers verbleibt.
