## on_symbol_tick — Wie es funktioniert

---

## 📌 Übersicht

`on_symbol_tick()` ist eine Low-Level-Streaming-Methode, die dafür gedacht ist, **Roh-Tick-Daten in Echtzeit** für ein oder mehrere Symbole zu empfangen.

Die Methode bietet Zugriff auf jeden Markt-Tick (bid / ask), **führt jedoch keine Berechnungen durch und hält keinen Zustand**. Alle abgeleiteten Kennzahlen, die Analytik und die Handelslogik werden ausschließlich auf Seiten des Benutzers implementiert.

In diesem Beispiel wird der Tick-Strom verwendet, um **Statistiken über den Bid-Ask-Spread** über einen festen Zeitraum zu sammeln.

---

## Methodensignatur

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Wichtige Merkmale:

* asynchrone Streaming-Methode (`async for`)
* gibt einen Strom von Tick-Aktualisierungen zurück
* hat keinen eingebauten Stopp-Mechanismus
* die Lebensdauer wird vollständig vom Benutzer gesteuert

---

## 🧩 Codebeispiel — Verfolgung der Bid-Ask-Spread-Statistik

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Spread-Statistik ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Ticks empfangen: {len(values)}")
            print(f"  Durchschnittlicher Spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min. Spread: {min(values) * 10000:.1f} pips")
            print(f"  Max. Spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Vorbereitung des Datenspeichers

```python
spreads = defaultdict(list)
```

Es wird eine Struktur zum Ansammeln von Benutzerdaten erstellt:

* Schlüssel — der Name des Handelssymbols
* Wert — eine Liste der aufgezeichneten Spread-Werte

Die Methode `on_symbol_tick()` **aggregiert keine Historie und speichert keine**, daher wird die gesamte Statistik manuell gesammelt.

---

### 2️⃣ Verwaltung der Lebensdauer des Stroms

```python
cancel_event = asyncio.Event()
```

Der Strom hat keinen eingebauten Beendigungsmechanismus.

Die Lebensdauer des Stroms wird vollständig vom Benutzer über `cancellation_event` gesteuert.

---

### 3️⃣ Beendigung per Timer über eine asynchrone Coroutine

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Die Hilfs-Coroutine:

* läuft parallel zur Tick-Verarbeitung
* wartet das angegebene Zeitintervall ab
* beendet den Strom korrekt ohne Ausnahmen

---

### 4️⃣ Abonnieren des Tick-Stroms

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

In dieser Phase:

* wird ein Abonnement für die angegebenen Symbole erstellt
* beginnt der Server, Tick-Aktualisierungen zu senden
* entspricht jede Iteration der Schleife einem Markt-Tick

Die Methode gibt einen **Ereignisstrom** zurück, nicht den Marktzustand.

---

### 5️⃣ Verarbeitung der Ticks auf Benutzerseite

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

Hier wird die gesamte Geschäftslogik ausgeführt:

* Berechnung abgeleiteter Werte
* Aggregation der Daten
* Vorbereitung der Analytik

Die API dient in diesem Prozess ausschließlich als Datenquelle.

---

### 6️⃣ Beendigung des Stroms und Nachverarbeitung

Nach dem Setzen von `cancel_event`:

* wird der Datenstrom korrekt beendet
* geht der Benutzercode zur Analyse über
* werden alle erforderlichen Berechnungen durchgeführt

---

### 7️⃣ Nachverarbeitung und Ausgabe der Statistik

```python
print("\n=== Spread-Statistik ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Ticks empfangen: {len(values)}")
    print(f"  Durchschnittlicher Spread: {avg_spread * 10000:.1f} pips")
    print(f"  Min. Spread: {min(values) * 10000:.1f} pips")
    print(f"  Max. Spread: {max(values) * 10000:.1f} pips")
```

In dieser Phase ist der Strom bereits beendet, und der Code arbeitet **ausschließlich mit den angesammelten Daten**.

Hier wird Folgendes durchgeführt:

* das Durchlaufen aller Symbole, für die Ticks empfangen wurden
* die Analyse der gesammelten Spread-Werte
* die Berechnung der aggregierten Kennzahlen

---

#### Anzahl der empfangenen Ticks

```python
len(values)
```

Zeigt:

* wie viele Marktereignisse empfangen wurden
* die tatsächliche Dichte des Stroms
* eine indirekte Einschätzung der Liquidität des Symbols für den gewählten Zeitraum

---

#### Durchschnittlicher Spread

```python
avg_spread = sum(values) / len(values)
```

Der Durchschnittswert wird **nach Beendigung des Stroms** berechnet:

* die API stellt keine fertigen Aggregate bereit
* die Berechnungen werden auf Seiten des Benutzers durchgeführt
* die Formel kann an beliebige Anforderungen angepasst werden

Umrechnung in Pips:

```python
avg_spread * 10000
```

— dies ist eine Konvention des Benutzers, kein Teil der API.

---

#### Minimaler und maximaler Spread

```python
min(values)
max(values)
```

Ermöglicht:

* die Spanne der Spread-Schwankungen zu bewerten
* Extremwerte zu identifizieren
* das Verhalten verschiedener Symbole zu vergleichen

---

## Endgültiges Verantwortungsmodell

**`on_symbol_tick()`**:

* liefert rohe Marktereignisse
* interpretiert keine Daten
* verwaltet nicht die Lebensdauer
* speichert keine Historie

**Benutzercode**:

* verwaltet das Abonnement
* bestimmt die Dauer der Verarbeitung
* berechnet die Kennzahlen
* baut Analytik oder Strategien auf

---

## Zusammenfassung

Dieses Beispiel veranschaulicht das Muster des Streamings von Rohdaten:

**abonnieren → rohe Ticks empfangen → Daten ansammeln → Statistik berechnen**

Wichtige Punkte:

* `on_symbol_tick()` liefert rohe Markt-Ticks (bid/ask), keine abgeleiteten Kennzahlen
* jeder Tick ist ein atomares Marktereignis
* der Benutzercode ist verantwortlich für:
  * das Speichern der Tick-Historie
  * die Berechnung abgeleiteter Werte (Spread, Durchschnitte, min/max)
  * die Bestimmung der Lebensdauer des Stroms
  * die Nachverarbeitung der angesammelten Daten

Die API dient rein als Datenquelle, während die gesamte Analytik, Aggregation und Interpretation vollständig auf Seiten des Benutzers verbleibt.
