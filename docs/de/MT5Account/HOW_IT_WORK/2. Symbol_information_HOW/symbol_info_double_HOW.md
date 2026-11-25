## symbol_info_double — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel demonstriert, wie man eine **numerische Eigenschaft eines Handelssymbols** mit der asynchronen Low-Level-Methode `symbol_info_double()` abruft.

Die Methode wird verwendet, um Symbolparameter zu lesen, die in MetaTrader als Gleitkommazahlen dargestellt werden: Swaps, Spreads, Preisschritt, Mindestabstände und andere Handelsmerkmale.

Jeder Methodenaufruf fragt **eine bestimmte numerische Eigenschaft eines Symbols** an.

---

## Methodensignatur

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* Die Methode ist asynchron und muss mit `await` aufgerufen werden
* `symbol` — Name des Handelssymbols (z. B. `"GBPUSD"`)
* `property` gibt an, **welche numerische Eigenschaft des Symbols** abgerufen werden soll
* `deadline` und `cancellation_event` steuern die Ausführungszeit
* Die Methode gibt ein Objekt mit dem Wert der numerischen Eigenschaft zurück

---

## 🧩 Codebeispiel — Swap-Sätze für ein Symbol abrufen

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Swap für Long-Positionen abrufen
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Swap für Short-Positionen abrufen
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap für {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

In diesem Beispiel wird `symbol_info_double()` verwendet, um die Swap-Werte für Long- und Short-Positionen zu einem Symbol abzurufen.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Eine numerische Symboleigenschaft anfragen

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

In diesem Schritt wird ein asynchroner Aufruf ausgeführt.

* Der Symbolname wird an die Methode übergeben
* Das zweite Argument gibt den Typ der numerischen Eigenschaft an
* Es wird eine Anfrage an das Terminal ausgeführt

Das Ergebnis ist ein Antwortobjekt, das den Wert der Eigenschaft enthält.

---

### 2️⃣ Erneuter Aufruf für eine andere Eigenschaft

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

Die Methode wird erneut aufgerufen, jedoch mit einem anderen Wert von `property`.

Wichtig:

* Jeder Aufruf fragt **genau eine Eigenschaft** an
* Die Werte werden nicht zwischengespeichert
* Jeder Parameter wird mit einer separaten Anfrage abgerufen

---

### 3️⃣ Den numerischen Wert extrahieren

```python
long_swap_data.value
short_swap_data.value
```

Das zurückgegebene Objekt enthält ein Feld `value`.

* In diesem Feld ist der Wert der numerischen Eigenschaft gespeichert
* Der Werttyp ist `float`

Nach dem Extrahieren von `.value` kann man mit der Zahl wie mit einem gewöhnlichen Python-Wert arbeiten.

---

### 4️⃣ Die abgerufenen Daten verwenden

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

Die abgerufenen Werte werden in einem Wörterbuch zusammengefasst.

Dies geschieht ausschließlich der Bequemlichkeit des aufrufenden Codes halber — die Methode `symbol_info_double()`:

* Fasst keine Eigenschaften zusammen
* Interpretiert keine Werte
* Weiß nicht, wie sie verwendet werden

---

## Zusammenfassung

In diesem Beispiel wird `symbol_info_double()` als Quelle numerischer Parameter eines Handelssymbols verwendet.

Die Methode wird so oft aufgerufen, wie Eigenschaften abgerufen werden müssen, und die gesamte Logik zur Verarbeitung und Zusammenführung der Daten wird auf der Seite des Benutzers ausgeführt.
