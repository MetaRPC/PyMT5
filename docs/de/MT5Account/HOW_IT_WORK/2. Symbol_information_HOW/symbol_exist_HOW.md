## symbol_exist — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel demonstriert, wie man prüft, **ob ein Handelssymbol im Terminal existiert**, mit der asynchronen Low-Level-Methode `symbol_exist()`.

Die Methode wird für eine grundlegende Validierung der Eingabedaten verwendet: vor dem Abonnieren, vor dem Handel oder vor dem Laden der Symbolparameter.

Sie beantwortet nur eine Frage:

> *Ist dem Terminal ein Symbol mit diesem Namen bekannt?*

---

## Methodensignatur

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* Die Methode ist asynchron und muss mit `await` aufgerufen werden
* `symbol` — Symbolname als String (z. B. `"EURUSD"`)
* `deadline` und `cancellation_event` steuern die Ausführungszeit
* Die Methode gibt ein Objekt mit Informationen über die Existenz des Symbols zurück

---

## 🧩 Codebeispiel — Mehrere Symbole prüfen

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'exists' if exists else 'not found'}")

    return results
```

In diesem Beispiel wird `symbol_exist()` verwendet, um eine Liste von Symbolen nacheinander zu prüfen.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Die Symbolliste durchlaufen

```python
for symbol in symbols:
```

Die Funktion durchläuft eine Liste von Strings, wobei jeder String der Name eines Handelssymbols ist.

Die Prüfungen werden **nacheinander** ausgeführt, für jedes Symbol einzeln.

---

### 2️⃣ Die Existenz des Symbols prüfen

```python
data = await account.symbol_exist(symbol=symbol)
```

In diesem Schritt wird ein asynchroner Aufruf ausgeführt.

* Der Symbolname wird an die Methode übergeben
* Das Terminal prüft, ob ein solches Symbol bekannt ist
* Das Ergebnis wird als Antwortobjekt zurückgegeben

Die Methode wirft keinen Fehler, wenn das Symbol nicht gefunden wird — diese Information wird in den Antwortdaten zurückgegeben.

---

### 3️⃣ Das Ergebnis der Prüfung extrahieren

```python
results[symbol] = data.exists
```

Das Antwortobjekt enthält das Feld `exists`.

* `True` — Symbol existiert
* `False` — Symbol nicht gefunden

Im Wörterbuch wird nur dieser Umstand gespeichert, ohne zusätzliche Informationen über das Symbol.

---

### 4️⃣ Die Ergebnisse verarbeiten

```python
for symbol, exists in results.items():
```

Nach Abschluss aller Prüfungen werden die Ergebnisse gesondert verarbeitet.

Das ermöglicht:

* Zuerst die Daten zu sammeln
* Dann Entscheidungen zu treffen oder Informationen anzuzeigen

---

### 5️⃣ Informationen anzeigen

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'exists' if exists else 'not found'}")
```

Hier wird gewöhnliche Anwendungslogik verwendet:

* Es wird ein für Menschen verständlicher Status gebildet
* Der Symbolname und das Ergebnis der Prüfung werden angezeigt

Dieser Code beeinflusst die Prüfung selbst nicht — er dient nur der Bequemlichkeit.

---

## Zusammenfassung

In diesem Beispiel wird `symbol_exist()` als einfache Möglichkeit verwendet, die Korrektheit von Symbolnamen zu überprüfen.

Die Methode wird für jedes Symbol einzeln aufgerufen, gibt Informationen über dessen Existenz zurück, und die gesamte Logik zur Verarbeitung des Ergebnisses verbleibt auf der Seite des aufrufenden Codes.
