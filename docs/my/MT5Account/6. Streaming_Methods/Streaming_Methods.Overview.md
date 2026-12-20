# MT5Account - stream မက်သဒ် - အကျဉ်းချုပ်

> ချက်ချင်း ရောက်လာတဲ့ stream: tick၊ အရောင်းအဝယ်၊ အမြတ် အပ်ဒိတ်၊ transaction မှတ်တမ်း။ ချက်ချင်း ရောက်လာတဲ့ စာရင်းသွင်းမှု အတွက် API မှန် ရွေးဖို့ ဒီ စာမျက်နှာ ကို သုံးပါ။

## 📁 ဒီမှာ ဘာရှိလဲ

### ချက်ချင်း ရောက်လာတဲ့ ဈေး အပ်ဒိတ်

* **[on_symbol_tick](./on_symbol_tick.md)** - symbol တွေ အတွက် ချက်ချင်း ရောက်လာတဲ့ tick stream။

### အရောင်းအဝယ် ဖြစ်ရပ်

* **[on_trade](./on_trade.md)** - position/order ပြောင်းလဲမှု (ဖွင့်၊ ပိတ်၊ ပြင်)။
* **[on_trade_transaction](./on_trade_transaction.md)** - အသေးစိတ် transaction မှတ်တမ်း (စစ်ဆေး မှတ်တမ်း အပြည့်)။

### position စောင့်ကြည့်

* **[on_position_profit](./on_position_profit.md)** - အချိန်ပိုင်း အမြတ်/အရှုံး အပ်ဒိတ်။
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - အချိန်ပိုင်း ticket စာရင်း (ပေါ့တယ်)။

---

## 📚 အဆင့်လိုက် သင်ခန်းစာ

**မှတ်ချက်:** stream မက်သဒ် တွေ က async generator အခြေပြု API ဖြစ်တယ်။ asyncio ပုံစံ နဲ့ ဖြစ်ရပ် ကိုင်တွယ်ပုံ အသေးစိတ် အတွက် မက်သဒ် စာမျက်နှာ တစ်ခုချင်း ကြည့်ပါ။

