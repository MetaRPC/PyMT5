## on_trade_transaction — Wie es funktioniert

---

## 📌 Übersicht

`on_trade_transaction()` ist eine Low-Level-Streaming-Methode zum Empfangen **atomarer Handelstransaktionen** in Echtzeit.

Jede Transaktion spiegelt **eine konkrete Handelsaktion oder einen Zustandsübergang** wider, zum Beispiel:

* das Auftreten einer Order
* die Änderung des Order-Zustands
* die Ausführung
* das Schließen

Im Gegensatz zu aggregierten Handelsströmen ist diese Methode für die **Prüfung, das Debugging und die Wiederherstellung der vollständigen Ereignishistorie** gedacht.

In diesem Beispiel wird `on_trade_transaction()` verwendet, um den **Lebenszyklus von Orders zu verfolgen**, indem alle ihre Zustände nach `order_ticket` aufgezeichnet werden.

---

## Methodensignatur

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Wichtige Merkmale:

* asynchroner Strom (`async for`)
* gibt atomare Handelstransaktionen zurück
* aggregiert keine Ereignisse
* speichert keine Historie
* für die detaillierte Analyse von Handelsprozessen gedacht

---

## 🧩 Codebeispiel — Tracker für den Lebenszyklus von Orders

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # Order-Ticket -> Liste der Zustände

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Zustand: {state['state']}, "
                          f"Typ: {state['type']}, "
                          f"Preis: {state['price']}")

    except KeyboardInterrupt:
        print("\nStoppe Lifecycle-Tracker...")
        print(f"\n{len(order_states)} Orders verfolgt")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Abonnieren des Stroms von Handelstransaktionen

```python
async for tx_data in account.on_trade_transaction():
```

Es wird ein Abonnement für den Low-Level-Handelsstrom erstellt:

* der Server sendet jede Handelstransaktion
* die Ereignisse treffen ein, sobald sie auftreten
* der Strom aggregiert oder filtert die Daten nicht

Jede Iteration der Schleife ist **ein atomares Ereignis**.

---

### 2️⃣ Extrahieren der Transaktion

```python
tx = tx_data.trade_transaction
```

`trade_transaction` beschreibt eine einzelne Handelsaktion und enthält:

* den Identifikator der Order (`order_ticket`)
* den aktuellen Zustand der Order (`order_state`)
* den Typ der Operation
* Kurs und Volumen

Dies ist die kleinste Einheit der Handelshistorie.

---

### 3️⃣ Filtern der Order-Transaktionen

```python
if tx.order_ticket > 0:
```

Nicht jede Handelstransaktion bezieht sich auf Orders.

Das Filtern ermöglicht es:

* Service- und irrelevante Ereignisse auszuschließen
* sich auf den Lebenszyklus der Order zu konzentrieren
* verschiedene Arten von Handelsentitäten nicht zu vermischen

---

### 4️⃣ Initialisierung der Order-Historie

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

Beim ersten Auftreten von `order_ticket`:

* wird ein neuer Eintrag erstellt
* beginnt die Sammlung der Zustandshistorie
* werden nachfolgende Ereignisse der Reihe nach hinzugefügt

---

### 5️⃣ Aufzeichnen des Order-Zustands

```python
order_states[tx.order_ticket].append({...})
```

Jede Transaktion wird als Schritt des Lebenszyklus gespeichert:

* der Zustand der Order
* der Typ der Operation
* die Parameter des Deals

Die Methode `on_trade_transaction()` speichert keine Historie — dies liegt in der Verantwortung des Benutzers.

---

### 6️⃣ Wiederherstellung des Lebenszyklus

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

Die Historie der Order wird bei jedem neuen Ereignis vollständig angezeigt:

* die Abfolge der Übergänge ist sichtbar
* praktisch für die Analyse des Verhaltens der Order
* nützlich für Diagnose und Prüfung

Dies ist eine Diagnosetechnik, kein obligatorisches Muster.

---

### 7️⃣ Beendigung des Stroms

In diesem Beispiel läuft der Strom unendlich:

* die Beendigung erfolgt manuell (`Ctrl+C`)
* `KeyboardInterrupt` wird abgefangen
* die Verbindung wird korrekt geschlossen

---

## Endgültiges Verantwortungsmodell

**`on_trade_transaction()`**:

* liefert atomare Handelstransaktionen
* spiegelt jeden Schritt des Handelsprozesses wider
* aggregiert oder interpretiert keine Ereignisse
* speichert keine Historie

**Benutzercode**:

* gruppiert die Transaktionen
* rekonstruiert die Lebenszyklen
* führt Prüfung und Analyse durch
* baut Diagnosewerkzeuge auf

---

## Zusammenfassung

Dieses Beispiel veranschaulicht das Event-Sourcing-Muster auf Transaktionsebene:

**abonnieren → atomare Ereignisse empfangen → nach Entität gruppieren → Lebenszyklus rekonstruieren**

Wichtige Punkte:

* `on_trade_transaction()` liefert atomare Handelsereignisse, keinen aggregierten Zustand
* jedes Ereignis stellt einen einzelnen Schritt im Handelsprozess dar
* der Benutzercode ist verantwortlich für:
  * das Gruppieren der Ereignisse (nach `order_ticket`)
  * das Bewahren ihrer Reihenfolge
  * die Rekonstruktion der Bedeutung auf höherer Ebene (Lebenszyklus der Order)

Die API dient rein als Quelle von Fakten, während die gesamte Interpretation, der Aufbau der Historie und die Analyse vollständig auf Seiten des Benutzers verbleiben.
