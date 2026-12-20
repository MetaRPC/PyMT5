# position profit/loss-ஐ நிகழ்நேரத்தில் stream செய்தல்

> திறந்த வர்த்தக நிலைகளின் லாபம் அல்லது இழப்பு மாறும்போது புதுப்பிப்புகளை உடனுக்குடன் பெறலாம்.

**API தகவல்:**

* **Python API:** `MT5Account.on_position_profit(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.SubscriptionService`
* **Protobuf வரையறை:** `OnPositionProfit` (`mt5-term-api-subscriptions.proto`-இல் வரையறுக்கப்பட்டுள்ளது)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Method:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Low-level client (தானாக உருவாக்கப்பட்டது):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 முக்கியமானவை மட்டும்

* **இது என்ன?** திறந்த வர்த்தக நிலைகளின் லாபம் அல்லது இழப்பைக் குறிப்பிட்ட இடைவெளியில் புதுப்பித்துத் தருகிறது.
* **எதற்கு?** P&L-ஐக் கண்காணிக்கவும், stop-loss logic-ஐச் செயல்படுத்தவும், கணக்கின் செயல்திறனைப் பின்தொடரவும்.
* **குறிப்பிட்ட இடைவெளிப் புதுப்பிப்புகள்:** நிர்ணயிக்கப்பட்ட இடைவெளியில் update-கள் அனுப்பப்படும் (எ.கா., ஒவ்வொரு 500ms-க்கும்).

---

## 🎯 பயன்பாடு

இந்த method மூலம்:

