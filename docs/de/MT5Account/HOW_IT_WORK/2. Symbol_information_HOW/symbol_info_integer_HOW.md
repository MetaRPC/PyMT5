## symbol_info_integer — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel demonstriert, wie man **ganzzahlige Eigenschaften eines Handelssymbols** mit der asynchronen Low-Level-Methode `symbol_info_integer()` abruft.

Die Methode wird verwendet, um Symbolparameter zu lesen, die in MetaTrader als Ganzzahlen dargestellt werden: Anzahl der Nachkommastellen, Spread, Handelsmodi und andere numerische Merkmale.

Jeder Methodenaufruf fragt **eine bestimmte ganzzahlige Eigenschaft eines Symbols** an.

---

## Methodensignatur

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* Die Methode ist asynchron und muss mit `await` aufgerufen werden
* `symbol` — Name des Handelssymbols (z. B. `"EURUSD"`)
* `property` gibt an, **welche ganzzahlige Eigenschaft des Symbols** abgerufen werden soll
* `deadline` und `cancellation_event` steuern die Ausführungszeit
* Die Methode gibt ein Objekt mit dem Wert der ganzzahligen Eigenschaft zurück

---

## 🧩 Codebeispiel — Digits und Spread abrufen

```python
# Digits abrufen (Anzahl der Nachkommastellen)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Nachkommastellen: {result.value}")

# Spread in Punkten abrufen
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

In diesem Beispiel wird `symbol_info_integer()` verwendet, um Parameter abzurufen, die sich direkt auf Preisberechnungen und die Handelsbedingungen des Symbols auswirken.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Die Anzahl der Nachkommastellen anfragen

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

In diesem Schritt wird ein asynchroner Aufruf ausgeführt.

* Der Symbolname wird an die Methode übergeben
* Das zweite Argument gibt den Typ der ganzzahligen Eigenschaft an (`SYMBOL_DIGITS`)
* Das Terminal gibt ein Antwortobjekt mit dem Ergebnis zurück

Der numerische Wert selbst befindet sich im Feld `result.value`.

---

### 2️⃣ Den abgerufenen Wert verwenden

```python
print(f"Nachkommastellen: {result.value}")
```

* `result.value` — Anzahl der Nachkommastellen
* Werttyp — `int`
* Der Wert kann direkt in Preisberechnungen verwendet werden

In diesem Stadium finden keine zusätzlichen API-Aufrufe statt.

---

### 3️⃣ Den Spread anfragen

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

Die Methode wird erneut für dasselbe Symbol aufgerufen, jedoch mit einer anderen Eigenschaft.

Wichtig:

* Jeder Aufruf ruft **genau eine Eigenschaft** ab
* Die Werte werden nicht automatisch zwischengespeichert
* Jede Eigenschaft wird mit einem separaten Aufruf angefragt

---

### 4️⃣ Arbeiten mit dem Spread-Wert

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — Spread in Punkten
* Der Wert ist eine Ganzzahl
* Wird direkt verwendet, ohne Umwandlungen

---

## Zusammenfassung

In diesem Beispiel wird `symbol_info_integer()` als Quelle ganzzahliger Parameter eines Handelssymbols verwendet.

Die Methode wird für jede benötigte Eigenschaft separat aufgerufen, und die gesamte Logik zur Verwendung der abgerufenen Werte verbleibt auf der Seite des aufrufenden Codes.
