# Positions के real-time profit/loss stream करें

> **Request:** खुली positions के profit/loss के real-time updates पाने के लिए subscribe करें।

**API जानकारी:**

* **Python API:** `MT5Account.on_position_profit(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित है)
* **gRPC सेवा:** `mt5_term_api.SubscriptionService`
* **Proto परिभाषा:** `OnPositionProfit` (defined in `mt5-term-api-subscriptions.proto`)

### RPC

* **सेवा:** `mt5_term_api.SubscriptionService`
* **विधि:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **बनाया गया low-level client:** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 संक्षेप में

* **यह क्या है।** Position के profit/loss updates का नियमित stream।
* **यह क्यों उपयोगी है।** P&L पर नज़र रखें, stop-loss logic लागू करें और account performance track करें।
* **नियमित updates।** Updates sent at specified intervals (e.g., every 500ms).

---

## 🎯 उद्देश्य

इसका उपयोग करें:

* खुली positions का real-time profit/loss देखें
* Dynamic stop-loss और take-profit logic लागू करें
* Account performance real-time में track करें
* Profit/loss alerts सेट करें
* Real-time P&L dashboard बनाएँ
* Position में बदलाव तुरंत पहचानें

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**[OnPositionProfit - कैसे काम करता है](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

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
        Subscribes to real-time profit updates for open positions.

        Yields:
            OnPositionProfitData: Profit update data.
        """
```

**Request संदेश:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 इनपुट

| पैरामीटर            | प्रकार                           | विवरण                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Server से data लेने का interval (milliseconds में)   |
| `ignore_empty`       | `bool`                         | बिना बदलाव वाले frames छोड़ें (default: True)    |
| `cancellation_event` | `Optional[asyncio.Event]`      | Stream रोकने वाला event (optional)          |

---

## ⬆️ आउटपुट - Async Generator

यह एक async generator लौटाता है, जो `OnPositionProfitData` objects देता है.

**OnPositionProfitData के fields:**

| फ़ील्ड                         | प्रकार                                   | विवरण                          |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Update का प्रकार                          |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| नई खुली positions               |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| जिन positions के profit में बदलाव हुआ        |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| बंद positions                     |
| `account_info`                | `OnEventAccountInfo`                   | Account की मौजूदा जानकारी          |
| `terminal_instance_guid_id`   | `str`                                  | Terminal instance की पहचान         |

**OnPositionProfitPositionInfo के fields:**

| फ़ील्ड             | प्रकार     | विवरण                              |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | सूची में position का index               |
| `ticket`          | `uint64` | Position का ticket number                   |
| `profit`          | `double` | मौजूदा profit/loss                      |
| `position_symbol` | `string` | trading symbol                           |

**OnEventAccountInfo के fields:**

| फ़ील्ड             | प्रकार     | विवरण                              |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | account balance                          |
| `equity`          | `double` | account equity                           |
| `profit`          | `double` | कुल profit                             |
| `margin`          | `double` | उपयोग किया गया margin                              |
| `margin_free`     | `double` | उपलब्ध margin                              |

**position का type enum (SUB_ENUM_POSITION_TYPE):**

| Name                      | मान | विवरण                          |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | BUY position (long)                  |
| `SUB_POSITION_TYPE_SELL`  | 1     | SELL position (short)                |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# enum values देखें
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 नोट्स और सुझाव

