# MT5Account - Streaming முறைகள் - மேலோட்டம்

> விலை tick-கள், வர்த்தக நிகழ்வுகள், லாப மாற்றங்கள், பரிவர்த்தனைப் பதிவுகள் ஆகியவற்றை உடனுக்குடன் பெறலாம். எந்தத் தரவுக்கு எந்தச் சந்தாவைப் பயன்படுத்துவது என்பதை இங்கே பார்க்கலாம்.

## 📁 இந்தப் பிரிவில் உள்ளவை

### நிகழ்நேர விலைப் புதுப்பிப்புகள்

* **[on_symbol_tick](./on_symbol_tick.md)** - symbol-களுக்கான நிகழ்நேர tick stream.

### வர்த்தக நிகழ்வுகள்

* **[on_trade](./on_trade.md)** - position/order மாற்றங்கள் (திறத்தல், மூடுதல், மாற்றுதல்).
* **[on_trade_transaction](./on_trade_transaction.md)** - விரிவான transaction பதிவு (முழுமையான audit trail).

### Position கண்காணிப்பு

* **[on_position_profit](./on_position_profit.md)** - குறிப்பிட்ட இடைவெளியில் profit/loss புதுப்பிப்புகள்.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - ticket பட்டியல்களை அவ்வப்போது பெறுதல் (குறைந்த resource பயன்பாடு).

---

## 📚 படிப்படியான வழிகாட்டிகள்

**குறிப்பு:** ஸ்ட்ரீமிங் செயல்முறைகள் async generator-களை வழங்குகின்றன. `asyncio` மூலம் அவற்றைப் படித்து, வரும் நிகழ்வுகளைக் கையாளும் எடுத்துக்காட்டுகளை அந்தந்தச் செயல்முறைப் பக்கத்தில் காணலாம்.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - tick stream-க்கான விரிவான எடுத்துக்காட்டுகள்
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - trade event-களைக் கண்காணிக்கும் முறைகள்
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - transaction பதிவு எடுத்துக்காட்டுகள்
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - P/L கண்காணிப்பு முறைகள்
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - ticket கண்காணிப்பு எடுத்துக்காட்டுகள்

---

## 🧭 எளிய விளக்கம்

* **on_symbol_tick** -> symbol-களின் நேரடி விலைகளை stream செய்யும் (Bid, Ask, volume புதுப்பிப்புகள்).
* **on_trade** -> trade event-களைக் கண்காணிக்கும் (position திறக்கப்பட்டது/மூடப்பட்டது/மாற்றப்பட்டது).
* **on_trade_transaction** -> அனைத்து வர்த்தகச் செயல்பாடுகளின் விரிவான audit பதிவை வழங்கும்.
* **on_position_profit** -> திறந்திருக்கும் position-களுக்கான P/L புதுப்பிப்புகளை குறிப்பிட்ட இடைவெளியில் வழங்கும்.
* **on_positions_and_pending_orders_tickets** -> ticket பட்டியல்களை அவ்வப்போது வழங்கும் (குறைந்த resource பயன்பாட்டுடன் கண்காணித்தல்).

> எளிய வழிகாட்டி: நேரடி விலைகள் தேவைப்பட்டால் `on_symbol_tick`; trade அறிவிப்புகள் தேவைப்பட்டால் `on_trade`; விரிவான audit தேவைப்பட்டால் `on_trade_transaction`; P/L கண்காணிப்பு தேவைப்பட்டால் `on_position_profit` பயன்படுத்தவும்.

---

## தேவைக்கேற்ற method-ஐத் தேர்வு செய்தல்

| உங்களுக்குத் தேவைப்படுவது...                      | பயன்படுத்தவும்                                 | கிடைக்கும் முடிவு (async stream)   | முக்கிய உள்ளீடுகள்                  |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| நிகழ்நேர விலை tick-கள்                          | `on_symbol_tick`                            | OnSymbolTickData                   | symbol பெயர்களின் பட்டியல்          |
| trade event அறிவிப்புகள்                         | `on_trade`                                  | OnTradeData                        | *(இல்லை)*                           |
| விரிவான transaction audit பதிவு                 | `on_trade_transaction`                      | OnTradeTransactionData             | *(இல்லை)*                           |
| நிகழ்நேர profit/loss புதுப்பிப்புகள்             | `on_position_profit`                        | OnPositionProfitData               | இடைவெளி (ms), ignore_empty flag    |
| ticket பட்டியலின் நிகழ்நேர மாற்றங்கள்           | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | இடைவெளி (ms)                    |

