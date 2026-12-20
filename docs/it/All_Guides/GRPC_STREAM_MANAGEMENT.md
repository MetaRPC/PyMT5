# Guida allo streaming gRPC e alla gestione delle iscrizioni

> **Guida completa** per lavorare con le iscrizioni in tempo reale in PyMT5

Questo documento copre:

- ✅ **Come iscriversi correttamente** agli stream di dati di mercato
- ✅ **Come fermare le iscrizioni** senza leak di risorse
- ✅ **Pattern comuni** dal semplice all'avanzato
- ✅ **Architettura** e meccanismi di sicurezza integrati
- ✅ **Risoluzione dei problemi** e best practice

---

## Indice

1. [Quick Start - Iscrizione semplice](#quick-start-simple-subscription)
2. [Metodi di streaming disponibili](#available-streaming-methods)
3. [Pattern completi (Semplice → Avanzato)](#complete-patterns-simple-advanced)
4. [Problema: perché gli stream richiedono gestione](#problem-why-streams-need-management)
5. [Soluzioni e best practice](#solutions-and-best-practices)
6. [Esempi avanzati con gli enum](#advanced-examples-with-enums)
7. [Più stream concorrenti](#multiple-concurrent-streams)
8. [Architettura e sicurezza](#architecture-notes)
9. [Risoluzione dei problemi](#troubleshooting-and-async-task-leaks)

---

## Quick Start - Iscrizione semplice

### 1️⃣ Pattern più semplice (timeout automatico)

**Usa asyncio.wait_for** - si ferma automaticamente allo scadere del tempo:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Setup connection
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Stream for 10 seconds - stops automatically!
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
        print("Stream terminato")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avviso di disconnessione: {e}")

asyncio.run(main())
```

**Quando usarlo:** esempi veloci, test, brevi sessioni di monitoraggio

---

### 2️⃣ Pattern a controllo manuale

**Per il controllo completo** - decidi tu quando fermarti:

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

    # ✅ Create cancellation event
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Prezzo: {tick.bid:.5f}")

    # Start monitoring in background
    monitor_task = asyncio.create_task(monitor_prices())

    # ... do other work ...

    # Stop when needed
    await asyncio.sleep(5)
    cancel_event.set()  # Signal stream to stop
    await asyncio.sleep(0.5)  # Give stream time to cleanup

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Avviso di disconnessione: {e}")

asyncio.run(main())
```

**Quando usarlo:** monitoraggio a lungo termine, servizi in background, applicazioni di produzione

---

## Metodi di streaming disponibili

### MT5Account (stream di basso livello)

Tutti i metodi di streaming restituiscono **generator async** che producono oggetti dati.

| Metodo | Descrizione | Restituisce (generator async) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Tick di prezzo in tempo reale per i simboli | `OnSymbolTickData` |
| `on_trade()` | Eventi di trade (ordini eseguiti, modificati, ecc.) | `OnTradeData` |
| `on_position_profit()` | Aggiornamenti di P&L delle posizioni | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Ticket di ordini/posizioni | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Eventi di transazione di trade di basso livello | `OnTradeTransactionData` |

**Tutti supportano il parametro `cancellation_event` per una fermata controllata!**

**Documentazione:**

- [Streaming Methods Overview](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Esempi:**

- `examples/1_lowlevel/03_streaming_methods.py` - Esempi di streaming di basso livello

- `examples/2_service/05_service_streaming.py` - Esempi di streaming di livello intermedio

---

## Pattern completi (Semplice → Avanzato)

### Pattern 1: esempio veloce (5-10 secondi)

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
        # ✅ Auto-timeout - perfect for testing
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
            print(f"⚠️  Avviso di disconnessione: {e}")

asyncio.run(quick_stream_example())
# Stops after 5 ticks or 10 seconds automatically ✅
```

---

### Pattern 2: streaming limitato dagli eventi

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
                print(f"Max eventi ({max_events}) raggiunto - arresto")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Wait for graceful cleanup
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avviso di disconnessione: {e}")

asyncio.run(event_limited_streaming())
```

---

### Pattern 3: fermata basata su condizione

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
        # ✅ Stop when specific condition is met
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Prezzo: {tick.bid:.5f}")

            # Stop if price crosses threshold
            if tick.bid > 1.10000:
                print("Prezzo target raggiunto!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avviso di disconnessione: {e}")

asyncio.run(condition_based_stop())
```

---

### Pattern 4: servizio in background con controllo manuale

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Start monitoring in background"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Internal monitoring loop"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Process each tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Your logic here...

    async def stop(self):
        """Stop monitoring gracefully"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Give time to cleanup
            await self.task

# Usage:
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

    print("Monitoraggio... Premi Ctrl+C per fermare")
    await asyncio.sleep(30)  # Monitor for 30 seconds

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Avviso di disconnessione: {e}")

asyncio.run(main())
```

---

## Problema: perché gli stream richiedono gestione

Quando lavori con lo streaming gRPC in PyMT5, comprendere il ciclo di vita dello stream è critico:

Le **iscrizioni agli stream** (`on_symbol_tick`, `on_trade`, ecc.) sono **task async attivi con connessioni di rete** che continuano a girare finché non vengono fermati esplicitamente.

---

## Spiegazione del problema

### Cosa succede senza una corretta pulizia

```python
# ❌ BAD: Stream continues running forever
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ PROBLEM: Stream still running in background!
                   # ❌ PROBLEM: gRPC connection not closed!

    # ❌ Stream continues consuming resources
    # ❌ Network connection stays open
    # ❌ Memory gradually accumulates
```

**Risultato:**

- Il task async in background continua a consumare risorse
- Il terminale MT5 continua a inviare aggiornamenti
- **Leak di task async** - i task si accumulano nell'event loop
- La connessione di rete resta aperta
- Più stream abbandonati = **serio leak di risorse**

---

## Soluzioni e best practice

## Soluzione 1: usa sempre cancellation_event ✅

### Pattern 1: crea cancellation_event presto

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ CRITICAL: Create cancellation event
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Pass to stream
        ):
            tick = tick_data.symbol_tick
            print(f"Prezzo: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ CORRECT: Signal to stop
                break

    finally:
        # ✅ CRITICAL: Give stream time to cleanup
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avviso di disconnessione: {e}")

asyncio.run(proper_cancellation())
```

### Pattern 2: timeout con asyncio.wait_for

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
                print(f"Prezzo: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Automatically stops after 30 seconds
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Stream ha raggiunto il timeout")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avviso di disconnessione: {e}")

asyncio.run(timeout_pattern())
```

---

## Soluzione 2: pulisci sempre nel blocco finally ✅

**CRITICO:** disconnetti sempre e aspetta la pulizia dello stream

### ✅ CORRETTO - Pulizia adeguata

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
            # Process data...
            pass

    finally:
        # ✅ CRITICAL: Proper cleanup sequence
        # Step 1: Signal all streams to stop
        cancel_event.set()

        # Step 2: Wait for graceful cleanup (0.5-1.0 seconds)
        await asyncio.sleep(0.5)

        # Step 3: Close gRPC channel
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avviso di disconnessione: {e}")

asyncio.run(proper_cleanup())
```

---

## Errori comuni nello streaming

### ❌ Errore 1: nessun cancellation event

```python
# ❌ WRONG: No way to stop stream gracefully
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # If you want to stop - YOU CAN'T stop gracefully!
```

**Correzione:**
```python
# ✅ CORRECT: Can stop gracefully anytime
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Now can call cancel_event.set() to stop
```

---

### ❌ Errore 2: break senza pulizia

```python
# ❌ WRONG: Break doesn't cleanup resources
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Stream still running!

    # ❌ No cleanup - resources leak!
```

**Correzione:**
```python
# ✅ CORRECT: Proper cleanup in finally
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
        await asyncio.sleep(0.5)  # ✅ Cleanup time
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avviso di disconnessione: {e}")
```

---

### ❌ Errore 3: nessun disconnect

```python
# ❌ WRONG: Channel never closed
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Process...
        pass

    # ❌ Forgot to disconnect - connection leak!
```

**Correzione:**
```python
# ✅ CORRECT: Always disconnect in finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Process...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ CRITICAL: closes the gRPC channel
```

---

## Esempi avanzati con gli enum

### Esempio 1: filtrare gli eventi di trade per tipo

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

    # ✅ Using protobuf enums for filtering
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Monitoraggio delle transazioni di trade (filtrate per tipo)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Filter by transaction type using enums
                if tx.type == ORDER_ADD:
                    print(f"[NUOVO ORDINE] Ticket={tx.order_ticket}, Simbolo={tx.symbol}, "
                          f"Prezzo={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDINE ELIMINATO] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NUOVA OPERAZIONE] Operazione={tx.deal_ticket}, Ordine={tx.order_ticket}, "
                          f"Simbolo={tx.symbol}, Prezzo={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avviso di disconnessione: {e}")

asyncio.run(filter_trade_events())
```

---

### Esempio 2: ordinare e filtrare le posizioni per profitto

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
        print("Monitoraggio delle posizioni (ordinate per profitto)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Collect all updated positions
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Sort by profit (descending - winners first)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] Posizioni totali: {len(positions_sorted)}")
            print(f"{'Simbolo':<10} {'Ticket':<10} {'Profitto':<12} {'Stato':<10}")
            print("-" * 60)

            # ✅ Show top 5 winners and top 5 losers
            for pos in positions_sorted[:5]:  # Top 5 winners
                status = "✅ PROFITTO" if pos.profit > 0 else "❌ PERDITA"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... posizioni centrali omesse ...")

            for pos in positions_sorted[-5:]:  # Top 5 losers
                status = "✅ PROFITTO" if pos.profit > 0 else "❌ PERDITA"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Calculate statistics
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"P&L totale: {total_profit:+.2f} | Vincenti: {winners} | Perdenti: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avviso di disconnessione: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Esempio 3: filtrare gli ordini per state e tipo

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

    # ✅ Define enum values for filtering
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Monitoraggio degli ordini pendenti (filtrati per stato)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Process new orders - filter pending limit orders only
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NUOVO PENDENTE] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Process state changed orders - show only filled or cancelled
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] Ordine #{current.ticket} eseguito: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] Ordine #{current.ticket} annullato: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avviso di disconnessione: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Esempio 4: aggregazione di tick multi-simbolo con ordinamento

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

    # ✅ Track latest tick for each symbol
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Monitoraggio di {len(symbols)} simboli, ordinamento per spread...")
        print("-" * 80)

        update_interval = 5  # Print sorted results every 5 ticks
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Update latest tick for symbol
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Every N ticks, show sorted summary
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Riepilogo tick (ordinato per spread):")
                print("-" * 80)
                print(f"{'Pos':<6} {'Simbolo':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ Calculate spreads and sort
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Sort by spread (ascending - tightest first)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Display sorted results
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # For 4-digit pairs
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Tick totali ricevuti: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avviso di disconnessione: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Più stream concorrenti

### Esempio: eseguire più stream simultaneamente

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

    # ✅ Single cancellation event for ALL streams
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Monitor tick data"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK ERROR] {e}")

    async def stream_trades():
        """Monitor trade events"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Evento ricevuto: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """Monitor position profits"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} posizioni aggiornate")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """Auto-stop after duration"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Arresto automatico dopo {duration} secondi...")
        cancel_event.set()

    try:
        print("Avvio di più stream concorrenti...")
        print("-" * 60)

        # ✅ Run all streams concurrently
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Stop all after 30 seconds
        )

    finally:
        # ✅ Ensure cancellation event is set
        cancel_event.set()

        # ✅ Wait for all streams to cleanup
        await asyncio.sleep(0.5)

        # ✅ Disconnect (closes the channel)
        try:
            await account.disconnect()
            print("[DONE] Tutti gli stream fermati correttamente")
        except Exception as e:
            print(f"⚠️  Avviso di disconnessione: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Note sull'architettura

### Come funziona lo streaming Python in MT5Account

**🔑 Comprensione critica:**

**TUTTI i metodi di streaming** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) usano internamente lo **stesso meccanismo nascosto**: `execute_stream_with_reconnect`.

Ecco perché:
- Il comportamento del while loop si applica a **TUTTE** le operazioni di streaming
- Il meccanismo `cancellation_event` è richiesto per **TUTTI** i metodi di streaming
- Le regole di pulizia delle risorse sono **identiche** per tutte le operazioni di streaming

**Gli utenti non lo vedono direttamente** - quando chiami `account.on_symbol_tick()`, internamente chiama `execute_stream_with_reconnect` che contiene il loop di riconnessione infinito.

**Flusso dei dati:**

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

**Propagazione della cancellazione:**
```
User code → cancellation_event → async generator → gRPC call → Network
```

**Quando imposti cancellation_event:**

1. L'utente chiama `cancel_event.set()` nel proprio codice
2. Il while loop verifica la condizione alla successiva iterazione:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # After .set() → both conditions False → loop STOPS
   ```
3. L'iterazione corrente finisce (async for produce gli ultimi dati)
4. Il blocco `finally` viene eseguito → `stream.cancel()` chiude lo stream gRPC ✅
5. Il loop termina (nessun nuovo stream creato)
6. La connessione di rete si chiude
7. Risorse liberate ✅

**Intuizione chiave:** il while loop verifica `cancellation_event.is_set()` **a ogni iterazione**. Chiamare `.set()` fa uscire il loop dopo che lo stream corrente è terminato.

### Meccanismo di pulizia di MT5Account

⚠️ **Importante:** questo meccanismo è **interno a TUTTI i metodi di streaming**. Quando chiami un qualsiasi metodo di streaming (`on_symbol_tick`, `on_trade`, ecc.), stai in realtà usando `execute_stream_with_reconnect` dietro le quinte.

Il metodo `execute_stream_with_reconnect` ha una logica di riconnessione integrata con pulizia automatica dello stream:

```python
# In MT5Account (real structure)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ CRITICAL: Infinite reconnection loop
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Yield data to user
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Network error → try reconnect
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ ALWAYS closes current gRPC stream

        # Reconnection logic
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Loop continues → creates NEW stream
        else:
            break  # Exit only here
```

**Cosa significa:**

✅ **Cosa fa:**
- Chiude automaticamente lo stream gRPC corrente (nel blocco `finally`)
- Gestisce gli error di rete con riconnessione automatica
- Pulisce le risorse per ogni singolo stream

⚠️ **Cosa NON fa:**
- **Fermare il loop di riconnessione** senza `cancellation_event`
- **Impedire la creazione di nuovi stream**

**Comprensione critica:**

```python
# ❌ WITHOUT cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # No cancellation_event!
    if count >= 10:
        break  # User breaks → current stream closes ✅
                # BUT while loop continues → creates NEW stream ❌
                # → LEAK: orphaned stream keeps running

# ✅ WITH cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Stops while loop ✅
        break               # Current stream closes ✅
                            # → CLEAN: no new streams created
```

**In sintesi:**

- ✅ `stream.cancel()` pulisce lo stream **corrente**
- ❌ **Solo** `cancellation_event.set()` ferma il **while loop di riconnessione**
- 🔑 **Come funziona**: `while cancellation_event is None or not cancellation_event.is_set()` verifica a ogni iterazione
- 🔴 **Senza cancellation_event** → la condizione del while è sempre True → il loop gira per sempre → **LEAK**
- 🔴 **Con cancellation_event ma senza .set()** → la condizione del while resta True → il loop gira per sempre → **LEAK**
- ✅ **Con cancellation_event.set()** → la condizione del while diventa False → il loop si ferma → **PULITO**
- ✅ **DEVI chiamare `disconnect()`** per liberare la connessione gRPC (chiude il channel)

---

## Raccomandazioni

### ✅ COSA FARE:

1. **Usa sempre `cancellation_event`** con i metodi di streaming
2. **Chiama sempre `cancel_event.set()`** prima di uscire
3. **Usa sempre i blocchi `try/finally`** per la pulizia
4. **Aspetta sempre 0.5-1.0 secondi** dopo aver impostato cancellation_event
5. **Disconnetti sempre** nel blocco finally: `await account.disconnect()`
6. **Usa `asyncio.wait_for()`** per i timeout automatici
7. **Usa `asyncio.gather()`** per eseguire più stream in concorrenza

### ❌ COSA NON FARE:

1. **Non avviare mai lo streaming senza cancellation_event**
2. **Non uscire mai dal loop senza impostare cancellation_event**
3. **Non dimenticare mai il blocco finally** con il codice di pulizia
4. **Non saltare mai il periodo di attesa** dopo la cancellazione
5. **Non lasciare mai il channel aperto** dopo lo streaming
6. **Non ignorare mai le eccezioni** degli stream

---

## Risoluzione dei problemi e leak di task async

### Verificare i leak di task

```python
import asyncio

async def check_task_leaks():
    # Before streaming
    before = len(asyncio.all_tasks())
    print(f"Task prima: {before}")

    # Your streaming code here...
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
            print(f"⚠️  Avviso di disconnessione: {e}")

    # After streaming (wait a bit for cleanup)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Task dopo: {after}")
    print(f"Task trapelati: {after - before}")
    # Should be 0-1 if properly cleaned up

asyncio.run(check_task_leaks())
```

### Fare il debug dei task pendenti

```python
import asyncio

async def debug_pending_tasks():
    # Get all tasks
    tasks = asyncio.all_tasks()

    print(f"Task pendenti totali: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Completato: {task.done()}")
        if not task.done():
            print(f"  ⚠️  ANCORA IN ESECUZIONE!")
        print()
```

### Pattern di leak comuni

1. **Non usare cancellation_event:**
   ```python
   # ❌ Leak: stream never stops
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Forgot cancellation_event parameter
       pass
   ```

2. **Non impostare cancellation_event:**
   ```python
   # ❌ Leak: stream keeps running after break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Forgot cancel_event.set()
   ```

3. **Non chiudere il channel:**
   ```python
   # ❌ Leak: connection stays open
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Forgot await account.disconnect()
   ```

---

## Vedi anche

* **[Streaming Methods Overview](../MT5Account/MT5Account.Master.Overview.md)** - Documentazione completa dei metodi di streaming
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - Riferimento dello streaming dei tick
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - Riferimento degli eventi di trade
* **[Python asyncio documentation](https://docs.python.org/3/library/asyncio.html)** - Guida ufficiale di asyncio
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - Guida ufficiale di gRPC Python

---

**Ricorda:** gli stream sono strumenti potenti per i dati di mercato in tempo reale, ma richiedono una corretta gestione del ciclo di vita. Padroneggia cancellation_event, pulisci sempre nei blocchi finally, e il tuo codice di streaming sarà robusto e privo di leak. Buono streaming! 🚀
