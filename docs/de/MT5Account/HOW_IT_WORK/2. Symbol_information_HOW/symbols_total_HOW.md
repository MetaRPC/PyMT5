## symbols_total — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie man die asynchrone Low-Level-Methode `symbols_total()` verwendet, um **die Anzahl der Handelssymbole** abzurufen und darauf aufbauend die Nutzung der Marktübersicht (Market Watch) zu berechnen.

Die Methode `symbols_total()` gibt nur einen numerischen Wert zurück — die Gesamtzahl der Symbole. Die gesamte Analyse und Interpretation wird auf der Seite des Benutzercodes ausgeführt.

---

## Methodensignatur

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* Die Methode ist asynchron und wird mit `await` aufgerufen
* `selected_only=True` — nur Symbole aus der Marktübersicht (Market Watch) zählen
* `selected_only=False` — alle auf dem Server verfügbaren Symbole zählen
* Die Methode gibt ein Objekt mit dem numerischen Wert `total` zurück

---

## 🧩 Codebeispiel — Berechnung der Market-Watch-Nutzung

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Market-Watch-Auslastung:")
    print(f"  {used} von {total} Symbolen genutzt ({usage_pct:.1f}%)")

    return result
```

In diesem Beispiel wird die Methode zweimal mit unterschiedlichen Parametern aufgerufen, um die Gesamtzahl der Symbole und die Anzahl der zur Marktübersicht (Market Watch) hinzugefügten Symbole zu vergleichen.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Die Gesamtzahl der Symbole abrufen

```python
all_data = await account.symbols_total(selected_only=False)
```

In diesem Schritt:

* wird ein asynchroner Aufruf ausgeführt
* gibt der Server die Anzahl aller auf der Plattform verfügbaren Symbole zurück
* ist der Wert im Feld `all_data.total` verfügbar

---

### 2️⃣ Die Anzahl der Market-Watch-Symbole abrufen

```python
mw_data = await account.symbols_total(selected_only=True)
```

Hier wird die Methode erneut verwendet, jedoch für einen anderen Datenausschnitt:

* es werden nur die zur Marktübersicht (Market Watch) hinzugefügten Symbole gezählt
* das Ergebnis wird ebenfalls im Feld `mw_data.total` zurückgegeben

---

### 3️⃣ Die numerischen Werte extrahieren

```python
total = all_data.total
used = mw_data.total
```

In diesem Stadium:

* wird die API nicht mehr verwendet
* folgt die gewöhnliche Arbeit mit Zahlen in Python

---

### 4️⃣ Den Nutzungsprozentsatz berechnen

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

Der Benutzercode:

* schützt sich vor der Division durch null
* berechnet den Prozentsatz der zur Marktübersicht (Market Watch) hinzugefügten Symbole

---

### 5️⃣ Das Ergebnis bilden

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

Die Methode `symbols_total()` gibt nur eine Zahl zurück, während die Struktur des Ergebnisses vollständig auf der Seite des Benutzers gebildet wird.

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`symbols_total()`**:

* gibt die Anzahl der Symbole zurück
* vergleicht keine Werte
* berechnet keine Prozentsätze
* zieht keine Schlüsse

**`calculate_mw_usage()`**:

* ruft die Methode mit unterschiedlichen Parametern auf
* vergleicht die Ergebnisse
* führt Berechnungen durch
* bildet Statistiken

---

## Zusammenfassung

Dieses Beispiel veranschaulicht ein einfaches, aber wichtiges Muster der Arbeit mit der Low-Level-API:

> **numerische Werte abrufen → Berechnung durchführen → Ergebnis interpretieren**

Die Methode `symbols_total()` liefert grundlegende Daten, während die gesamte Analyse und die Schlussfolgerungen auf der Seite des Benutzercodes verbleiben.
