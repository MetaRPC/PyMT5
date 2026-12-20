# MT5Account - វិធី Streaming - ទិដ្ឋភាពទូទៅ

> Stream ភ្លាមៗ៖ tick, ការជួញដូរ, បច្ចុប្បន្នភាពចំណេញ, កំណត់ហេតុប្រតិបត្តិការ។ ប្រើទំព័រនេះដើម្បីជ្រើស API ត្រឹមត្រូវសម្រាប់ការជាវទិន្នន័យភ្លាមៗ។

## 📁 អ្វីដែលមាននៅទីនេះ

### បច្ចុប្បន្នភាពតម្លៃភ្លាមៗ

* **[on_symbol_tick](./on_symbol_tick.md)** - stream tick ភ្លាមៗសម្រាប់ symbol។

### ព្រឹត្តិការណ៍ជួញដូរ

* **[on_trade](./on_trade.md)** - ការប្រែប្រួលទីតាំង/order (បើក, បិទ, កែ)។
* **[on_trade_transaction](./on_trade_transaction.md)** - កំណត់ហេតុប្រតិបត្តិការលម្អិត (ត្រួតពិនិត្យពេញ)។

### តាមដានទីតាំង

* **[on_position_profit](./on_position_profit.md)** - បច្ចុប្បន្នភាពចំណេញ/ខាតតាមចន្លោះពេល។
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - បញ្ជី ticket តាមចន្លោះពេល (ស្រាល)។

---

## 📚 មេរៀនជាជំហាន

**កំណត់សម្គាល់៖** វិធី streaming ជា API ផ្អែកលើ async generator។ មើលទំព័រវិធីនីមួយៗសម្រាប់ឧទាហរណ៍លម្អិតនៃលំនាំ asyncio និងការដោះស្រាយព្រឹត្តិការណ៍។

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - ឧទាហរណ៍ stream tick លម្អិត
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - លំនាំតាមដានព្រឹត្តិការណ៍ជួញដូរ
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - ឧទាហរណ៍កត់ត្រាប្រតិបត្តិការ
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - លំនាំតាមដាន P/L
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - ឧទាហរណ៍តាមដាន ticket

---

## 🧭 ភាសាសាមញ្ញ

* **on_symbol_tick** -> **stream តម្លៃផ្ទាល់** សម្រាប់ symbol (បច្ចុប្បន្នភាព bid, ask, volume)។
* **on_trade** -> **តាមដានព្រឹត្តិការណ៍ជួញដូរ** (ទីតាំងបើក/បិទ/កែ)។
* **on_trade_transaction** -> **កំណត់ហេតុត្រួតពិនិត្យលម្អិត** នៃប្រតិបត្តិការជួញដូរទាំងអស់។
* **on_position_profit** -> **បច្ចុប្បន្នភាព P/L តាមចន្លោះពេល** សម្រាប់ទីតាំងបើក។
* **on_positions_and_pending_orders_tickets** -> **បញ្ជី ticket តាមចន្លោះពេល** (តាមដានស្រាល)។

> គោលការណ៍៖ ត្រូវការ **តម្លៃផ្ទាល់** -> `on_symbol_tick`។ ត្រូវការ **ការជូនដំណឹងជួញដូរ** -> `on_trade`។ ត្រូវការ **ត្រួតពិនិត្យលម្អិត** -> `on_trade_transaction`។ ត្រូវការ **តាមដាន P/L** -> `on_position_profit`។

---

## ជ្រើសរហ័ស

| បើអ្នកត្រូវការ... | ប្រើ | ត្រឡប់ (stream async) | បញ្ចូលសំខាន់ |
| --- | --- | --- | --- |
| tick តម្លៃភ្លាមៗ | `on_symbol_tick` | OnSymbolTickData | បញ្ជីឈ្មោះ symbol |
| ការជូនដំណឹងព្រឹត្តិការណ៍ជួញដូរ | `on_trade` | OnTradeData | *(គ្មាន)* |
| កំណត់ហេតុត្រួតពិនិត្យប្រតិបត្តិការលម្អិត | `on_trade_transaction` | OnTradeTransactionData | *(គ្មាន)* |
| បច្ចុប្បន្នភាពចំណេញ/ខាតភ្លាមៗ | `on_position_profit` | OnPositionProfitData | ចន្លោះពេល (ms), ទង់ ignore_empty |
| ការប្រែប្រួលបញ្ជី ticket ភ្លាមៗ | `on_positions_and_pending_orders_tickets` | OnPositionsAndPendingOrdersTicketsData | ចន្លោះពេល (ms) |

---

## ℹ️ យោង និងចំណុចប្រុងប្រយ័ត្ន

* **Streaming = async generator** - វិធីត្រឡប់ async generator។ ប្រើ `async for` ដើម្បីទទួលទិន្នន័យ។
* **ការបោះបង់** - ប្រើ `asyncio.Event` ហើយហៅ `event.set()` ដើម្បីបញ្ឈប់ stream ដោយរលូន។
* **Async generator (មិនមែន `await`)** - វិធី streaming ត្រឡប់ async generator ហើយទទួលដោយ `async for` មិនមែនហៅដោយ `await` សាមញ្ញ។
* **on_symbol_tick** - ប្រេកង់ខ្ពស់ អាចបង្កើតបច្ចុប្បន្នភាពច្រើនក្នុងមួយវិនាទី។
* **on_trade** - កើតឡើងរាល់ព្រឹត្តិការណ៍ជួញដូរ (បើក, បិទ, កែ, លុប)។
* **on_trade_transaction** - លម្អិតបំផុត រួមប្រភេទ និងស្ថានភាពប្រតិបត្តិការទាំងអស់។
* **on_position_profit** - បច្ចុប្បន្នភាពតាមចន្លោះពេលកំណត់ (ឧ. រៀងរាល់ 500ms)។
* **គ្រប់គ្រងធនធាន** - តែងតែបោះបង់ stream ពេលរួច ដើម្បីបិទការតភ្ជាប់ និងដោះធនធាន។
* **ដោះស្រាយកំហុស** - កំហុសត្រូវបានលើកជា exception។ រុំក្នុង try/except ដើម្បីដោះស្រាយកំហុស។
* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ** - stream ទាំងអស់មានការភ្ជាប់ឡើងវិញក្នុង `execute_stream_with_reconnect`។

---

## 🟢 កូដខ្លី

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

## 📚 មើលផងដែរ

* **ព័ត៌មានគណនី៖** [account_summary](../1.%20Account_Information/account_summary.md) - យកស្ថានភាពគណនីបច្ចុប្បន្ន
* **ទីតាំង៖** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - យកស្ថានភាពទីតាំងពេលនេះ
* **ព័ត៌មាន symbol៖** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - យកតម្លៃពេលនេះ
