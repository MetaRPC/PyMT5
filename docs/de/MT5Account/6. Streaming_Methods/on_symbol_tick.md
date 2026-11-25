# Echtzeit-Ticks eines Symbols streamen

> **Anfrage:** Abonniere Echtzeit-Tickdaten für angegebene Symbole.

**API-Informationen:**

* **Python-API:** `MT5Account.on_symbol_tick(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Dienst:** `mt5_term_api.SubscriptionService`
* **Proto-Definition:** `OnSymbolTick` (definiert in `mt5-term-api-subscriptions.proto`)

### RPC

* **Dienst:** `mt5_term_api.SubscriptionService`
* **Methode:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Low-Level-Client (generiert):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 Das Wichtigste

* **Worum es geht.** Echtzeit-Stream von Kurs-Ticks für angegebene Symbole.
* **Wozu es dient.** Live-Kurse überwachen, tickbasierte Strategien umsetzen, Marktbewegungen verfolgen.
* **Hohe Frequenz.** Kann während des aktiven Handels viele Updates pro Sekunde erzeugen.

---

## 🎯 Zweck

Verwende es, um:

* Echtzeit-Kursänderungen für Symbole zu überwachen
* tickbasierte Handelsstrategien umzusetzen
* Bid/Ask-Spreads in Echtzeit zu verfolgen
* Live-Kurs-Dashboards zu bauen
* Kursbewegungen sofort zu erkennen
* Tickdaten für Analysen zu sammeln


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to real-time tick data for specified symbols.

        Yields:
            OnSymbolTickData: Async stream of tick data responses.
        """
```

**Anfrage-Nachricht:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // Liste der zu abonnierenden Symbole
}
```

---

## 🔽 Eingabe

| Parameter            | Typ                            | Beschreibung                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Symbolnamen für das Abonnement (z. B. ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event zum Abbrechen des Streams (optional)    |

---

## ⬆️ Ausgabe – Async-Generator

Gibt einen Async-Generator zurück, der `OnSymbolTickData`-Objekte liefert (yield).

**Felder von OnSymbolTickData:**

| Feld                          | Typ                       | Beschreibung                         |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Tickdaten (siehe unten)              |
| `terminal_instance_guid_id`   | `str`                     | Kennung der Terminal-Instanz         |

**Felder von MrpcSubscriptionMqlTick:**

| Feld          | Typ                           | Beschreibung                             |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Symbolname                               |
| `time`        | `google.protobuf.Timestamp`   | Zeit der letzten Kursaktualisierung      |
| `time_msc`    | `int64`                       | Zeit der letzten Kursaktualisierung (Millisekunden) |
| `bid`         | `float64`| Aktueller Bid-Kurs                       |
| `ask`         | `float64`| Aktueller Ask-Kurs                       |
| `last`        | `float64`| Kurs des letzten Deals (Last)            |
| `volume`      | `uint64` | Volumen für den aktuellen Last-Kurs      |
| `volume_real` | `float64`| Volumen für den aktuellen Last-Kurs (real) |
| `flags`       | `uint32` | Tick-Flags (Kauf-/Verkaufskennzeichnung) |


---

## 📚 Tutorial

Eine ausführliche zeilenweise Erklärung mit Beispielen findest du hier:
**[OnSymbolTick - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle Streaming-Methoden von `MT5Account` sind gegen vorübergehende gRPC-Fehler geschützt und verbinden sich automatisch neu über `execute_stream_with_reconnect`.
* **Async-Generator:** Die Methode gibt einen Async-Generator zurück – nutze `async for`, um die Daten zu konsumieren.
* **Mehrere Symbole:** Du kannst in einem einzigen Stream mehrere Symbole abonnieren.
* **Abbruch:** Übergib ein `asyncio.Event` und rufe `event.set()` auf, um den Stream sauber zu stoppen.
* **Hohe Frequenz:** Tick-Streams können sehr hochfrequent sein – stelle sicher, dass deine Verarbeitung effizient ist.
* **Ressourcenverwaltung:** Beende Streams immer, wenn du fertig bist, um Ressourcen freizugeben.
* **Fehlerbehandlung:** Fehler werden als Exceptions ausgelöst – umschließe den Code mit try/except.
* **UUID-Handhabung:** Die UUID der Terminal-Instanz wird vom Server automatisch erzeugt, falls nicht angegeben.
  Für explizite Kontrolle (z. B. in Streaming-Szenarien) übergib `id_=uuid4()` an den Konstruktor.

---

## 🔗 Anwendungsbeispiele

### 1) Live-Ticks für EURUSD überwachen

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # EURUSD-Ticks abonnieren
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Stoppe Tick-Stream...")

    finally:
        await account.channel.close()

# Ausführen
asyncio.run(monitor_ticks())
```

### 2) Mehrere Symbole mit Abbruch überwachen

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Abbruch-Event erstellen
    cancel_event = asyncio.Event()

    # Nach 30 Sekunden stoppen
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nStoppe Stream...")

    try:
        # Auto-Abbruch-Task starten
        cancel_task = asyncio.create_task(auto_cancel())

        # Mehrere Symbole abonnieren
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # für 4-stellige Paare

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Statistik zum Bid-Ask-Spread verfolgen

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

    # Speicher für Statistiken
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Nach 60 Sekunden stoppen
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # Statistik ausgeben
        print("\n=== Spread-Statistik ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Ticks empfangen: {len(spread_list)}")
            print(f"  Durchschnittlicher Spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min. Spread: {min_spread * 10000:.1f} pips")
            print(f"  Max. Spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Kurs-Alarmsystem

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Kurs-Alarme festlegen
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # Oberen Schwellenwert prüfen
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"liegt ÜBER {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Unteren Schwellenwert prüfen
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"liegt UNTER {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Stoppen, wenn alle Alarme ausgelöst wurden
            if len(triggered) == len(alerts) * 2:
                print("\nAlle Alarme ausgelöst. Stoppe...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Echtzeit-Tick-Logger nach CSV

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    # Nach 5 Minuten stoppen
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # CSV-Datei öffnen
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # In CSV schreiben
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"{tick_count} Ticks protokolliert...")
                    csvfile.flush()  # Auf die Festplatte schreiben

        await stop_task
        print(f"\nTicks gesamt protokolliert: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Gleichzeitige Tick-Überwachung mit Tasks

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Process EURUSD ticks"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Ausgabe drosseln

async def process_gbpusd_ticks(account):
    """Process GBPUSD ticks"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Ausgabe drosseln

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Mehrere Streams gleichzeitig ausführen
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nStoppe Streams...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Siehe auch

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Aktuelle Tick-Momentaufnahme abrufen (einmalig)
* [OnTrade](./on_trade.md) - Handelsereignisse streamen
* [OnPositionProfit](./on_position_profit.md) - Positions-Gewinn-Updates streamen
