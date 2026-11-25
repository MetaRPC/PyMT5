## opened_orders_tickets — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie die asynchrone Low-Level-Methode `opened_orders_tickets()` verwendet wird, um **Änderungen des Zustands des Handelskontos anhand von Identifikatoren (Ticket-IDs)** zu verfolgen.

Im Gegensatz zu `opened_orders()`, das detaillierte Informationen zurückgibt, ist diese Methode für die **leichtgewichtige Überwachung von Änderungen** gedacht:

* Auftreten neuer Orders oder Positionen
* Schließen bestehender

Sie ist besonders nützlich für Hintergrundüberwachung und reaktive Logik.

---

## Methodensignatur

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* die Methode ist asynchron und wird mit `await` aufgerufen
* nimmt keine Filterparameter entgegen
* gibt nur Identifikatoren (Tickets) zurück
* enthält keine detaillierten Informationen über Orders oder Positionen

---

## 🧩 Codebeispiel — Überwachung von Änderungen anhand von Tickets

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Neues Ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Ticket geschlossen: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Dieses Beispiel implementiert eine einfache Beobachtungsschleife zur Verfolgung von Änderungen des Handelszustands.

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Speichern des vorherigen Zustands

```python
previous_tickets = set()
```

* `set` wird für den schnellen Vergleich verwendet
* darin werden die Tickets aus der vorherigen Iteration gespeichert

---

### 2️⃣ Abrufen der aktuellen Ticket-Liste

```python
data = await account.opened_orders_tickets()
```

In diesem Schritt:

* wird ein asynchroner Aufruf durchgeführt
* der Server gibt zurück:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Dies sind zwei unabhängige Listen numerischer Identifikatoren.

---

### 3️⃣ Zusammenführen von Orders und Positionen

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Hier:

* werden die Listen zusammengeführt
* in ein `set` umgewandelt
* der aktuelle Zustand der Konto-Tickets wird gebildet

---

### 4️⃣ Vergleich der Zustände

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Es wird die Standardlogik der Mengenoperationen verwendet:

* `new` — Tickets, die seit der letzten Abfrage aufgetaucht sind
* `closed` — Tickets, die verschwunden sind

---

### 5️⃣ Reaktion auf Änderungen

```python
for ticket in new:
    print(f"[+] Neues Ticket: #{ticket}")
```

Der Benutzercode:

* entscheidet selbst, wie er reagiert
* kann protokollieren, die UI aktualisieren, Logik auslösen

Die API-Methode interpretiert die Änderungen nicht.

---

### 6️⃣ Aktualisieren des Zustands

```python
previous_tickets = current_tickets
```

Der aktuelle Zustand wird für die nächste Iteration der Schleife gespeichert.

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`opened_orders_tickets()`**:

* gibt nur Identifikatoren von Orders und Positionen zurück
* enthält keine Kurse, Volumina oder Gewinne
* verfolgt keine Änderungen über die Zeit

**`monitor_tickets()`**:

* implementiert die Abfrageschleife
* vergleicht die Zustände
* bestimmt, was aufgetaucht und was verschwunden ist
* trifft Entscheidungen

---

## Zusammenfassung

Dieses Beispiel demonstriert das Muster der **leichtgewichtigen Zustandsüberwachung**:

> **Identifikatoren abrufen → Zustände vergleichen → auf Änderungen reagieren**

Die Methode `opened_orders_tickets()` stellt den minimalen Datensatz zur Verfolgung von Änderungen bereit, während die gesamte Logik der Überwachung und Interpretation auf Seiten des Benutzercodes implementiert wird.