---

## ℹ️ தொடர்புடைய குறிப்புகள் மற்றும் கவனிக்க வேண்டியவை

* **Streaming = async generator-கள்** - method-கள் async generator-களை வழங்கும்; data-ஐப் பெற `async for` பயன்படுத்தவும்.
* **நிறுத்துதல்** - stream-களை முறையாக நிறுத்த `asyncio.Event` பயன்படுத்தி `event.set()` அழைக்கவும்.
* **Async generator-கள் (`await` அல்ல)** - Streaming method-கள் async generator-களை வழங்கும்; அவற்றை `async for` மூலம் பயன்படுத்த வேண்டும், சாதாரண `await` மூலம் அல்ல.
* **on_symbol_tick** - அதிக frequency-இல் இயங்கும்; ஒவ்வொரு விநாடியும் பல update-களை வழங்கலாம்.
* **on_trade** - ஒவ்வொரு trade event-இலும் (திறத்தல், மூடுதல், மாற்றுதல், நீக்குதல்) trigger ஆகும்.
* **on_trade_transaction** - மிக விரிவானது; அனைத்து transaction வகைகளையும் state-களையும் கொண்டுள்ளது.
* **on_position_profit** - குறிப்பிடப்பட்ட இடைவெளியில் புதுப்பிப்புகளை வழங்கும் (எ.கா., ஒவ்வொரு 500ms-க்கும்).
* **Resource management** - connection-களை மூடி resource-களை விடுவிக்க, stream பயன்பாட்டை முடித்ததும் cancel செய்யவும்.
* **பிழைகளைக் கையாளுதல்** — பிழை ஏற்பட்டால் exception எழும். அதை `try/except` மூலம் கையாளுங்கள்.
* **தானியங்கி reconnect** - எல்லா stream-களிலும் `execute_stream_with_reconnect` மூலம் reconnect வசதி உள்ளது.

---

## 🟢 சுருக்கமான code எடுத்துக்காட்டுகள்

```python
import asyncio
from MetaRpcMT5 import MT5Account

# EURUSD நேரடி tick-களை stream செய்தல்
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
        print("நிறுத்தப்படுகிறது...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# trade event-களைக் கண்காணித்தல்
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
                print(f"புதிய position-கள்: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"மூடப்பட்ட position-கள்: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# position profit/loss-ஐக் கண்காணித்தல்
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
# position ticket-களைக் கண்காணித்தல்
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
            print(f"திறந்திருக்கும் position-கள்: {len(update.position_tickets)}")
            print(f"pending order-கள்: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# விரிவான transaction பதிவு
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
# cancel செய்யக்கூடிய பல stream-கள்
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
            print(f"[விலை மாற்றம்] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[TRADE] event பெறப்பட்டது")

    try:
        # பல stream-களை ஒரே நேரத்தில் இயக்குதல்
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # 30 வினாடிகளுக்குப் பிறகு அனைத்தையும் நிறுத்தவும்
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# முறையாக நிறுத்த cancellation event-ஐப் பயன்படுத்துதல்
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
        """Ctrl+C அழுத்தப்படும் வரை காத்திருந்து cancellation-ஐத் தொடங்கவும்"""
        try:
            await asyncio.Event().wait()  # கால வரம்பின்றிக் காத்திருக்கவும்
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # keyboard interrupt-ஐ கையாள task உருவாக்குதல்
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # cancel செய்யும் வசதியுடன் stream செய்தல்
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nstream முறையாக நிறுத்தப்படுகிறது...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 தொடர்புடைய பக்கங்கள்

* **Account info:** [account_summary](../1.%20Account_Information/account_summary.md) - கணக்கின் தற்போதைய state-ஐப் பெறுதல்
* **Positions:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - தற்போதைய position snapshot-ஐப் பெறுதல்
* **Symbol info:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - தற்போதைய விலை snapshot-ஐப் பெறுதல்
