## on_positions_and_pending_orders_tickets — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel demonstriert ein **vollständiges Verwendungsszenario** der Streaming-Low-Level-Methode `on_positions_and_pending_orders_tickets()` zur Verfolgung von Änderungen des Handelszustands des Kontos und zur Umwandlung dieser Änderungen in benutzerdefinierte Ereignisse.

Zentrale Idee des Beispiels:

> Der Server **meldet nicht, was genau passiert ist** — er gibt nur den aktuellen Zustand zurück.
> Die gesamte Interpretation wird auf der Client-Seite durchgeführt.

---

## Methodensignatur

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Codebeispiel — Logger für Ticket-Änderungen in eine Datei

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 Detaillierte schrittweise Erklärung

---

### 1️⃣ Initialisierung des Benutzerzustands

```python
prev_positions = set()
prev_orders = set()
```

Der Benutzercode erstellt im Voraus einen **lokalen Zustand**, der für den Vergleich verwendet wird.

Die API-Methode **speichert keine Historie** und weiß nichts über vorherige Aufrufe.

---

### 2️⃣ Öffnen der Protokolldatei

```python
with open('ticket_changes.log', 'w') as logfile:
```

Dies liegt vollständig im Verantwortungsbereich des Benutzers:

* das Dateiformat
* die Speichermethode
* die Schreibrichtlinie

Die API ist daran nicht beteiligt.

---

### 3️⃣ Abonnieren der Streaming-Aktualisierungen

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

In dieser Phase:

* wird ein langlebiger Strom erstellt
* sendet der Server periodisch eine **vollständige Momentaufnahme**
* läuft die Schleife bis zur Abbruchanforderung weiter

---

### 4️⃣ Empfangen der aktuellen Momentaufnahme

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Jede Aktualisierung enthält:

* die vollständige Liste der Positions-Ticket-IDs
* die vollständige Liste der Pending-Order-Ticket-IDs

Dies ist ein **Zustand**, kein Ereignis.

---

### 5️⃣ Benutzer-Diff-Logik

```python
current_positions - prev_positions
prev_positions - current_positions
```

Hier findet die zentrale Arbeit des Benutzers statt:

* bestimmen, was aufgetaucht ist
* bestimmen, was verschwunden ist

Die API tut dies **absichtlich** nicht für den Benutzer.

---

### 6️⃣ Interpretation des Diff als Ereignisse

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

In dieser Phase macht der Benutzer Folgendes:

* gibt den Änderungen eine Bedeutung
* führt eigene Ereignistypen ein
* entscheidet, was als wichtig gilt

---

### 7️⃣ Aufzeichnen des Ergebnisses

```python
logfile.write(...)
logfile.flush()
```

Das Verarbeitungsergebnis:

* wird gespeichert
* kann weitergegeben werden
* kann für die Prüfung verwendet werden

---

### 8️⃣ Aktualisieren des Basiszustands

```python
prev_positions = current_positions
prev_orders = current_orders
```

Dies schließt die Verarbeitungsschleife und bereitet den Code auf die nächste Momentaufnahme vor.

---

## Die Rolle der Low-Level-Methode

**`on_positions_and_pending_orders_tickets()`**:

* gibt den aktuellen Zustand der Ticket-IDs zurück
* analysiert keine Änderungen
* klassifiziert keine Ereignisse

**Benutzerlogik**:

* speichert den Zustand
* berechnet den Diff
* interpretiert die Ereignisse
* entscheidet, was damit zu tun ist

---

## Zusammenfassung

Diese Methode ist die Grundlage für den Aufbau von **zustandsbasierter Logik**:

* Logger
* Prüfung
* Benachrichtigungen
* Synchronisierung mit externen Systemen

Sie bleibt absichtlich Low-Level und delegiert die gesamte Semantik an den Benutzer.
