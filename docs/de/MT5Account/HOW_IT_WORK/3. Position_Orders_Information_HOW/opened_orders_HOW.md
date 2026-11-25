## opened_orders — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie man die asynchrone Low-Level-Methode `opened_orders()` verwendet, um **eine aktuelle Momentaufnahme des Zustands eines Handelskontos** abzurufen:

* Liste der Pending-Orders
* Liste der offenen Positionen

Die Methode wird für die Überwachung des Kontos, die Darstellung des Handelszustands und das Treffen nachfolgender Entscheidungen verwendet.

---

## Methodensignatur

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* Die Methode ist asynchron und wird mit `await` aufgerufen
* `sort_mode` beeinflusst **nur die Reihenfolge der Pending-Orders**
* Positionen werden ohne Sortierung zurückgegeben
* Die Methode gibt ein aggregiertes Zustandsobjekt zurück

---

## 🧩 Codebeispiel — Offene Orders und Positionen abrufen

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Ausstehende Orders: {len(data.opened_orders)}")
print(f"Offene Positionen: {len(data.position_infos)}")

# Positionen anzeigen
for pos in data.position_infos:
    print(
        f"Position #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Orders anzeigen
for order in data.opened_orders:
    print(
        f"Order #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

Dieses Beispiel demonstriert die Arbeit mit dem Ergebnis ohne zusätzliche Filterung oder Umwandlungen.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Die Methode opened_orders aufrufen

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

In diesem Schritt:

* wird eine asynchrone Anfrage ausgeführt
* bildet der Server den aktuellen Handelszustand des Kontos
* werden die Daten als ein Objekt zurückgegeben

Dieses Objekt stellt eine **Momentaufnahme des Zustands zu einem bestimmten Zeitpunkt** dar.

---

### 2️⃣ Die Struktur des Ergebnisses

Die Antwort enthält zwei unabhängige Listen:

```python
data.opened_orders     # pending orders
data.position_infos    # open positions
```

Dies sind grundlegend verschiedene Entitäten:

* Positionen — bereits eröffnete Trades
* Orders — Anweisungen, die auf ihre Ausführung warten

Sie werden gemeinsam zurückgegeben, weil sie denselben Kontozustand widerspiegeln.

---

### 3️⃣ Orders und Positionen zählen

```python
len(data.opened_orders)
len(data.position_infos)
```

Hier:

* sind die Listen bereits vom Server gebildet
* zählt der Client einfach die Elemente

Die Methode filtert oder verbirgt keine Daten.

---

### 4️⃣ Die offenen Positionen durchlaufen

```python
for pos in data.position_infos:
```

Jedes Element in der Positionsliste enthält eine Reihe von Feldern, zum Beispiel:

* `ticket` — Bezeichner der Position
* `symbol` — Handelsinstrument
* `volume` — Volumen der Position
* `price_open` — Eröffnungskurs
* `profit` — aktueller Gewinn oder Verlust

Der Benutzercode:

* wählt die benötigten Felder aus
* formatiert die Ausgabe
* entscheidet, was als wichtig gilt

---

### 5️⃣ Die Pending-Orders durchlaufen

```python
for order in data.opened_orders:
```

Pending-Orders:

* haben keinen aktuellen Gewinn
* verwenden `volume_initial` anstelle von `volume`
* existieren getrennt von den Positionen

Dies verdeutlicht, warum die Methode zwei verschiedene Listen zurückgibt.

---

### 6️⃣ Die Rolle des Parameters sort_mode

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Wichtig:

* die Sortierung gilt **nur für Pending-Orders**
* Positionen werden nicht sortiert
* die Sortierung erfolgt auf der Serverseite

Der Client erhält eine bereits geordnete Liste von Orders.

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`opened_orders()`**:

* gibt den aktuellen Zustand der Orders und Positionen zurück
* aggregiert die Daten auf der Serverseite
* filtert oder analysiert sie nicht
* trifft keine Handelsentscheidungen

**Benutzercode**:

* entscheidet, welche Felder verwendet werden
* wie die Daten dargestellt werden
* welche Aktionen als Nächstes ausgeführt werden

---

## Zusammenfassung

Dieses Beispiel veranschaulicht das grundlegende Muster der Arbeit mit aggregierenden Low-Level-Methoden:

> **Zustandsmomentaufnahme abrufen → Daten parsen → Entscheidung treffen**

Die Methode `opened_orders()` liefert den aktuellen Handelszustand, während die gesamte Analyselogik und die nachfolgenden Aktionen auf der Seite des Benutzercodes verbleiben.
