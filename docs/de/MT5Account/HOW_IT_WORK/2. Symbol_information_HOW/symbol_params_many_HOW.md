## symbol_params_many — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie man die asynchrone Low-Level-Methode `symbol_params_many()` verwendet, um die **Parameter aller Symbole** mittels seitenweisem Laden abzurufen.

Die Methode `symbol_params_many()` ist für den Stapelabruf von Informationen zu mehreren Symbolen auf einmal ausgelegt. Da die Anzahl der Symbole groß sein kann, verwendet die API eine **seitenweise Aufteilung (Pagination)**.

---

## Methodensignatur

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* Die Methode ist asynchron und wird mit `await` aufgerufen
* Die Anfrageparameter werden über ein `SymbolParamsManyRequest`-Objekt übergeben
* Die Pagination-Einstellungen werden in der Anfrage angegeben
* Die Methode gibt pro Aufruf eine Datenseite zurück

---

## 🧩 Codebeispiel — Alle Seiten durchlaufen

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"Seite {page_number}: {len(data.symbol_infos)} Symbole abgerufen")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Abgerufene Symbole gesamt: {len(all_symbols)}")
    return all_symbols
```

In diesem Beispiel wird die Methode `symbol_params_many()` innerhalb einer Schleife verwendet, um alle Seiten nacheinander abzurufen.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Die Pagination-Parameter initialisieren

```python
page_number = 0
items_per_page = 100
```

* `page_number` gibt die Seitennummer an (die Nummerierung beginnt bei `0`)
* `items_per_page` bestimmt die maximale Anzahl von Symbolen pro Seite

Die Seitengröße wird vom Benutzer auf Basis des Gleichgewichts zwischen Geschwindigkeit und Datenvolumen gewählt.

---

### 2️⃣ Die Anfrage bilden

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

In jedem Schritt der Schleife:

* wird ein neues Anfrageobjekt erstellt
* werden darin die Parameter der aktuellen Seite gesetzt

Die Methode speichert keinen Pagination-Zustand — die gesamte Seitenverwaltung liegt auf der Seite des Benutzercodes.

---

### 3️⃣ Eine Datenseite abrufen

```python
data = await account.symbol_params_many(request)
```

In diesem Schritt:

* wird ein asynchroner Aufruf ausgeführt
* gibt der Server eine Seite von Symbolen zurück
* enthält die Antwort:

  * die Liste der Symbolparameter für die aktuelle Seite
  * die Gesamtzahl der Symbole (`symbols_total`)

---

### 4️⃣ Die Ergebnisse ansammeln

```python
all_symbols.extend(data.symbol_infos)
```

Die abgerufenen Daten werden der Gesamtliste hinzugefügt.

Die API aggregiert die Seiten nicht automatisch — dies geschieht manuell im Benutzercode.

---

### 5️⃣ Die Abbruchbedingungen der Schleife

```python
if len(all_symbols) >= data.symbols_total:
    break
```

Die Schleife endet, wenn:

* die Anzahl der gesammelten Symbole die Gesamtzahl erreicht

---

```python
if len(data.symbol_infos) == 0:
    break
```

Zusätzliche Sicherheitsprüfung:

* wenn der Server eine leere Seite zurückgegeben hat
* ergeben weitere Anfragen keinen Sinn

---

### 6️⃣ Zur nächsten Seite wechseln

```python
page_number += 1
```

Nach der Verarbeitung der aktuellen Seite wird die Nummer erhöht, und die Schleife wird fortgesetzt.

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`symbol_params_many()`**:

* gibt eine Seite mit Symbolparametern zurück
* meldet die Gesamtzahl der Symbole
* steuert die Pagination nicht
* aggregiert keine Daten

**`get_all_symbols()`**:

* verwaltet die Seitennummern
* sammelt die Ergebnisse an
* bestimmt die Abbruchbedingungen
* bildet die endgültige Liste

---

## Zusammenfassung

Dieses Beispiel demonstriert das Standardmuster der Arbeit mit seitenweisen Low-Level-Methoden:

> **Seite anfragen → Daten verarbeiten → Bedingungen prüfen → nächste Seite anfragen**

Die Methode `symbol_params_many()` bietet seitenweisen Zugriff auf die Daten, während die gesamte Logik des Durchlaufens und der Aggregation auf der Seite des Benutzercodes umgesetzt wird.
