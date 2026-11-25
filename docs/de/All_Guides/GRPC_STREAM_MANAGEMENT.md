# Leitfaden zu gRPC-Streaming und Abonnementverwaltung

> **Vollständiger Leitfaden** zur Arbeit mit Echtzeit-Abonnements in PyMT5

Dieses Dokument behandelt:

- ✅ **Wie man sich korrekt abonniert** auf Marktdaten-Streams
- ✅ **Wie man Abonnements stoppt** ohne Ressourcenlecks
- ✅ **Gängige Muster** vom einfachen bis zum fortgeschrittenen
- ✅ **Architektur** und eingebaute Sicherheitsmechanismen
- ✅ **Fehlerbehebung** und bewährte Praktiken

---

## Inhaltsverzeichnis

1. [Schnellstart - einfaches Abonnement](#quick-start-simple-subscription)
2. [Verfügbare Streaming-Methoden](#available-streaming-methods)
3. [Vollständige Muster (einfach → fortgeschritten)](#complete-patterns-simple-advanced)
4. [Problem: Warum Streams verwaltet werden müssen](#problem-why-streams-need-management)
5. [Lösungen und bewährte Praktiken](#solutions-and-best-practices)
6. [Fortgeschrittene Beispiele mit Enums](#advanced-examples-with-enums)
7. [Mehrere gleichzeitige Streams](#multiple-concurrent-streams)
8. [Architektur und Sicherheit](#architecture-notes)
9. [Fehlerbehebung](#troubleshooting-and-async-task-leaks)

---

## Schnellstart - einfaches Abonnement

### 1️⃣ Einfachstes Muster (Auto-Timeout)

**Verwenden Sie asyncio.wait_for** - stoppt automatisch nach Ablauf der Zeit:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Verbindung einrichten
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ 10 Sekunden lang streamen - stoppt automatisch!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("Stream beendet")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Warnung beim Trennen: {e}")

asyncio.run(main())
```

**Wann verwenden:** schnelle Beispiele, Tests, kurze Überwachungssitzungen

---

### 2️⃣ Muster mit manueller Steuerung

**Für volle Kontrolle** - Sie entscheiden, wann gestoppt wird:

```python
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

    # ✅ Abbruch-Event erstellen
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Preis: {tick.bid:.5f}")

    # Überwachung im Hintergrund starten
    monitor_task = asyncio.create_task(monitor_prices())

    # ... andere Arbeit erledigen ...

    # Bei Bedarf stoppen
    await asyncio.sleep(5)
    cancel_event.set()  # Dem Stream signalisieren zu stoppen
    await asyncio.sleep(0.5)  # Dem Stream Zeit zur Bereinigung geben

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Warnung beim Trennen: {e}")

asyncio.run(main())
```

**Wann verwenden:** langfristige Überwachung, Hintergrunddienste, Produktionsanwendungen

---

## Verfügbare Streaming-Methoden

### MT5Account (Low-Level-Streams)

Alle Streaming-Methoden geben **async-Generatoren** zurück, die Datenobjekte liefern.

| Methode | Beschreibung | Gibt zurück (async-Generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Echtzeit-Preis-Ticks für Symbole | `OnSymbolTickData` |
| `on_trade()` | Handelsereignisse (Orders ausgeführt, geändert usw.) | `OnTradeData` |
| `on_position_profit()` | G/V-Aktualisierungen der Positionen | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Order-/Positionstickets | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Low-Level-Handelstransaktionsereignisse | `OnTradeTransactionData` |

**Alle unterstützen den Parameter `cancellation_event` für ein sauberes Stoppen!**

**Dokumentation:**

- [Übersicht der Streaming-Methoden](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Beispiele:**

- `examples/1_lowlevel/03_streaming_methods.py` - Low-Level-Streaming-Beispiele

- `examples/2_service/05_service_streaming.py` - Streaming-Beispiele der mittleren Ebene

---

## Vollständige Muster (einfach → fortgeschritten)

### Muster 1: Schnelles Beispiel (5-10 Sekunden)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ Auto-Timeout - perfekt zum Testen
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Warnung beim Trennen: {e}")

asyncio.run(quick_stream_example())
# Stoppt automatisch nach 5 Ticks oder 10 Sekunden ✅
```

---

### Muster 2: Streaming mit Ereignisbegrenzung

```python
async def event_limited_streaming():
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
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"Max. Ereignisse ({max_events}) erreicht – wird gestoppt")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Auf saubere Bereinigung warten
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Warnung beim Trennen: {e}")

asyncio.run(event_limited_streaming())
```

---

### Muster 3: Bedingungsbasierter Stopp

```python
async def condition_based_stop():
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

    try:
        # ✅ Stoppen, wenn eine bestimmte Bedingung erfüllt ist
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Preis: {tick.bid:.5f}")

            # Stoppen, wenn der Preis die Schwelle überschreitet
            if tick.bid > 1.10000:
                print("Zielpreis erreicht!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Warnung beim Trennen: {e}")

asyncio.run(condition_based_stop())
```

---

### Muster 4: Hintergrunddienst mit manueller Steuerung

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Überwachung im Hintergrund starten"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Interne Überwachungsschleife"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Jeden Tick verarbeiten"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Ihre Logik hier...

    async def stop(self):
        """Überwachung sauber stoppen"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Zeit zur Bereinigung geben
            await self.task

# Verwendung:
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("Überwachung... Zum Stoppen Strg+C drücken")
    await asyncio.sleep(30)  # 30 Sekunden lang überwachen

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Warnung beim Trennen: {e}")

asyncio.run(main())
```

---

## Problem: Warum Streams verwaltet werden müssen

Bei der Arbeit mit gRPC-Streaming in PyMT5 ist das Verständnis des Stream-Lebenszyklus entscheidend:

**Stream-Abonnements** (`on_symbol_tick`, `on_trade` usw.) sind **aktive async-Tasks mit Netzwerkverbindungen**, die weiterlaufen, bis sie explizit gestoppt werden.

---

## Erläuterung des Problems

### Was ohne korrekte Bereinigung passiert

```python
# ❌ SCHLECHT: Der Stream läuft für immer weiter
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ PROBLEM: Der Stream läuft weiterhin im Hintergrund!
                   # ❌ PROBLEM: Die gRPC-Verbindung ist nicht geschlossen!

    # ❌ Der Stream verbraucht weiterhin Ressourcen
    # ❌ Die Netzwerkverbindung bleibt offen
    # ❌ Der Speicher sammelt sich allmählich an
```

**Ergebnis:**

- Der async-Hintergrund-Task verbraucht weiterhin Ressourcen
- Das MT5-Terminal sendet weiterhin Aktualisierungen
- **Async-Task-Leck** - Tasks sammeln sich im Event-Loop an
- Die Netzwerkverbindung bleibt offen
- Mehrere verwaiste Streams = **schwerwiegendes Ressourcenleck**

---

## Lösungen und bewährte Praktiken

## Lösung 1: Immer cancellation_event verwenden ✅

### Muster 1: cancellation_event frühzeitig erstellen

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ KRITISCH: Abbruch-Event erstellen
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ An den Stream übergeben
        ):
            tick = tick_data.symbol_tick
            print(f"Preis: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ RICHTIG: Signal zum Stoppen
                break

    finally:
        # ✅ KRITISCH: Dem Stream Zeit zur Bereinigung geben
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Warnung beim Trennen: {e}")

asyncio.run(proper_cancellation())
```

### Muster 2: Timeout mit asyncio.wait_for

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"Preis: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Stoppt automatisch nach 30 Sekunden
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Stream hat Timeout erreicht")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Warnung beim Trennen: {e}")

asyncio.run(timeout_pattern())
```

---

## Lösung 2: Immer im finally-Block bereinigen ✅

**KRITISCH:** Immer die Verbindung trennen und auf die Stream-Bereinigung warten

### ✅ RICHTIG - Korrekte Bereinigung

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Daten verarbeiten...
            pass

    finally:
        # ✅ KRITISCH: Korrekte Bereinigungssequenz
        # Schritt 1: Allen Streams signalisieren zu stoppen
        cancel_event.set()

        # Schritt 2: Auf saubere Bereinigung warten (0,5-1,0 Sekunden)
        await asyncio.sleep(0.5)

        # Schritt 3: gRPC-Kanal schließen
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Warnung beim Trennen: {e}")

asyncio.run(proper_cleanup())
```

---

## Häufige Streaming-Fehler

### ❌ Fehler 1: Kein Abbruch-Event

```python
# ❌ FALSCH: Keine Möglichkeit, den Stream sauber zu stoppen
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Wenn Sie stoppen wollen - SIE KÖNNEN nicht sauber stoppen!
```

**Korrektur:**
```python
# ✅ RICHTIG: Kann jederzeit sauber gestoppt werden
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Jetzt kann cancel_event.set() zum Stoppen aufgerufen werden
```

---

### ❌ Fehler 2: Break ohne Bereinigung

```python
# ❌ FALSCH: Break bereinigt keine Ressourcen
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Der Stream läuft weiterhin!

    # ❌ Keine Bereinigung - Ressourcenleck!
```

**Korrektur:**
```python
# ✅ RICHTIG: Korrekte Bereinigung in finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ Zeit zur Bereinigung
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Warnung beim Trennen: {e}")
```

---

### ❌ Fehler 3: Kein Disconnect

```python
# ❌ FALSCH: Der Kanal wird nie geschlossen
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Verarbeiten...
        pass

    # ❌ Disconnect vergessen - Verbindungsleck!
```

**Korrektur:**
```python
# ✅ RICHTIG: Immer in finally die Verbindung trennen
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Verarbeiten...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ KRITISCH: schließt den gRPC-Kanal
```

---

## Fortgeschrittene Beispiele mit Enums

### Beispiel 1: Handelsereignisse nach Typ filtern

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Monitor trade events and filter by type using protobuf enums.
    Shows how to work with SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ protobuf-Enums zum Filtern verwenden
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Überwache Trade-Transaktionen (gefiltert nach Typ)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Nach Transaktionstyp mit Enums filtern
                if tx.type == ORDER_ADD:
                    print(f"[NEUE ORDER] Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"Preis={tx.price:.5f}, Volumen={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER GELÖSCHT] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NEUER DEAL] Deal={tx.deal_ticket}, Order={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Preis={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Warnung beim Trennen: {e}")

asyncio.run(filter_trade_events())
```

---

### Beispiel 2: Positionen nach Gewinn sortieren und filtern

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Monitor position profits and sort by P&L.
    Shows advanced data processing with streaming.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Überwache Positionen (sortiert nach Gewinn)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Alle aktualisierten Positionen sammeln
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Nach Gewinn sortieren (absteigend - Gewinner zuerst)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] Positionen gesamt: {len(positions_sorted)}")
            print(f"{'Symbol':<10} {'Ticket':<10} {'Profit':<12} {'Status':<10}")
            print("-" * 60)

            # ✅ Top-5-Gewinner und Top-5-Verlierer anzeigen
            for pos in positions_sorted[:5]:  # Top-5-Gewinner
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... mittlere Positionen ausgelassen ...")

            for pos in positions_sorted[-5:]:  # Top-5-Verlierer
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Statistik berechnen
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"P&L gesamt: {total_profit:+.2f} | Gewinner: {winners} | Verlierer: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Warnung beim Trennen: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Beispiel 3: Orders nach Zustand und Typ filtern

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Monitor trade events and filter orders by state and type.
    Shows complex filtering using multiple enums.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Enum-Werte zum Filtern definieren
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Überwache Pending-Orders (gefiltert nach Status)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Neue Orders verarbeiten - nur Pending-Limit-Orders filtern
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NEUE PENDING] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Volumen={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Orders mit Zustandsänderung verarbeiten - nur ausgeführte oder stornierte anzeigen
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[AUSGEFÜHRT] Order #{current.ticket} wurde ausgeführt: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[STORNIERT] Order #{current.ticket} wurde storniert: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Warnung beim Trennen: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Beispiel 4: Multi-Symbol-Tick-Aggregation mit Sortierung

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Aggregate ticks from multiple symbols and sort by spread.
    Shows advanced data processing with multiple symbols.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Letzten Tick für jedes Symbol verfolgen
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Überwache {len(symbols)} Symbole, sortiere nach Spread...")
        print("-" * 80)

        update_interval = 5  # Sortierte Ergebnisse alle 5 Ticks ausgeben
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Letzten Tick für das Symbol aktualisieren
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Alle N Ticks eine sortierte Zusammenfassung anzeigen
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Tick-Zusammenfassung (sortiert nach Spread):")
                print("-" * 80)
                print(f"{'Rank':<6} {'Symbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ Spreads berechnen und sortieren
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Nach Spread sortieren (aufsteigend - engster zuerst)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Sortierte Ergebnisse anzeigen
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # Für 4-stellige Paare
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Insgesamt empfangene Ticks: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Warnung beim Trennen: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Mehrere gleichzeitige Streams

### Beispiel: Mehrere Streams gleichzeitig ausführen

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Run multiple streaming methods concurrently.
    Shows proper management of multiple streams.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Einzelnes Abbruch-Event für ALLE Streams
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Tick-Daten überwachen"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK-FEHLER] {e}")

    async def stream_trades():
        """Handelsereignisse überwachen"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Ereignis empfangen: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE-FEHLER] {e}")

    async def stream_profits():
        """Positionsgewinne überwachen"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[GEWINN] {total_positions} Positionen aktualisiert")
        except Exception as e:
            print(f"[GEWINN-FEHLER] {e}")

    async def auto_stop(duration: float):
        """Nach Ablauf der Dauer automatisch stoppen"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Automatischer Stopp nach {duration} Sekunden...")
        cancel_event.set()

    try:
        print("Starte mehrere gleichzeitige Streams...")
        print("-" * 60)

        # ✅ Alle Streams gleichzeitig ausführen
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Alle nach 30 Sekunden stoppen
        )

    finally:
        # ✅ Sicherstellen, dass das Abbruch-Event gesetzt ist
        cancel_event.set()

        # ✅ Auf die Bereinigung aller Streams warten
        await asyncio.sleep(0.5)

        # ✅ Verbindung trennen (schließt den Kanal)
        try:
            await account.disconnect()
            print("[FERTIG] Alle Streams sauber gestoppt")
        except Exception as e:
            print(f"⚠️  Warnung beim Trennen: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Hinweise zur Architektur

### Wie Python-Streaming in MT5Account funktioniert

**🔑 Entscheidendes Verständnis:**

**ALLE Streaming-Methoden** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) verwenden intern **denselben versteckten Mechanismus**: `execute_stream_with_reconnect`.

Deshalb gilt:
- Das Verhalten der while-Schleife gilt für **ALLE** Streaming-Operationen
- Der `cancellation_event`-Mechanismus ist für **ALLE** Streaming-Methoden erforderlich
- Die Regeln zur Ressourcenbereinigung sind für alle Streaming-Operationen **identisch**

**Anwender sehen dies nicht direkt** - wenn Sie `account.on_symbol_tick()` aufrufen, ruft es intern `execute_stream_with_reconnect` auf, das die endlose Wiederverbindungsschleife enthält.

**Datenfluss:**

```
User code (async for loop)
    ↓
Async generator (yields data)
    ↓
execute_stream_with_reconnect (background async task)
    ↓
gRPC ClientStream
    ↓
Network (to MT5 terminal)
```

**Weitergabe des Abbruchs:**
```
User code → cancellation_event → async generator → gRPC call → Network
```

**Wenn Sie cancellation_event setzen:**

1. Der Anwender ruft `cancel_event.set()` in seinem Code auf
2. Die while-Schleife prüft die Bedingung bei der nächsten Iteration:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # Nach .set() → beide Bedingungen False → Schleife STOPPT
   ```
3. Die aktuelle Iteration endet (async for liefert die letzten Daten)
4. Der `finally`-Block wird ausgeführt → `stream.cancel()` schließt den gRPC-Stream ✅
5. Die Schleife bricht ab (keine neuen Streams erstellt)
6. Die Netzwerkverbindung wird geschlossen
7. Ressourcen werden freigegeben ✅

**Zentrale Erkenntnis:** Die while-Schleife prüft `cancellation_event.is_set()` **bei jeder Iteration**. Der Aufruf von `.set()` bewirkt, dass die Schleife nach dem Ende des aktuellen Streams beendet wird.

### Bereinigungsmechanismus von MT5Account

⚠️ **Wichtig:** Dieser Mechanismus ist **intern für ALLE Streaming-Methoden**. Wenn Sie eine beliebige Streaming-Methode aufrufen (`on_symbol_tick`, `on_trade` usw.), verwenden Sie in Wirklichkeit hinter den Kulissen `execute_stream_with_reconnect`.

Die Methode `execute_stream_with_reconnect` verfügt über eine eingebaute Wiederverbindungslogik mit automatischer Stream-Bereinigung:

```python
# In MT5Account (reale Struktur)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ KRITISCH: Endlose Wiederverbindungsschleife
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Daten an den Anwender liefern
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Netzwerkfehler → Wiederverbindung versuchen
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ Schließt IMMER den aktuellen gRPC-Stream

        # Wiederverbindungslogik
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Die Schleife läuft weiter → erstellt einen NEUEN Stream
        else:
            break  # Nur hier wird beendet
```

**Was das bedeutet:**

✅ **Was es TUT:**
- Schließt den aktuellen gRPC-Stream automatisch (im `finally`-Block)
- Behandelt Netzwerkfehler mit automatischer Wiederverbindung
- Bereinigt Ressourcen für jeden einzelnen Stream

⚠️ **Was es NICHT tut:**
- **Die Wiederverbindungsschleife stoppen** ohne `cancellation_event`
- **Verhindern, dass neue Streams** erstellt werden

**Entscheidendes Verständnis:**

```python
# ❌ OHNE cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # Kein cancellation_event!
    if count >= 10:
        break  # Der Anwender bricht ab → der aktuelle Stream wird geschlossen ✅
                # ABER die while-Schleife läuft weiter → erstellt einen NEUEN Stream ❌
                # → LECK: der verwaiste Stream läuft weiter

# ✅ MIT cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Stoppt die while-Schleife ✅
        break               # Der aktuelle Stream wird geschlossen ✅
                            # → SAUBER: keine neuen Streams erstellt
```

**Fazit:**

- ✅ `stream.cancel()` bereinigt den **aktuellen** Stream
- ❌ **Nur** `cancellation_event.set()` stoppt die **while-Wiederverbindungsschleife**
- 🔑 **Wie es funktioniert**: `while cancellation_event is None or not cancellation_event.is_set()` wird bei jeder Iteration geprüft
- 🔴 **Ohne cancellation_event** → die while-Bedingung ist immer True → die Schleife läuft für immer → **LECK**
- 🔴 **Mit cancellation_event, aber ohne .set()** → die while-Bedingung bleibt True → die Schleife läuft für immer → **LECK**
- ✅ **Mit cancellation_event.set()** → die while-Bedingung wird False → die Schleife stoppt → **SAUBER**
- ✅ **Sie MÜSSEN `disconnect()` aufrufen**, um die gRPC-Verbindung freizugeben (es schließt den Kanal)

---

## Empfehlungen

### ✅ TUN:

1. **Verwenden Sie immer `cancellation_event`** mit Streaming-Methoden
2. **Rufen Sie immer `cancel_event.set()` auf**, bevor Sie beenden
3. **Verwenden Sie immer `try/finally`-Blöcke** zur Bereinigung
4. **Warten Sie immer 0,5-1,0 Sekunden** nach dem Setzen von cancellation_event
5. **Trennen Sie immer die Verbindung** im finally-Block: `await account.disconnect()`
6. **Verwenden Sie `asyncio.wait_for()`** für automatische Timeouts
7. **Verwenden Sie `asyncio.gather()`**, um mehrere Streams gleichzeitig auszuführen

### ❌ NICHT TUN:

1. **Starten Sie niemals Streaming ohne cancellation_event**
2. **Brechen Sie niemals aus der Schleife ab, ohne cancellation_event zu setzen**
3. **Vergessen Sie niemals den finally-Block** mit Bereinigungscode
4. **Überspringen Sie niemals die Wartezeit** nach dem Abbruch
5. **Lassen Sie niemals den Kanal offen** nach dem Streaming
6. **Ignorieren Sie niemals Ausnahmen** aus Streams

---

## Fehlerbehebung und Async-Task-Lecks

### Auf Task-Lecks prüfen

```python
import asyncio

async def check_task_leaks():
    # Vor dem Streaming
    before = len(asyncio.all_tasks())
    print(f"Tasks vorher: {before}")

    # Ihr Streaming-Code hier...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Warnung beim Trennen: {e}")

    # Nach dem Streaming (etwas auf die Bereinigung warten)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Tasks nachher: {after}")
    print(f"Geleakte Tasks: {after - before}")
    # Sollte 0-1 sein, wenn korrekt bereinigt wurde

asyncio.run(check_task_leaks())
```

### Ausstehende Tasks debuggen

```python
import asyncio

async def debug_pending_tasks():
    # Alle Tasks abrufen
    tasks = asyncio.all_tasks()

    print(f"Ausstehende Tasks gesamt: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Fertig: {task.done()}")
        if not task.done():
            print(f"  ⚠️  LÄUFT NOCH!")
        print()
```

### Häufige Leck-Muster

1. **cancellation_event nicht verwenden:**
   ```python
   # ❌ Leck: Der Stream stoppt nie
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Parameter cancellation_event vergessen
       pass
   ```

2. **cancellation_event nicht setzen:**
   ```python
   # ❌ Leck: Der Stream läuft nach break weiter
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # cancel_event.set() vergessen
   ```

3. **Kanal nicht schließen:**
   ```python
   # ❌ Leck: Die Verbindung bleibt offen
   cancel_event.set()
   await asyncio.sleep(0.5)
   # await account.disconnect() vergessen
   ```

---

## Siehe auch

* **[Übersicht der Streaming-Methoden](../MT5Account/MT5Account.Master.Overview.md)** - Vollständige Dokumentation der Streaming-Methoden
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - Referenz zum Tick-Streaming
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - Referenz zu Handelsereignissen
* **[Python-asyncio-Dokumentation](https://docs.python.org/3/library/asyncio.html)** - Offizieller asyncio-Leitfaden
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - Offizieller gRPC-Python-Leitfaden

---

**Denken Sie daran:** Streams sind leistungsstarke Werkzeuge für Echtzeit-Marktdaten, erfordern aber eine korrekte Lebenszyklusverwaltung. Beherrschen Sie cancellation_event, bereinigen Sie immer in finally-Blöcken, und Ihr Streaming-Code wird robust und leckfrei sein. Viel Erfolg beim Streaming! 🚀