* **Automatic reconnection:** सभी `MT5Account` streaming methods में अस्थायी gRPC errors से बचाव और `execute_stream_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **Async generator:** यह method async generator लौटाता है; data पाने के लिए `async for` का उपयोग करें।
* **Polling interval:** अपनी ज़रूरत के अनुसार interval चुनें। छोटा interval रखने पर updates ज़्यादा मिलेंगे, लेकिन load भी बढ़ेगा।
* **Ignore empty:** कुछ न बदलने पर updates छोड़ने के लिए `ignore_empty=True` सेट करें (अनुशंसित)।
* **Three lists:** हर update में `new_positions`, `updated_positions` और `deleted_positions` होते हैं।
* **Account की जानकारी:** हर update में account का मौजूदा balance, equity और margin शामिल होता है।
* **Resource management:** काम पूरा होने पर resources खाली करने के लिए stream को हमेशा cancel करें।

---

## 🔗 उपयोग के उदाहरण

### 1) सभी positions का P&L देखें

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
        # हर 500ms पर polling करें और खाली updates छोड़ें
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # नई positions
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] नई position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # अपडेट हुई positions (profit बदला)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # बंद positions
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] position #{pos.ticket} ({pos.position_symbol}): "
                          f"Final P&L={pos.profit:.2f}")

            # Account का सारांश
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] Balance={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, Profit={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Stream रोका जा रहा है...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) कुल P&L का real-time dashboard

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

    # सभी positions track करें
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # नई positions जोड़ें
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # मौजूदा positions अपडेट करें
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # बंद positions हटाएँ
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # कुल P&L की गणना करें
            total_profit = sum(profit for _, profit in positions.values())

            # Dashboard दिखाएँ
            print("\033[2J\033[H")  # स्क्रीन साफ करें
            print("=" * 60)
            print(f"P&L का real-time dashboard")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Balance:  ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"margin:   ${acc.margin:,.2f}")
                print(f"उपलब्ध:     ${acc.free_margin:,.2f}")
                print(f"profit:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nखुली Positions: {len(positions)}")
            print(f"कुल P&L: ${total_profit:,.2f}\n")

            # हर position का विवरण दिखाएँ
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nDashboard बंद किया जा रहा है...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Profit target पर automatic stop-loss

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
            # Profit target के लिए अपडेट हुई positions जाँचें
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] Profit target पूरा हुआ: #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Position बंद करें
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Close all
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Success
                        print(f"[SUCCESS] position #{pos.ticket} बंद हुई")
                    else:
                        print(f"[FAILED] बंद नहीं कर सके #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nAutomatic TP रोक रहे हैं...")

    finally:
        await account.channel.close()

# Profit $100 होने पर positions बंद करें
asyncio.run(auto_take_profit(100.0))
```

### 4) Loss limit सुरक्षा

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
            # बहुत अधिक loss की जाँच करें
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] loss limit पार हुई: #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # आपात स्थिति में position बंद करें
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Allow higher slippage for emergency
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] position #{pos.ticket} बंद हुई")
                    else:
                        print(f"[FAILED] बंद नहीं कर सके: {result.error.description}")

    except KeyboardInterrupt:
        print("\nLoss protection रोक रहे हैं...")

    finally:
        await account.channel.close()

# Loss $50 से अधिक होने पर positions बंद करें
asyncio.run(loss_limit_protection(-50.0))
```

### 5) P&L statistics track करें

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

    # Statistics रखने की जगह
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

            # नई positions जोड़ें
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Statistics अपडेट करें
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # हटाई गई positions को चिह्नित करें
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Statistics दिखाएँ
        print("\n" + "=" * 70)
        print("P&L के आँकड़ों की रिपोर्ट")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\nposition #{ticket} ({s['symbol']}) - {status}")
            print(f"  अधिकतम profit:    ${s['max_profit']:>10,.2f}")
            print(f"  अधिकतम loss:      ${s['max_loss']:>10,.2f}")
            print(f"  बदलाव:       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  अंतिम P&L:     ${s['final_profit']:>10,.2f}")
            else:
                print(f"  मौजूदा P&L:   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# 5 मिनट तक statistics track करें
asyncio.run(track_pnl_stats(300))
```

### 6) Account के कुल profit का alert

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

                # जाँचें कि target पूरा हुआ या नहीं
                if total_profit >= target and not alerted:
                    print(f"\n[TARGET REACHED]")
                    print(f"account का कुल profit: ${total_profit:.2f}")
                    print(f"Balance: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Progress दिखाएँ
                progress = (total_profit / target) * 100
                print(f"\rProfit: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% of target)", end="")

    except KeyboardInterrupt:
        print("\nAlert रोक रहे हैं...")

    finally:
        await account.channel.close()

# कुल profit $500 होने पर alert दें
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 यह भी देखें

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Position का पूरा विवरण (snapshot) प्राप्त करें
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Positions बंद करें
* [OnSymbolTick](./on_symbol_tick.md) - Price updates stream करें
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Account की जानकारी का snapshot प्राप्त करें
