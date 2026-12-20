# MT5Account - স্ট্রিমিং method - সংক্ষিপ্ত বিবরণ

> রিয়েল-টাইম stream-এ tick, trade, profit update ও transaction log পাওয়া যায়। রিয়েল-টাইম subscription-এর জন্য উপযুক্ত API বেছে নিতে এই পৃষ্ঠা ব্যবহার করুন।

## 📁 এই বিভাগে যা রয়েছে

### রিয়েল-টাইম মূল্য আপডেট

* **[on_symbol_tick](./on_symbol_tick.md)** - symbol-গুলোর রিয়েল-টাইম tick stream।

### ট্রেডিং event

* **[on_trade](./on_trade.md)** - position ও order-এ পরিবর্তন (খোলা, বন্ধ বা পরিবর্তিত)।
* **[on_trade_transaction](./on_trade_transaction.md)** - বিস্তারিত transaction log (সম্পূর্ণ audit trail)।

### position পর্যবেক্ষণ

* **[on_position_profit](./on_position_profit.md)** - profit/loss-এর নির্দিষ্ট বিরতিতে আসা update।
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - ticket-এর পর্যায়ক্রমিক তালিকা (কম data ব্যবহার করে)।

---

## 📚 ধাপে ধাপে tutorial

**নোট:** Streaming method-গুলো async generator-ভিত্তিক API। asyncio pattern এবং event handling-এর বিস্তারিত উদাহরণের জন্য প্রতিটি method-এর পৃষ্ঠা দেখুন।

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - tick streaming-এর বিস্তারিত উদাহরণ
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - trade event পর্যবেক্ষণের pattern
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - transaction log তৈরির উদাহরণ
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - P/L পর্যবেক্ষণের pattern
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - ticket tracking-এর উদাহরণ

---

## 🧭 সহজ ভাষায়

* **on_symbol_tick** -> symbol-এর live price stream করুন (Bid, Ask ও volume update)।
* **on_trade** -> trade event পর্যবেক্ষণ করুন (position খোলা, বন্ধ বা পরিবর্তিত হয়েছে কি না)।
* **on_trade_transaction** -> সব trading operation-এর বিস্তারিত audit log পান।
* **on_position_profit** -> খোলা position-এর P/L update নির্দিষ্ট বিরতিতে পান।
* **on_positions_and_pending_orders_tickets** -> ticket-এর তালিকা নির্দিষ্ট বিরতিতে পান (কম data ব্যবহার করে পর্যবেক্ষণ)।

> সহজ নিয়ম: **live price** দরকার হলে `on_symbol_tick`; **trade notification** দরকার হলে `on_trade`; বিস্তারিত **audit** দরকার হলে `on_trade_transaction`; P/L পর্যবেক্ষণ করতে `on_position_profit` ব্যবহার করুন।

---

## প্রয়োজন অনুযায়ী method বেছে নিন

| আপনার কী দরকার | ব্যবহার করুন | যা দেয় (async stream) | প্রধান input |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| রিয়েল-টাইম price tick | `on_symbol_tick` | OnSymbolTickData | symbol-এর নামের তালিকা |
| trade event notification | `on_trade` | OnTradeData | *(কিছু নেই)* |
| transaction-এর বিস্তারিত audit log | `on_trade_transaction` | OnTradeTransactionData | *(কিছু নেই)* |
| রিয়েল-টাইম profit/loss update | `on_position_profit` | OnPositionProfitData | interval (ms), `ignore_empty` flag |
| ticket-এর তালিকায় রিয়েল-টাইম পরিবর্তন | `on_positions_and_pending_orders_tickets` | OnPositionsAndPendingOrdersTicketsData | interval (ms) |

---

## ℹ️ সম্পর্কিত তথ্য ও সতর্কতা

* **Streaming = async generator** - method-গুলো async generator ফেরত দেয়; data নিতে `async for` ব্যবহার করুন।
* **বাতিল করা** - stream সুন্দরভাবে থামাতে `asyncio.Event` ব্যবহার করে `event.set()` কল করুন।
* **Async generator (`await` নয়)** - streaming method async generator ফেরত দেয়। এগুলো `async for` দিয়ে ব্যবহার করতে হয়; সরাসরি `await` করা যায় না।
* **on_symbol_tick** - update-এর হার বেশি; প্রতি সেকেন্ডে অনেক update আসতে পারে।
* **on_trade** - প্রতিটি trade event-এ update আসে (open, close, modify, delete)।
* **on_trade_transaction** - সবচেয়ে বিস্তারিত stream; সব ধরনের transaction ও state অন্তর্ভুক্ত থাকে।
* **on_position_profit** - নির্দিষ্ট interval-এ update আসে (যেমন, প্রতি 500ms-এ)।
* **Resource management** - কাজ শেষে connection বন্ধ ও resource মুক্ত করতে stream বাতিল করুন।
* **Error handling** - error exception হিসেবে আসে; error সামলাতে try/except ব্যবহার করুন।
* **স্বয়ংক্রিয় পুনঃসংযোগ** - সব stream-এ `execute_stream_with_reconnect` দিয়ে built-in reconnection আছে।

---

## 🟢 সংক্ষিপ্ত code উদাহরণ

```python
import asyncio
from MetaRpcMT5 import MT5Account

# EURUSD-এর live tick stream করুন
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
        print("স্ট্রিম থামানো হচ্ছে...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# trade event পর্যবেক্ষণ করুন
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
                print(f"নতুন position: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"বন্ধ হওয়া position: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# position-এর profit/loss পর্যবেক্ষণ করুন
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
# position ticket পর্যবেক্ষণ করুন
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
            print(f"খোলা position: {len(update.position_tickets)}")
            print(f"pending order: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# transaction-এর বিস্তারিত log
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
            print(f"transaction: order #{tx.order_ticket}, "
                  f"deal #{tx.deal_ticket}, state: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# cancellation-সহ একাধিক stream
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
            print(f"[TRADE] event এসেছে")

    try:
        # একাধিক stream একসঙ্গে চালান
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
# cancellation event দিয়ে stream সুন্দরভাবে বন্ধ করুন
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
        """Ctrl+C-এর জন্য অপেক্ষা করে cancellation শুরু করুন"""
        try:
            await asyncio.Event().wait()  # Wait forever
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # keyboard interrupt সামলানোর task তৈরি করুন
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # cancellation সুবিধাসহ stream চালান
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nস্ট্রিম সুন্দরভাবে বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 আরও দেখুন

* **অ্যাকাউন্টের তথ্য:** [account_summary](../1.%20Account_Information/account_summary.md) - বর্তমান account state দেখুন
* **position:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - বর্তমান position-এর snapshot পান
* **symbol-এর তথ্য:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - বর্তমান price snapshot পান
