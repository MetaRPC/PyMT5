## symbol_is_synchronized — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie man die asynchrone Low-Level-Methode `symbol_is_synchronized()` verwendet, um zu bestimmen, **ob ein Symbol einsatzbereit ist**, und wie man darauf aufbauend das Warten auf die Synchronisierung des Symbols mit dem Server umsetzt.

Die Synchronisierung eines Symbols bedeutet, dass:

* das Terminal die Daten zum Instrument geladen hat
* das Symbol für den Abruf von Kursen, Sitzungen und Ticks verfügbar ist

Bis die Synchronisierung abgeschlossen ist, können viele Marktmethoden leere oder fehlerhafte Daten zurückgeben.

---

## Methodensignatur

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* Die Methode ist asynchron und wird mit `await` aufgerufen
* `symbol` — Name des Handelssymbols
* Die Methode gibt ein Objekt mit einem Synchronisierungs-Flag zurück
* Die Methode startet die Synchronisierung nicht, sie meldet nur den aktuellen Zustand

---

## 🧩 Codebeispiel — Auf die Synchronisierung eines Symbols warten

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} bereits synchronisiert")
        return True

    print(f"Wähle {symbol} aus...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} nach {attempt + 1} Versuch(en) synchronisiert")
            return True

        print(f"Versuch {attempt + 1}/{max_retries}: warte noch...")

    print(f"Synchronisierung von {symbol} nach {max_retries} Versuchen fehlgeschlagen")
    return False
```

Dieses Beispiel demonstriert ein typisches Muster: **prüfen → starten → warten → erneut prüfen**.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Den aktuellen Synchronisierungszustand prüfen

```python
result = await account.symbol_is_synchronized(symbol)
```

In diesem Schritt:

* wird ein asynchroner Aufruf ausgeführt
* meldet der Server, ob das Symbol synchronisiert ist
* ist das Ergebnis im Feld `result.synchronized` verfügbar

Ist der Wert `True`, ist keine zusätzliche Arbeit erforderlich.

---

### 2️⃣ Das Symbol im Terminal auswählen

```python
await account.symbol_select(symbol, True)
```

Wenn das Symbol noch nicht synchronisiert ist:

* wird es zwangsweise in die Marktübersicht (Market Watch) ausgewählt (hinzugefügt)
* dadurch wird der Prozess des Datenladens für das Symbol gestartet

Wichtig: Die Synchronisierung erfolgt nicht sofort.

---

### 3️⃣ Wiederholte Prüfungen mit Warten

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

Es ist ein Warten mit zunehmender Verzögerung umgesetzt:

* erster Versuch — nach 0,5 Sekunden
* danach erhöht sich die Verzögerung allmählich

Das gibt dem Server Zeit, das Laden der Daten abzuschließen.

---

### 4️⃣ Das Ergebnis nach dem Warten prüfen

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

Nach jeder Pause:

* wird eine erneute Prüfung durchgeführt
* ist die Synchronisierung abgeschlossen, gibt die Funktion `True` zurück

---

### 5️⃣ Eine fehlgeschlagene Synchronisierung behandeln

```python
print(f"Synchronisierung von {symbol} nach {max_retries} Versuchen fehlgeschlagen")
return False
```

Wenn das Symbol nach allen Versuchen nicht synchronisiert ist:

* gilt es als nicht verfügbar
* wird keine weitere Arbeit damit ausgeführt

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`symbol_is_synchronized()`**:

* meldet den aktuellen Synchronisierungszustand des Symbols
* startet das Laden der Daten nicht
* wartet nicht auf den Abschluss der Synchronisierung

**`ensure_symbol_synchronized()`**:

* entscheidet, was bei fehlender Synchronisierung zu tun ist
* startet die Auswahl des Symbols
* setzt das Warten und die Wiederholungsversuche um
* trifft die endgültige Entscheidung

---

## Zusammenfassung

Dieses Beispiel veranschaulicht ein typisches Muster der Arbeit mit Zuständen in der Low-Level-API:

> **Zustand prüfen → Aktion starten → erneut prüfen → Entscheidung**

Die Methode `symbol_is_synchronized()` liefert nur Informationen über den aktuellen Zustand, während die gesamte Logik des Wartens und der Steuerung des Synchronisierungsprozesses auf der Seite des Benutzercodes umgesetzt wird.