* **[on_symbol_tick](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - tick stream ဥပမာ အသေးစိတ်
* **[on_trade](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_trade_HOW.md)** - အရောင်းအဝယ် ဖြစ်ရပ် စောင့်ကြည့် ပုံစံ
* **[on_trade_transaction](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - transaction မှတ်တမ်း ဥပမာ
* **[on_position_profit](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_position_profit_HOW.md)** - အမြတ်/အရှုံး စောင့်ကြည့် ပုံစံ
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - ticket ခြေရာခံ ဥပမာ

---

## 🧭 ရိုးရိုး ရှင်းပြချက်

* **on_symbol_tick** -> symbol တွေ အတွက် **ချက်ချင်း ရောက်လာတဲ့ ဈေး** stream (bid, ask, volume အပ်ဒိတ်)။
* **on_trade** -> **အရောင်းအဝယ် ဖြစ်ရပ်** စောင့်ကြည့် (position ဖွင့်/ပိတ်/ပြင်)။
* **on_trade_transaction** -> အရောင်းအဝယ် လုပ်ဆောင်ချက် အားလုံး ရဲ့ **အသေးစိတ် စစ်ဆေး မှတ်တမ်း**။
* **on_position_profit** -> ဖွင့်ထားတဲ့ position အတွက် **အချိန်ပိုင်း အမြတ်/အရှုံး အပ်ဒိတ်**။
* **on_positions_and_pending_orders_tickets** -> **အချိန်ပိုင်း ticket စာရင်း** (ပေါ့တဲ့ စောင့်ကြည့်မှု)။

> မှတ်ထားရန်: **ချက်ချင်း ရောက်လာတဲ့ ဈေး** လိုရင် `on_symbol_tick`၊ **အရောင်းအဝယ် အကြောင်းကြား** လိုရင် `on_trade`၊ **အသေးစိတ် စစ်ဆေး မှတ်တမ်း** လိုရင် `on_trade_transaction`၊ **အမြတ်/အရှုံး စောင့်ကြည့်** လိုရင် `on_position_profit`။

---

## အမြန် ရွေး

| လိုချင်တာ | သုံးရန် | ပြန်လာတာ (async stream) | အဓိက ထည့်သွင်းချက် |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| ချက်ချင်း ရောက်လာတဲ့ ဈေး tick | `on_symbol_tick` | OnSymbolTickData | symbol အမည် စာရင်း |
| အရောင်းအဝယ် ဖြစ်ရပ် အကြောင်းကြား | `on_trade` | OnTradeData | *(မရှိ)* |
| အသေးစိတ် transaction စစ်ဆေး မှတ်တမ်း | `on_trade_transaction` | OnTradeTransactionData | *(မရှိ)* |
| ချက်ချင်း ရောက်လာတဲ့ အမြတ်/အရှုံး အပ်ဒိတ် | `on_position_profit` | OnPositionProfitData | ကြားအချိန် (ms), ignore_empty အလံ |
| ချက်ချင်း ရောက်လာတဲ့ ticket စာရင်း ပြောင်းလဲမှု | `on_positions_and_pending_orders_tickets` | OnPositionsAndPendingOrdersTicketsData | ကြားအချိန် (ms) |

---

## ℹ️ ဆက်စပ် အချက် နဲ့ သတိထားရန်

* **stream = async generator** - မက်သဒ် က async generator ပြန်တယ်။ ဒေတာ ဖတ်ဖို့ `async for` သုံးပါ။
* **ပယ်ဖျက်** - `asyncio.Event` သုံးပြီး `event.set()` ခေါ်ရင် stream ကို သေသေချာချာ ရပ်နိုင်တယ်။
* **async generator (`await` မဟုတ်)** - stream မက်သဒ် က async generator ပြန်တယ်။ `async for` နဲ့ ဖတ်တယ်။ `await` တစ်ခုတည်း နဲ့ မခေါ်ရ။
* **on_symbol_tick** - ကြိမ်နှုန်း မြင့်တယ်။ တစ်စက္ကန့် မှာ အပ်ဒိတ် အများအပြား ထွက်နိုင်တယ်။
* **on_trade** - အရောင်းအဝယ် ဖြစ်ရပ် တိုင်း (ဖွင့်၊ ပိတ်၊ ပြင်၊ ဖျက်) မှာ ခေါ်တယ်။
* **on_trade_transaction** - အသေးစိတ် အဆုံး။ transaction အမျိုးအစား နဲ့ အခြေအနေ အားလုံး ပါတယ်။
* **on_position_profit** - သတ်မှတ် ကြားအချိန် မှာ အပ်ဒိတ် (ဥပမာ 500ms တိုင်း)။
* **အရင်းအမြစ်** - လုပ်ပြီးရင် ချိတ်ဆက်မှု ပိတ်ပြီး အရင်းအမြစ် လွှတ်ဖို့ stream ကို အမြဲ ပယ်ဖျက်ပါ။
* **အမှား ကိုင်တွယ်** - အမှား က exception အနေနဲ့ တက်တယ်။ try/except နဲ့ ကိုင်ပါ။
* **အလိုအလျောက် ပြန်ချိတ်** - stream အားလုံး မှာ `execute_stream_with_reconnect` နဲ့ ပြန်ချိတ် ပါတယ်။

---

## 🟢 အတိုဆုံး ကုဒ်

```python
import asyncio
from MetaRpcMT5 import MT5Account

# EURUSD tick ကို ချက်ချင်း stream လုပ်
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
        print("ရပ်နေတယ်...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# အရောင်းအဝယ် ဖြစ်ရပ် စောင့်ကြည့်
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
                print(f"position အသစ်: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"ပိတ်ပြီးသား position: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# position အမြတ်/အရှုံး စောင့်ကြည့်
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
# position ticket စောင့်ကြည့်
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
            print(f"ဖွင့်ထားတဲ့ position: {len(update.position_tickets)}")
            print(f"pending order: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# transaction မှတ်တမ်း အသေးစိတ်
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
                  f"deal #{tx.deal_ticket}, အခြေအနေ: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# ပယ်ဖျက် ပါတဲ့ stream အများ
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
            print(f"[TRADE] event ရောက်လာတယ်")

    try:
        # stream အများ ကို တစ်ပြိုင်တည်း ခေါ်
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # စက္ကန့် 30 ကြာရင် အားလုံး ရပ်
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# ချောချောမောမော ရပ်ဖို့ ပယ်ဖျက် event သုံး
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
        """Ctrl+C ကို စောင့်ပြီး ပယ်ဖျက်မှု စတယ်။"""
        try:
            await asyncio.Event().wait()  # အမြဲ စောင့်
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # ကီးဘုတ် ဖြတ်တောက်မှု ကိုင်ဖို့ task ဆောက်
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # ပယ်ဖျက် လို့ရတဲ့ stream
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nstream ကို ညင်သာစွာ ရပ်နေတယ်...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* **အကောင့် အချက်:** [account_summary](../1.%20Account_Information/account_summary.md) - လက်ရှိ အကောင့် အခြေအနေ ယူ
* **position:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - လက်ရှိ position အခြေအနေ ယူ
* **symbol အချက်:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - လက်ရှိ ဈေး အခြေအနေ ယူ
