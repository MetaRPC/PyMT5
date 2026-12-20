# MT5Account – streamelő metódusok – áttekintés

> Valós idejű adatfolyamok: tick-ek, kereskedési események, P/L frissítések, tranzakciónapló. Ezen az oldalon válaszd ki a megfelelő feliratkozási API-t.

## 📁 Mi található itt

### Valós idejű árfolyam

* **[on_symbol_tick](./on_symbol_tick.md)** – szimbólumok tick streamje.

### Kereskedési események

* **[on_trade](./on_trade.md)** – pozíció/megbízás változások (nyitás, zárás, módosítás).
* **[on_trade_transaction](./on_trade_transaction.md)** – részletes tranzakciónapló (teljes audit).

### Pozíciófigyelés

* **[on_position_profit](./on_position_profit.md)** – időszakos profit/veszteség frissítések.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** – időszakos ticket listák (könnyű súlyú).

---

## 📚 Lépésről lépésre oktatóanyagok

**Megjegyzés:** A stream metódusok aszinkron generátorok. Az asyncio minták és eseménykezelés részletei az egyes metódusoldalakon.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** – tick streamelési példák
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** – kereskedési eseményfigyelési minták
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** – tranzakciónaplózási példák
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** – P/L monitorozási minták
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** – ticket követési példák

---

## 🧭 Röviden

* **on_symbol_tick** → **élő árak** streamelése (bid, ask, volumen).
* **on_trade** → **kereskedési események** figyelése (pozíció nyitva/zárva/módosítva).
* **on_trade_transaction** → **részletes auditnapló** minden kereskedési műveletről.
* **on_position_profit** → **időszakos P/L** nyitott pozíciókhoz.
* **on_positions_and_pending_orders_tickets** → **időszakos ticket listák** (könnyű monitorozás).

> Ökölszabály: **élő ár** → `on_symbol_tick`; **kereskedési értesítések** → `on_trade`; **részletes audit** → `on_trade_transaction`; **P/L figyelés** → `on_position_profit`.

---

## Gyors választó

| Ha erre van szükséged…                    | Metódus                                   | Kimenet (async stream)                 | Fő bemenet                          |
| ---------------------------------------- | ----------------------------------------- | -------------------------------------- | ----------------------------------- |
| Valós idejű tick-ek                      | `on_symbol_tick`                          | OnSymbolTickData                       | Szimbólumnevek listája              |
| Kereskedési esemény értesítések          | `on_trade`                                | OnTradeData                            | *(nincs)*                           |
| Részletes tranzakciós auditnapló         | `on_trade_transaction`                    | OnTradeTransactionData                 | *(nincs)*                           |
| Valós idejű profit/veszteség             | `on_position_profit`                      | OnPositionProfitData                   | Intervallum (ms), ignore_empty      |
| Ticket lista változások                  | `on_positions_and_pending_orders_tickets` | OnPositionsAndPendingOrdersTicketsData | Intervallum (ms)                    |

---

## ℹ️ Kapcsolódó linkek és buktatók

* **Streaming = async generátor** – a metódusok async generátort adnak vissza; `async for`-ral olvasd.
* **Megszakítás** – `asyncio.Event` és `event.set()` a stream szabályos leállításához.
* **Ne sima `await`** – stream metódusoknál `async for` kell, nem egyetlen `await`.
* **on_symbol_tick** – magas frekvencia, másodpercenként sok frissítés.
* **on_trade** – minden kereskedési eseménynél (nyitás, zárás, módosítás, törlés).
* **on_trade_transaction** – legrészletesebb; minden tranzakciótípus és állapot.
* **on_position_profit** – megadott intervallumon (pl. 500 ms).
* **Erőforrás-kezelés** – stream végén mindig szakítsd meg a kapcsolatot.
* **Hibakezelés** – kivételek keletkezhetnek; használj try/except blokkot.
* **Automatikus újracsatlakozás** – `execute_stream_with_reconnect` minden streamnél.

---

## 🟢 Minimal snippets

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Élő tick-ek EURUSD-re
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
        print("Stopping...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Kereskedési események figyelése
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
                print(f"New positions: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Closed positions: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Pozíció P/L figyelése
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
# Pozícióticketek figyelése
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
            print(f"Open positions: {len(update.position_tickets)}")
            print(f"Pending orders: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Részletes tranzakciónapló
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
            print(f"Transaction: Order #{tx.order_ticket}, "
                  f"Deal #{tx.deal_ticket}, State: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Több stream megszakítással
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
            print(f"[TRADE] Event received")

    try:
        # Run multiple streams concurrently
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Stop all after 30 seconds
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Megszakítási esemény szabályos leállításhoz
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
            await asyncio.Event().wait()  # Wait forever
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Create task for keyboard interrupt handling
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Stream with cancellation support
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nGracefully stopping stream...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Lásd még

* **Számla:** [account_summary](../1.%20Account_Information/account_summary.md) – aktuális számlaállapot
* **Pozíciók:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) – pozíciók pillanatképe
* **Szimbólum:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) – árak pillanatképe
