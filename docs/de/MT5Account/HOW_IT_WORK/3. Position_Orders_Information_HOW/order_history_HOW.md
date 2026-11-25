## order_history — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie die asynchrone Low-Level-Methode `order_history()` verwendet wird, um **historische Handelsdaten für einen bestimmten Zeitraum** abzurufen und eine **eigene Handelsanalyse** auf der Client-Seite durchzuführen.

In diesem Szenario wird die Methode als Quelle für Rohdaten verwendet, um Folgendes zu berechnen:

* Anzahl der gewinnbringenden Trades
* Anzahl der verlustbringenden Trades
* Trefferquote (Win Rate)
* Gesamtgewinn und -verlust

Die gesamte analytische Logik ist im Benutzercode implementiert.

---

## Methodensignatur

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* Die Methode ist asynchron und wird mit `await` aufgerufen
* `from_dt` / `to_dt` legen den Zeitbereich für den Abruf der Historie fest
* `items_per_page=0` deaktiviert die Paginierung und gibt alle Daten auf einmal zurück
* Die Methode gibt historische Datensätze ohne jegliche Analyse zurück

---

## 🧩 Codebeispiel — Analyse gewinn- vs. verlustbringender Trades

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analyze winning vs losing trades"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("Handelsstatistik:")
    print(f"  Trades gesamt: {total_trades}")
    print(f"  Treffer: {wins} ({win_rate:.1f}%)")
    print(f"  Verluste: {losses}")
    print(f"  Gewinnsumme: ${total_win_profit:.2f}")
    print(f"  Verlustsumme: ${total_loss_profit:.2f}")
    print(f"  Nettogewinn: ${result['net_profit']:+.2f}")

    return result
```

Dieses Beispiel demonstriert einen vollständigen Analyse-Workflow auf Benutzerebene, der auf historischen Rohdaten aufbaut.

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Aufruf der Methode order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

In diesem Schritt:

* wird eine asynchrone Anfrage durchgeführt
* der Server gibt alle historischen Datensätze im angegebenen Zeitbereich zurück
* es werden keine Filterung, Aggregation oder Klassifizierung angewendet

Das Ergebnis stellt **historische Roh-Handelsdaten** dar.

---

### 2️⃣ Initialisierung von Zählern und Akkumulatoren

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Diese Variablen sind Teil der Benutzerlogik:

* die API führt keine Gewinn-/Verlust-Statistik
* alle Zähler werden manuell initialisiert

---

### 3️⃣ Durchlaufen der historischen Datensätze

```python
for item in data.history_data:
```

`history_data` ist eine Liste historischer Datensätze.

Jeder Datensatz kann verschiedene Entitäten darstellen (Orders, Deals usw.), daher muss der Benutzercode selbst entscheiden, was verarbeitet wird.

---

### 4️⃣ Filtern nur ausgeführter Deals

```python
if item.history_deal:
```

In diesem Beispiel:

* werden nur ausgeführte Deals analysiert
* Datensätze ohne Deal werden übersprungen

Diese Filterregel wird vollständig vom Benutzer festgelegt.

---

### 5️⃣ Klassifizierung der Trades nach Gewinn

```python
profit = item.history_deal.profit
```

Anschließend wird der Gewinnwert klassifiziert:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

Die API definiert nicht, was als Gewinn oder Verlust gilt.

---

### 6️⃣ Berechnung der endgültigen Statistik

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Alle statistischen Berechnungen werden im Benutzercode durchgeführt, einschließlich der Behandlung von Randfällen.

---

### 7️⃣ Aufbau des Ergebnisobjekts

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

Das endgültige analytische Ergebnis ist ein rein clientseitiges Konstrukt.

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`order_history()`**:

* ruft historische Handelsdatensätze ab
* filtert nach Zeitbereich
* unterstützt Sortierung und Paginierung
* analysiert oder aggregiert keine Daten

**Benutzercode**:

* wählt aus, welche Datensätze verarbeitet werden
* definiert die Gewinn-/Verlust-Logik
* berechnet die Statistik
* erzeugt die analytische Ausgabe

---

## Zusammenfassung

Dieses Beispiel veranschaulicht das Standardmuster für die Arbeit mit historischen Daten:

> **Roh-Historie abrufen → Datensätze filtern → Ergebnisse analysieren → Statistik aufbauen**

Die Methode `order_history()` stellt den Zugriff auf historische Daten bereit, während die gesamte analytische Logik und Entscheidungslogik auf Seiten des Benutzers verbleibt.
