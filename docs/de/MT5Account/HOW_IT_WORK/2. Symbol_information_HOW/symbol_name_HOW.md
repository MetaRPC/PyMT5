## symbol_name — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie man **Namen von Handelssymbolen anhand ihres Index** mit der asynchronen Low-Level-Methode `symbol_name()` abruft und wie man darauf aufbauend sicher eine Symbolliste mit Fehlerbehandlung erstellt.

Die Methode `symbol_name()` selbst ist sehr einfach — sie gibt den Symbolnamen zu einem gegebenen Index zurück. In der Praxis wird sie jedoch fast immer **im Paar mit `symbols_total()`** und innerhalb einer Schleife verwendet.

---

## Methodensignatur

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* Die Methode ist asynchron und wird mit `await` aufgerufen
* `index` — Index des Symbols (die Nummerierung beginnt bei `0`)
* `selected` bestimmt, woher die Symbolliste genommen wird:

  * `True` — nur Symbole aus der Marktübersicht (Market Watch)
  * `False` — alle verfügbaren Symbole
* Die Methode gibt ein Objekt mit dem Symbolnamen zurück

---

## 🧩 Codebeispiel — Sicheres Abrufen der Symbolliste

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Fehler beim Abrufen von Symbol mit Index {i}: {e}")
                continue

        print(f"{len(symbols)} von {total} Symbolen erfolgreich abgerufen")

    except Exception as e:
        print(f"Fehler beim Abrufen der Symbolanzahl: {e}")

    return symbols
```

Dieses Beispiel demonstriert eine fehlerresistente Art, die Symbolliste zu durchlaufen.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Die Anzahl der Symbole abrufen

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

In diesem Schritt:

* wird ein separater Low-Level-Aufruf ausgeführt
* gibt der Server die Gesamtzahl der Symbole zurück
* wird dieser Wert als Schleifengrenze verwendet

Ohne diesen Schritt ist es unmöglich, `symbol_name()` korrekt zu verwenden.

---

### 2️⃣ Die Indizes durchlaufen

```python
for i in range(total):
```

Der Code durchläuft alle möglichen Indizes:

* jedem Index entspricht ein Symbol
* die Reihenfolge wird vom Server bestimmt

Indizes sind keine stabilen Bezeichner für Symbole.

---

### 3️⃣ Den Symbolnamen anhand des Index abrufen

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

In diesem Schritt:

* wird ein asynchroner Aufruf ausgeführt
* gibt der Server den Symbolnamen für den gegebenen Index zurück
* ist der Name im Feld `symbol_data.name` verfügbar

Die Methode gibt keine zusätzlichen Informationen über das Symbol zurück.

---

### 4️⃣ Lokale Fehlerbehandlung

```python
except Exception as e:
    print(f"Fehler beim Abrufen von Symbol mit Index {i}: {e}")
    continue
```

Hier ist eine wichtige Schutzlogik umgesetzt:

* ein Fehler beim Abrufen eines Symbols unterbricht nicht den gesamten Prozess
* der problematische Index wird einfach übersprungen
* die Schleife wird fortgesetzt

Dies ist besonders wichtig bei der Arbeit mit großen Symbollisten.

---

### 5️⃣ Den Fehler beim Abrufen der Symbolanzahl behandeln

```python
except Exception as e:
    print(f"Fehler beim Abrufen der Symbolanzahl: {e}")
```

Wenn die Gesamtzahl der Symbole nicht abgerufen werden konnte:

* ist ein weiteres Durchlaufen unmöglich
* gibt die Funktion eine leere Liste zurück

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`symbol_name()`**:

* gibt den Symbolnamen anhand des Index zurück
* kennt die Gesamtzahl der Symbole nicht
* steuert das Durchlaufen der Liste nicht
* behandelt keine Fehler beim Durchlaufen

**`get_symbols_safe()`**:

* ruft die Anzahl der Symbole ab
* steuert die Schleife
* behandelt Fehler
* bildet die endgültige Liste

---

## Zusammenfassung

Dieses Beispiel veranschaulicht das Standardmuster der Arbeit mit indexbasierten Low-Level-Methoden:

> **Größe abrufen → durchlaufen → Fehler behandeln → Ergebnis sammeln**

Die Methode `symbol_name()` bietet einen minimalen Zugriff auf die Daten, während die gesamte Logik des Durchlaufens und der Robustheit auf der Seite des Benutzercodes umgesetzt wird.
