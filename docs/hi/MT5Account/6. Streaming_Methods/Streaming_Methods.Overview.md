# MT5Account - Streaming Methods - परिचय

> यह पेज ticks, trades, profit updates और transaction log के real-time streams का परिचय देता है। Real-time subscription के लिए सही API चुनने हेतु इसका उपयोग करें।

## 📁 इस section में क्या है

### वास्तविक समय के price updates

* **[on_symbol_tick](./on_symbol_tick.md)** - Symbols के ticks का real-time stream।

### trading events

* **[on_trade](./on_trade.md)** - Position/order में बदलाव (खुलना, बंद होना, बदलना)।
* **[on_trade_transaction](./on_trade_transaction.md)** - Transactions का विस्तृत log (पूरा audit trail)।

### Position की निगरानी

* **[on_position_profit](./on_position_profit.md)** - Profit/loss के नियमित updates।
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - Tickets की नियमित lists (हल्का stream)।

---

## 📚 चरण-दर-चरण ट्यूटोरियल

**Note:** Streaming methods async generator पर आधारित APIs हैं। asyncio patterns और event handling के विस्तृत उदाहरणों के लिए संबंधित method का पेज देखें।

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Tick streaming के विस्तृत उदाहरण
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - Trade events की निगरानी के तरीके
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Transactions log करने के उदाहरण
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - P/L की निगरानी के तरीके
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Tickets track करने के उदाहरण

---

## 🧭 आसान शब्दों में

* **on_symbol_tick** -> symbols की **live prices stream** करता है (Bid, Ask और Volume updates)।
* **on_trade** -> **trade events की निगरानी** करता है (position खुलना/बंद होना/बदलना)।
* **on_trade_transaction** -> सभी trading operations का **विस्तृत audit log** देता है।
* **on_position_profit** -> खुली positions के **नियमित P/L updates** देता है।
* **on_positions_and_pending_orders_tickets** -> **नियमित ticket lists** देता है (हल्की निगरानी)।

> आसान नियम: **live prices** के लिए `on_symbol_tick`; **trade notifications** के लिए `on_trade`; **विस्तृत audit** के लिए `on_trade_transaction`; **P/L की निगरानी** के लिए `on_position_profit`।

---

## जल्दी चुनें

| आपकी ज़रूरत                                   | उपयोग करें                                         | वापस करेंs (async stream)             | मुख्य inputs                          |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Real-time price ticks                            | `on_symbol_tick`                            | OnSymbolTickData                   | Symbols के names की list                |
| Trade event notifications                        | `on_trade`                                  | OnTradeData                        | *(कोई नहीं)*                            |
| Transactions का विस्तृत audit log                   | `on_trade_transaction`                      | OnTradeTransactionData             | *(कोई नहीं)*                            |
| Profit/loss के real-time updates                    | `on_position_profit`                        | OnPositionProfitData               | Interval (ms), ignore_empty flag    |
| Ticket list में real-time बदलाव                    | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Interval (ms)                   |

---

## ℹ️ संबंधित जानकारी और ध्यान देने योग्य बातें

* **Streaming = async generators** - Methods async generators लौटाते हैं; data पाने के लिए `async for` का उपयोग करें।
* **Cancellation** - Stream को सही ढंग से रोकने के लिए `asyncio.Event` इस्तेमाल करें और `event.set()` call करें।
* **Async generators (`await` नहीं)** - Streaming methods async generators लौटाते हैं। इन्हें `async for` से consume करें; सामान्य `await` से नहीं।
* **on_symbol_tick** - इसकी frequency अधिक है; हर सेकंड कई updates आ सकते हैं।
* **on_trade** - हर trade event पर trigger होता है (open, close, modify, delete)।
* **on_trade_transaction** - सबसे विस्तृत, includes all transaction types and states.
* **on_position_profit** - तय interval पर updates देता है (जैसे हर 500ms)।
* **Resource management** - Connection बंद करने और resources खाली करने के लिए काम पूरा होने पर stream cancel करें।
* **Error handling** - Errors exception के रूप में आते हैं; error-handling के लिए try/except का उपयोग करें।
* **Automatic reconnection** - सभी streams में `execute_stream_with_reconnect` के ज़रिए built-in reconnection है।

---

## 🟢 छोटे उदाहरण

```python
import asyncio
from MetaRpcMT5 import MT5Account

# EURUSD के live ticks stream करें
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
        print("रोक रहे हैं...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Trade events की निगरानी करें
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
                print(f"नई positions: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"बंद positions: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Position का profit/loss देखें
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
# Position tickets देखें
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
            print(f"खुली positions: {len(update.position_tickets)}")
            print(f"लंबित orders: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Transaction का विस्तृत log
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
                  f"Deal #{tx.deal_ticket}, State: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Cancellation के साथ कई streams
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
            print(f"[TRADE] Event मिला")

    try:
        # कई streams एक साथ चलाएँ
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
# सही ढंग से बंद करने के लिए cancellation event इस्तेमाल करें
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
        """Ctrl+C दबाए जाने तक प्रतीक्षा करें और cancellation शुरू करें।"""
        try:
            await asyncio.Event().wait()  # Wait forever
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Keyboard interrupt को संभालने के लिए task बनाएँ
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Cancellation support के साथ stream करें
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nStream को सही ढंग से रोका जा रहा है...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 यह भी देखें

* **Account की जानकारी:** [account_summary](../1.%20Account_Information/account_summary.md) - Account की मौजूदा स्थिति प्राप्त करें
* **Positions:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - मौजूदा positions का snapshot प्राप्त करें
* **Symbol info:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - मौजूदा price का snapshot प्राप्त करें
