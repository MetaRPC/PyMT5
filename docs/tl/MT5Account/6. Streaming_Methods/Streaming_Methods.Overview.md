# MT5Account - Mga Streaming Method - Pangkalahatang-ideya

> Real-time na stream: tick, trade, update ng tubo, transaction log. Gamitin ang page na ito para pumili ng tamang API para sa real-time subscription.

## 📁 Ano ang matatagpuan dito

### Real-time na update ng presyo

* **[on_symbol_tick](./on_symbol_tick.md)** - real-time na tick stream para sa simbolo.

### Mga trade event

* **[on_trade](./on_trade.md)** - pagbabago sa posisyon/order (nabuksan, naisara, nabago).
* **[on_trade_transaction](./on_trade_transaction.md)** - detalyadong transaction log (kumpletong audit trail).

### Pagmo-monitor ng posisyon

* **[on_position_profit](./on_position_profit.md)** - periodikong update ng tubo/lugi.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - periodikong listahan ng ticket (magaan).

---

## 📚 Mga tutorial hakbang-hakbang

**Tandaan:** Ang mga streaming method ay async generator-based API. Tingnan ang bawat page ng method para sa detalyadong halimbawa ng asyncio pattern at event handling.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Detalyadong halimbawa ng tick streaming
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - Mga pattern ng pagmo-monitor ng trade event
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Mga halimbawa ng transaction logging
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - Mga pattern ng P/L monitoring
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Mga halimbawa ng ticket tracking

---

## 🧭 Sa madaling salita

* **on_symbol_tick** -> **mag-stream ng live na presyo** para sa simbolo (update ng bid, ask, volume).
* **on_trade** -> **subaybayan ang trade event** (posisyon na nabuksan/naisara/nabago).
* **on_trade_transaction** -> **detalyadong audit log** ng lahat ng trading operation.
* **on_position_profit** -> **periodikong update ng P/L** para sa bukas na posisyon.
* **on_positions_and_pending_orders_tickets** -> **periodikong listahan ng ticket** (magaan na monitoring).

> Praktikal na alituntunin: kailangan ng **live na presyo** -> `on_symbol_tick`; kailangan ng **trade notification** -> `on_trade`; kailangan ng **detalyadong audit** -> `on_trade_transaction`; kailangan ng **P/L monitoring** -> `on_position_profit`.

---

## Mabilisang pagpili

| Kung kailangan mo...                                   | Gamitin                                     | Nagbabalik (async stream)             | Pangunahing input                          |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Real-time price ticks                            | `on_symbol_tick`                            | OnSymbolTickData                   | List of symbol names                |
| Trade event notifications                        | `on_trade`                                  | OnTradeData                        | *(none)*                            |
| Detailed transaction audit log                   | `on_trade_transaction`                      | OnTradeTransactionData             | *(none)*                            |
| Real-time profit/loss updates                    | `on_position_profit`                        | OnPositionProfitData               | Interval (ms), ignore_empty flag    |
| Real-time ticket list changes                    | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Interval (ms)                   |

---

## ℹ️ Mga cross-ref at babalang dapat malaman

* **Streaming = async generator** — Nagbabalik ang mga method ng async generator; gamitin ang `async for` para kumonsumo ng data.
* **Pagkansela** — Gumamit ng `asyncio.Event` at tawagin ang `event.set()` para mapahinto nang maayos ang stream.
* **Async generator (hindi `await`)** — Ang streaming method ay nagbabalik ng async generator at kinokonsumo gamit ang `async for`, hindi tinatawag gamit ang plain na `await`.
* **on_symbol_tick** — Mataas ang frequency; maraming update bawat segundo ang posible.
* **on_trade** — Na-trigger sa bawat trade event (bukas, sara, modify, delete).
* **on_trade_transaction** — Pinakadetalyado; kasama ang lahat ng uri at estado ng transaction.
* **on_position_profit** — Periodikong update sa tinukoy na interval (hal., tuwing 500ms).
* **Pamamahala ng resource** — Laging kanselahin ang stream pagkatapos para isara ang koneksyon at magpalaya ng resource.
* **Error handling** — Nag-raise ang error bilang exception — ibalot sa try/except kung kailangan.
* **Awtomatikong reconnect** — May built-in reconnect ang lahat ng stream sa pamamagitan ng `execute_stream_with_reconnect`.

---

## 🟢 Maikling snippet

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Stream live ticks for EURUSD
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
# Monitor trade events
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
# Monitor position profit/loss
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
# Monitor position tickets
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
# Detailed transaction log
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
# Multiple streams with cancellation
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
# Using cancellation event for graceful shutdown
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

## 📚 Tingnan din

* **Account info:** [account_summary](../1.%20Account_Information/account_summary.md) - get current account state
* **Positions:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - get current positions snapshot
* **Symbol info:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - get current price snapshot
