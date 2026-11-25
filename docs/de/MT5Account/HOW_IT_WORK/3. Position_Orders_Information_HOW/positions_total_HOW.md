## positions_total — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie die asynchrone Low-Level-Methode `positions_total()` verwendet wird, um **die aktuelle Anzahl offener Positionen** auf dem Konto abzurufen und sie mit einem festgelegten Zielwert zu vergleichen.

Dieses Szenario ist typisch für das Risikomanagement und die Kontrolle des Handelszustands:

* Begrenzung der maximalen Anzahl von Positionen
* Aufrechterhaltung einer festgelegten Anzahl von Trades
* Kontrolle der Kontoüberlastung

Die Methode wird ausschließlich als Quelle des tatsächlichen Zustands verwendet.

---

## Methodensignatur

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* die Methode ist asynchron und wird mit `await` aufgerufen
* nimmt keine Filter oder Parameter entgegen
* gibt **nur die Anzahl offener Positionen** zurück
* führt keine Prüfungen oder Vergleiche durch

---

## 🧩 Codebeispiel — Vergleich der Positionsanzahl mit einem Zielwert

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Genau am Ziel: {current} Positionen")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} über dem Ziel ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} unter dem Ziel ({current}/{target_positions})")

    return result
```

Dieses Beispiel demonstriert eine angewandte Prüfung des Handelszustands gegenüber einem festgelegten Limit.

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Abrufen der aktuellen Positionsanzahl

```python
data = await account.positions_total()
current = data.total_positions
```

In diesem Schritt:

* wird eine asynchrone Anfrage durchgeführt
* der Server gibt die Anzahl der **offenen** Positionen zurück
* es werden keine zusätzlichen Informationen übertragen

Die Methode gibt den aktuellen Zustand zurück, nicht die Historie.

---

### 2️⃣ Vergleich mit dem Zielwert

```python
difference = current - target_positions
```

Hier beginnt die Benutzerlogik:

* die Abweichung vom Zielwert wird berechnet
* ein positiver Wert bedeutet eine Überschreitung des Limits
* ein negativer Wert bedeutet einen Mangel an Positionen

---

### 3️⃣ Bildung des Status

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

Der Status wird vollständig vom Benutzer festgelegt:

* `exact` — die aktuelle Anzahl stimmt mit dem Ziel überein
* `above` — mehr Positionen als nötig
* `below` — weniger Positionen als erforderlich

Die API interpretiert das Ergebnis nicht.

---

### 4️⃣ Reaktion auf das Ergebnis

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

In diesem Schritt:

* wird eine Entscheidung getroffen
* wird protokolliert
* bei Bedarf kann hier die Handelslogik stehen (Schließen / Eröffnen von Positionen)

---

### 5️⃣ Rückgabe des aggregierten Ergebnisses

```python
return result
```

Die Funktion gibt eine Struktur mit dem bereits interpretierten Zustand zurück.

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`positions_total()`**:

* gibt nur die Anzahl offener Positionen zurück
* weiß nicht, was „Ziel" oder „Limit" bedeutet
* trifft keine Entscheidungen

**Benutzercode**:

* legt den Zielwert fest
* vergleicht den aktuellen Zustand mit dem Ziel
* interpretiert das Ergebnis
* unternimmt weitere Aktionen

---

## Zusammenfassung

Dieses Beispiel veranschaulicht ein einfaches, aber wichtiges Muster der Zustandskontrolle:

> **aktuellen Wert abrufen → mit dem Ziel vergleichen → Entscheidung treffen**

Die Methode `positions_total()` stellt den tatsächlichen Zustand des Kontos bereit, während die gesamte Kontroll- und Verwaltungslogik auf Seiten des Benutzers implementiert wird.