* திறந்திருக்கும் position-களின் profit/loss-ஐ நிகழ்நேரத்தில் கண்காணித்தல்
* dynamic stop-loss மற்றும் take-profit logic-ஐச் செயல்படுத்துதல்
* கணக்கின் செயல்திறனை நிகழ்நேரத்தில் பின்தொடர்தல்
* profit/loss எச்சரிக்கைகளை அமைத்தல்
* நிகழ்நேர P&L dashboard-களை உருவாக்குதல்
* position மாற்றங்களை உடனடியாகக் கண்டறிதல்

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியையும் விளக்கும் எடுத்துக்காட்டுகளுக்கு இந்த வழிகாட்டியைப் பார்க்கவும்:
**[OnPositionProfit - செயல்படும் விதம்](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        திறந்த positions-இன் profit updates-க்கு real time-இல் subscribe செய்கிறது.

        வழங்கும் மதிப்பு:
            OnPositionProfitData: Profit update data.
        """
```

**Request செய்தி:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // server-ஐ poll செய்யும் இடைவெளி (மில்லி விநாடிகளில்)
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 உள்ளீடு

| அளவுரு            | வகை                           | விளக்கம்                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | server-ஐ poll செய்வதற்கான இடைவெளி (மில்லி விநாடிகளில்)   |
| `ignore_empty`       | `bool`                         | மாற்றமில்லாத frame-களைத் தவிர்க்கவும் (இயல்புநிலை: True)    |
| `cancellation_event` | `Optional[asyncio.Event]`      | தரவோடையை நிறுத்தும் நிகழ்வு (விருப்பம்)          |

---

## ⬆️ வெளியீடு - Async Generator

`OnPositionProfitData` object-களை வழங்கும் async generator-ஐத் திருப்புகிறது.

**OnPositionProfitData புலங்கள்:**

| புலம்                         | வகை                                   | விளக்கம்                          |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | புதுப்பிப்பு வகை                          |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| புதிதாகத் திறக்கப்பட்ட position-கள்               |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| profit மாறிய position-கள்        |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| மூடப்பட்ட position-கள்                     |
| `account_info`                | `OnEventAccountInfo`                   | கணக்கின் தற்போதைய தகவல்          |
| `terminal_instance_guid_id`   | `str`                                  | terminal instance அடையாளம்         |

**OnPositionProfitPositionInfo புலங்கள்:**

| புலம்             | வகை     | விளக்கம்                              |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | பட்டியலில் உள்ள position index               |
| `ticket`          | `uint64` | position ticket எண்                   |
| `profit`          | `double` | தற்போதைய profit/loss                      |
| `position_symbol` | `string` | வர்த்தக symbol                           |

**OnEventAccountInfo புலங்கள்:**

| புலம்             | வகை     | விளக்கம்                              |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | கணக்கின் balance                          |
| `equity`          | `double` | கணக்கின் equity                           |
| `profit`          | `double` | மொத்த profit                             |
| `margin`          | `double` | பயன்படுத்திய margin                              |
| `margin_free`     | `double` | மீதமுள்ள free margin                              |

**வர்த்தக நிலை வகை (`SUB_ENUM_POSITION_TYPE`):**

| பெயர்                      | மதிப்பு | விளக்கம்                          |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | வாங்கிய வர்த்தக நிலை (long)                  |
| `SUB_POSITION_TYPE_SELL`  | 1     | விற்ற வர்த்தக நிலை (short)                |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# enum மதிப்புகளை அணுகுதல்
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழையால் தரவோடை துண்டிக்கப்பட்டால், `MT5Account` ஸ்ட்ரீமிங் செயல்முறைகள் `execute_stream_with_reconnect` மூலம் மீண்டும் இணைக்க முயலும்.
* **Async generator:** இந்த method async generator-ஐ வழங்கும்; data-ஐப் பெற `async for` பயன்படுத்தவும்.
* **Polling interval:** தேவைக்கேற்ப interval-ஐத் தேர்ந்தெடுக்கவும்; குறுகிய interval-இல் புதுப்பிப்புகள் அதிகமாக வரும், ஆனால் load-மும் அதிகரிக்கும்.
* **காலியான update-களைத் தவிர்த்தல்:** மாற்றம் இல்லாதபோது update-களைத் தவிர்க்க `ignore_empty=True` அமைக்கவும் (பரிந்துரைக்கப்படுகிறது).
* **மூன்று பட்டியல்கள்:** ஒவ்வொரு update-லும் `new_positions`, `updated_positions`, `deleted_positions` இருக்கும்.
* **கணக்குத் தகவல்:** ஒவ்வொரு update-லும் தற்போதைய account balance, equity, margin இருக்கும்.
* **Resource management:** resource-களை விடுவிக்க முடித்ததும் stream-களை cancel செய்யவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) எல்லா position-களின் P&L-ஐக் கண்காணித்தல்

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # ஒவ்வொரு 500ms-க்கும் poll செய்து, காலியான update-களைத் தவிர்த்தல்
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # புதிய position-கள்
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # புதுப்பிக்கப்பட்ட position-கள் (profit மாறியது)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # மூடப்பட்ட position-கள்
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[மூடப்பட்டது] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"Final P&L={pos.profit:.2f}")

            # கணக்குச் சுருக்கம்
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] Balance={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, Profit={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("stream நிறுத்தப்படுகிறது...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) நிகழ்நேர மொத்த P&L dashboard

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # எல்லா position-களையும் பின்தொடர்தல்
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # புதிய position-களைச் சேர்த்தல்
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # ஏற்கனவே உள்ள position-களைப் புதுப்பித்தல்
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # மூடப்பட்ட position-களை நீக்குதல்
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # மொத்த P&L-ஐக் கணக்கிடுதல்
            total_profit = sum(profit for _, profit in positions.values())

            # dashboard-ஐக் காட்டுதல்
            print("\033[2J\033[H")  # திரையைத் துடைத்தல்
            print("=" * 60)
            print(f"நிகழ்நேர P&L DASHBOARD")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"கணக்கு balance:  ${acc.balance:,.2f}")
                print(f"கணக்கு equity:   ${acc.equity:,.2f}")
                print(f"பயன்படுத்திய margin:   ${acc.margin:,.2f}")
                print(f"மீதமுள்ள margin:     ${acc.free_margin:,.2f}")
                print(f"லாபம்:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nதிறந்திருக்கும் position-கள்: {len(positions)}")
            print(f"மொத்த P&L: ${total_profit:,.2f}\n")

            # ஒவ்வொரு position-ஐயும் காட்டுதல்
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\ndashboard நிறுத்தப்படுகிறது...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) profit இலக்கை எட்டும்போது தானியங்கி stop-loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
            # profit இலக்குக்காகப் புதுப்பிக்கப்பட்ட position-களைச் சரிபார்த்தல்
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] profit இலக்கை எட்டியது: #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # position-ஐ மூடுதல்
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # அனைத்தையும் மூடவும்
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Success
                        print(f"[வெற்றி] Position #{pos.ticket} மூடப்பட்டது")
                    else:
                        print(f"[தோல்வி] மூட முடியவில்லை: #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nதானியங்கி TP நிறுத்தப்படுகிறது...")

    finally:
        await account.channel.close()

# profit $100-ஐ எட்டும்போது position-ஐ மூடுதல்
asyncio.run(auto_take_profit(100.0))
```

### 4) நட்ட வரம்புப் பாதுகாப்பு

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
            # அதிக நட்டம் உள்ளதா எனச் சரிபார்த்தல்
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[எச்சரிக்கை] நட்ட வரம்பு மீறப்பட்டது: #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # அவசரமாக மூடுதல்
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # அவசர நிலையில் அதிக slippage-ஐ அனுமதிக்கவும்
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] Position #{pos.ticket} மூடப்பட்டது")
                    else:
                        print(f"[தோல்வி] மூட முடியவில்லை: {result.error.description}")

    except KeyboardInterrupt:
        print("\nநட்டப் பாதுகாப்பு நிறுத்தப்படுகிறது...")

    finally:
        await account.channel.close()

# நட்டம் $50-ஐத் தாண்டும்போது position-ஐ மூடுதல்
asyncio.run(loss_limit_protection(-50.0))
```

### 5) P&L புள்ளிவிவரக் கண்காணிப்பு

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # புள்ளிவிவரச் சேமிப்பு
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # புதிய position-களைச் சேர்த்தல்
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # புள்ளிவிவரங்களைப் புதுப்பித்தல்
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # நீக்கப்பட்ட position-களைக் குறித்தல்
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # புள்ளிவிவரங்களை அச்சிடுதல்
        print("\n" + "=" * 70)
        print("P&L புள்ளிவிவர அறிக்கை")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\nPosition #{ticket} ({s['symbol']}) - {status}")
            print(f"  Max profit:    ${s['max_profit']:>10,.2f}")
            print(f"  Max loss:      ${s['max_loss']:>10,.2f}")
            print(f"  Updates:       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  Final P&L:     ${s['final_profit']:>10,.2f}")
            else:
                print(f"  Current P&L:   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# 5 நிமிடங்களுக்கு புள்ளிவிவரங்களைக் கண்காணித்தல்
asyncio.run(track_pnl_stats(300))
```

### 6) மொத்த account profit எச்சரிக்கை

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # இலக்கை எட்டியுள்ளதா எனச் சரிபார்த்தல்
                if total_profit >= target and not alerted:
                    print(f"\n[TARGET REACHED]")
                    print(f"கணக்கின் மொத்த லாபம்: ${total_profit:.2f}")
                    print(f"இருப்பு: ${update.account_info.balance:.2f}")
                    print(f"கணக்கின் நிகர மதிப்பு: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # முன்னேற்றத்தைக் காட்டுதல்
                progress = (total_profit / target) * 100
                print(f"\rProfit: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% of target)", end="")

    except KeyboardInterrupt:
        print("\nஎச்சரிக்கை சேவை நிறுத்தப்படுகிறது...")

    finally:
        await account.channel.close()

# மொத்த profit $500-ஐ எட்டும்போது எச்சரித்தல்
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 தொடர்புடைய பக்கங்கள்

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - position விவரங்களின் முழு snapshot-ஐப் பெறுதல்
* [OrderClose](../5.%20Trading_Operations/order_close.md) - position-களை மூடுதல்
* [OnSymbolTick](./on_symbol_tick.md) - விலைப் புதுப்பிப்புகளை stream செய்தல்
* [AccountSummary](../1.%20Account_Information/account_summary.md) - கணக்குத் தகவலின் snapshot-ஐப் பெறுதல்
