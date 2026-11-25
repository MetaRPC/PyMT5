## on_trade — Wie es funktioniert

---

## 📌 Übersicht

`on_trade()` ist eine Low-Level-Streaming-Methode zum Abonnieren **aller Handelsereignisse des Kontos** in Echtzeit.

Sie stellt einen einheitlichen Strom von Änderungen bereit, die sich beziehen auf:

* Positionen
* Orders
* Deals

Die Methode trennt die Ereignisse nicht in verschiedene Ströme und führt keine Geschäftslogik aus. Sie **erfasst lediglich die Tatsache einer Änderung des Handelszustands** und überlässt die Interpretation und Reaktion vollständig dem Benutzer.

In diesem Beispiel wird `on_trade()` als **universeller Handels-Logger** verwendet, der alle Arten von Handelsereignissen verfolgt und anzeigt.

---

## Methodensignatur

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Wichtige Merkmale:

* asynchrone Streaming-Methode (`async for`)
* gibt einen Strom von Handelsereignissen des Kontos zurück
* vereint Positionen, Orders und Deals
* hat keinen eingebauten Timeout
* kann über `cancellation_event` oder eine externe Unterbrechung gestoppt werden

---

## 🧩 Codebeispiel — Logger für Handelsereignisse

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Index: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Ereignisse gesamt protokolliert: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nStoppe Logger. Ereignisse gesamt: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Abonnieren der Handelsereignisse

```python
async for trade_data in account.on_trade():
```

Es wird ein Abonnement für den Strom der Handelsänderungen erstellt:

* der Server sendet Aktualisierungen zu jedem Handelsereignis
* der Strom läuft kontinuierlich
* jede Iteration ist ein **Paket von Änderungen**, kein einzelnes Ereignis

---

### 2️⃣ Ereigniscontainer `event_data`

```python
event = trade_data.event_data
```

`event_data` enthält Listen von Änderungen, gruppiert nach Typen:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

Jede Liste kann leer sein oder mehrere Elemente enthalten.

---

### 3️⃣ Verarbeitung der Ereignisse als Listen

```python
for pos in event.new_positions:
```

Eine einzelne Handelsaktualisierung kann **mehrere Ereignisse desselben Typs** enthalten.

Daher:

* erfolgt die Verarbeitung immer über Schleifen
* darf nicht von einem Objekt pro Aktualisierung ausgegangen werden
* ist der Code gegen hohe Handelsaktivität robust

---

### 4️⃣ Protokollieren der Ereignisfakten

Für jedes erkannte Ereignis:

* wird die lokale Zeit aufgezeichnet
* wird der Ereigniszähler erhöht
* werden der Ereignistyp und sein Index angezeigt

Beispiel eines Protokolleintrags:

```
[2026-02-05 12:01:22] NEW_POSITION | Index: 123456
```

---

### 5️⃣ Ereigniszähler

```python
event_count += 1
```

Der Zähler wird verwendet für:

* die Überwachung der Aktivität des Stroms
* Debugging-Statistiken
* die periodische Ausgabe des Zustands des Loggers

```python
if event_count % 10 == 0:
```

Alle 10 Ereignisse wird eine Zwischenzusammenfassung angezeigt.

---

### 6️⃣ Beendigung des Stroms

In diesem Beispiel gilt der Strom als unendlich:

* die Beendigung erfolgt manuell (`Ctrl+C`)
* `KeyboardInterrupt` wird explizit abgefangen
* die Verbindung wird korrekt geschlossen

---

## Endgültiges Verantwortungsmodell

**`on_trade()`**:

* liefert Handelsereignisse
* vereint Positionen, Orders und Deals
* interpretiert keine Änderungen
* trifft keine Handelsentscheidungen

**Benutzercode**:

* wählt aus, welche Ereignisse verarbeitet werden
* implementiert die Logik der Reaktion oder Protokollierung
* verwaltet die Lebensdauer des Stroms

---

## Zusammenfassung

Dieses Beispiel veranschaulicht das Muster des Streamings eines einheitlichen Stroms von Handelsereignissen:

**abonnieren → Handelsereignisse empfangen → nach Typ klassifizieren → jede Kategorie verarbeiten**

Wichtige Punkte:

* `on_trade()` liefert einen einheitlichen Strom der gesamten Handelsaktivität (Positionen, Orders, Deals)
* jede Aktualisierung kann mehrere Ereignistypen gleichzeitig enthalten
* der Benutzercode ist verantwortlich für:
  * das Durchlaufen der Ereignislisten (`new_positions`, `disappeared_positions` usw.)
  * die Klassifizierung der Ereignistypen
  * die Implementierung der Geschäftslogik pro Ereignistyp
  * das Protokollieren von oder Reagieren auf Änderungen

Die API dient als umfassende Quelle von Handelsereignissen, indem sie Positionen, Orders und Deals in einem einzigen Strom vereint, während die gesamte Ereignisbehandlung und Geschäftslogik vollständig auf Seiten des Benutzers verbleibt.
