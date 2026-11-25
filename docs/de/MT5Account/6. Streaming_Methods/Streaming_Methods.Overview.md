# MT5Account - Streaming-Methoden - Übersicht

> Echtzeit-Streams: Ticks, Trades, Gewinn-Updates, Transaktionsprotokoll. Nutze diese Seite, um die richtige API für Echtzeit-Abonnements zu wählen.

## 📁 Was es hier gibt

### Echtzeit-Kursaktualisierungen

* **[on_symbol_tick](./on_symbol_tick.md)** - Echtzeit-Tick-Stream für Symbole.

### Handelsereignisse

* **[on_trade](./on_trade.md)** - Positions-/Orderänderungen (eröffnet, geschlossen, geändert).
* **[on_trade_transaction](./on_trade_transaction.md)** - detailliertes Transaktionsprotokoll (vollständiger Audit-Trail).

### Positionsüberwachung

* **[on_position_profit](./on_position_profit.md)** - periodische Gewinn/Verlust-Updates.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - periodische Ticket-Listen (leichtgewichtig).

---

## 📚 Schritt-für-Schritt-Tutorials

**Hinweis:** Streaming-Methoden sind APIs auf Basis von Async-Generatoren. Sieh dir die einzelnen Methodenseiten für detaillierte Beispiele zu asyncio-Mustern und Ereignisbehandlung an.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Detaillierte Beispiele zum Tick-Streaming
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - Muster zur Überwachung von Handelsereignissen
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Beispiele zum Transaktions-Logging
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - Muster zur G/V-Überwachung
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Beispiele zum Ticket-Tracking

---

## 🧭 Einfach erklärt

* **on_symbol_tick** -> **Live-Kurse streamen** für Symbole (Bid, Ask, Volumen-Updates).
* **on_trade** -> **Handelsereignisse überwachen** (Position eröffnet/geschlossen/geändert).
* **on_trade_transaction** -> **detailliertes Audit-Protokoll** aller Handelsoperationen.
* **on_position_profit** -> **periodische G/V-Updates** für offene Positionen.
* **on_positions_and_pending_orders_tickets** -> **periodische Ticket-Listen** (leichtgewichtige Überwachung).

> Faustregel: **Live-Kurse** gebraucht -> `on_symbol_tick`; **Handelsbenachrichtigungen** gebraucht -> `on_trade`; **detailliertes Audit** gebraucht -> `on_trade_transaction`; **G/V-Überwachung** gebraucht -> `on_position_profit`.

---

## Schnellauswahl

| Wenn du brauchst...                              | Nutze                                       | Gibt zurück (Async-Stream)         | Wichtige Eingaben                   |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Echtzeit-Kurs-Ticks                              | `on_symbol_tick`                            | OnSymbolTickData                   | Liste von Symbolnamen               |
| Benachrichtigungen zu Handelsereignissen         | `on_trade`                                  | OnTradeData                        | *(keine)*                           |
| Detailliertes Transaktions-Audit-Protokoll       | `on_trade_transaction`                      | OnTradeTransactionData             | *(keine)*                           |
| Echtzeit-Gewinn/Verlust-Updates                  | `on_position_profit`                        | OnPositionProfitData               | Intervall (ms), ignore_empty-Flag   |
| Echtzeit-Änderungen der Ticket-Liste             | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Intervall (ms)                  |

---

## ℹ️ Querverweise & Fallstricke

* **Streaming = Async-Generatoren** - Die Methoden geben Async-Generatoren zurück; nutze `async for`, um die Daten zu konsumieren.
* **Abbruch** - Nutze `asyncio.Event` und rufe `event.set()` auf, um Streams sauber zu stoppen.
* **Async-Generatoren, kein `await`** - Streaming-Methoden werden mit `async for` konsumiert, nicht mit einem einfachen `await` aufgerufen.
* **on_symbol_tick** - Hochfrequent, kann viele Updates pro Sekunde erzeugen.
* **on_trade** - Wird bei jedem Handelsereignis ausgelöst (Eröffnen, Schließen, Ändern, Löschen).
* **on_trade_transaction** - Am detailliertesten, enthält alle Transaktionstypen und -zustände.
* **on_position_profit** - Periodische Updates in festgelegten Intervallen (z. B. alle 500 ms).
* **Ressourcenverwaltung** - Beende Streams immer, wenn du fertig bist, um Verbindungen zu schließen und Ressourcen freizugeben.
* **Fehlerbehandlung** - Fehler werden als Exceptions ausgelöst – umschließe den Code mit try/except.
* **Automatische Wiederverbindung** - Alle Streams verbinden sich automatisch neu über `execute_stream_with_reconnect`.

---

## 🟢 Minimale Snippets

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Live-Ticks für EURUSD streamen
async def stream_ticks():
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
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"EURUSD: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

    except KeyboardInterrupt:
        print("Stoppe...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Handelsereignisse überwachen
async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            if event.new_positions:
                print(f"Neue Positionen: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Geschlossene Positionen: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Gewinn/Verlust der Positionen überwachen
async def monitor_pnl():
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            for pos in update.updated_positions:
                print(f"#{pos.ticket} ({pos.position_symbol}): ${pos.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(monitor_pnl())
```

```python
# Positions-Tickets überwachen
async def monitor_tickets():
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
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            print(f"Offene Positionen: {len(update.position_tickets)}")
            print(f"Ausstehende Orders: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Detailliertes Transaktionsprotokoll
async def transaction_log():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction
            print(f"Transaktion: Order #{tx.order_ticket}, "
                  f"Deal #{tx.deal_ticket}, Zustand: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Mehrere Streams mit Abbruch
async def multiple_streams():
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

    async def stop_after(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    async def stream_ticks():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"[TICK] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[TRADE] Ereignis empfangen")

    try:
        # Mehrere Streams gleichzeitig ausführen
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Nach 30 Sekunden alle stoppen
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Abbruch-Event für sauberes Herunterfahren nutzen
async def stream_with_cancellation():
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

    async def handle_keyboard_interrupt():
        """Wait for Ctrl+C and trigger cancellation"""
        try:
            await asyncio.Event().wait()  # Für immer warten
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Task für die Tastatur-Interrupt-Behandlung erstellen
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Stream mit Abbruch-Unterstützung
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nStoppe Stream ordnungsgemäß...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Siehe auch

* **Kontoinformationen:** [account_summary](../1.%20Account_Information/account_summary.md) - aktuellen Kontozustand abrufen
* **Positionen:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - Momentaufnahme der aktuellen Positionen abrufen
* **Symbolinformationen:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - aktuelle Kurs-Momentaufnahme abrufen
