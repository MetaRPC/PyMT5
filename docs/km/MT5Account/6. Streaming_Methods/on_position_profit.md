# Stream ចំណេញ/ខាតទីតាំងភ្លាមៗ

> **ស្នើ៖** ជាវបច្ចុប្បន្នភាពចំណេញ/ខាតភ្លាមៗសម្រាប់ទីតាំងបើក។

**ព័ត៌មាន API៖**

* **Python API៖** `MT5Account.on_position_profit(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.SubscriptionService`
* **និយមន័យ proto៖** `OnPositionProfit` (កំណត់ក្នុង `mt5-term-api-subscriptions.proto`)

### RPC

* **សេវា៖** `mt5_term_api.SubscriptionService`
* **វិធី៖** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **client កម្រិតទាប (បង្កើតរួច)៖** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** Stream បច្ចុប្បន្នភាពចំណេញ/ខាតទីតាំងតាមចន្លោះពេល។
* **ហេតុអ្វីត្រូវការ។** តាមដាន P&L សម្រេច SL និងតាមដានលទ្ធផលគណនី។
* **បច្ចុប្បន្នភាពតាមចន្លោះពេល។** ផ្ញើតាមចន្លោះពេលកំណត់ (ឧ. រៀងរាល់ 500ms)។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បី៖

* តាមដានចំណេញ/ខាតភ្លាមៗសម្រាប់ទីតាំងបើក
* សម្រេច SL និង TP តាមតម្លៃ
* តាមដានលទ្ធផលគណនីភ្លាមៗ
* ដាក់ការដាស់តឿនចំណេញ/ខាត
* សរសេរផ្ទាំង P&L ភ្លាមៗ
* ចាប់ការប្រែប្រួលទីតាំងភ្លាម

---

## 📚 មេរៀន

ពន្យល់ម្តងមួយបន្ទាត់ ព្រមឧទាហរណ៍ មើល៖
**[OnPositionProfit - របៀបដំណើរការ](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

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

**សារស្នើ៖**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | ចន្លោះពេលគិតជាមិល្លីវិនាទី សម្រាប់សួរ server |
| `ignore_empty`       | `bool`                         | រំលងស៊ុមដែលគ្មានការប្រែប្រួល (លំនាំដើម៖ True) |
| `cancellation_event` | `Optional[asyncio.Event]`      | ព្រឹត្តិការណ៍សម្រាប់បោះបង់ stream (ស្រេចចិត្ត) |

---

## ⬆️ លទ្ធផល - async generator

ត្រឡប់ async generator ដែលផ្តល់ object `OnPositionProfitData`។

**វាល `OnPositionProfitData`៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | ប្រភេទបច្ចុប្បន្នភាព |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| ទីតាំងទើបបើក |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| ទីតាំងដែលចំណេញប្រែ |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| ទីតាំងដែលបានបិទ |
| `account_info`                | `OnEventAccountInfo`                   | ព័ត៌មានគណនីបច្ចុប្បន្ន |
| `terminal_instance_guid_id`   | `str`                                  | អត្តសញ្ញាណ instance terminal |

**វាល `OnPositionProfitPositionInfo`៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | លេខរៀងទីតាំងក្នុងបញ្ជី |
| `ticket`          | `uint64` | លេខ ticket ទីតាំង |
| `profit`          | `double` | ចំណេញ/ខាតបច្ចុប្បន្ន |
| `position_symbol` | `string` | symbol ជួញដូរ |

**វាល `OnEventAccountInfo`៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | balance គណនី |
| `equity`          | `double` | equity គណនី |
| `profit`          | `double` | ចំណេញសរុប |
| `margin`          | `double` | margin កំពុងប្រើ |
| `margin_free`     | `double` | margin ទំនេរ |

**enum ប្រភេទទីតាំង (SUB_ENUM_POSITION_TYPE)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | ទីតាំង buy (long) |
| `SUB_POSITION_TYPE_SELL`  | 1     | ទីតាំង sell (short) |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Access enum values
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធី streaming របស់ `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_stream_with_reconnect`។
* **Async generator៖** វិធីនេះត្រឡប់ async generator។ ប្រើ `async for` ដើម្បីទទួលទិន្នន័យ។
* **ចន្លោះពេលសួរ៖** ជ្រើសចន្លោះពេលតាមតម្រូវការ។ ខ្លីជាង មានន័យថាបច្ចុប្បន្នភាពញឹកជាង ប៉ុន្តែបន្ទុកខ្ពស់ជាង។
* **រំលងទទេ៖** ដាក់ `ignore_empty=True` ដើម្បីរំលងបច្ចុប្បន្នភាពពេលគ្មានអ្វីប្រែ (ណែនាំ)។
* **បញ្ជីបី៖** បច្ចុប្បន្នភាពនីមួយៗមាន `new_positions`, `updated_positions` និង `deleted_positions`។
* **ព័ត៌មានគណនី៖** បច្ចុប្បន្នភាពនីមួយៗរួម balance, equity និង margin បច្ចុប្បន្ន។
* **គ្រប់គ្រងធនធាន៖** តែងតែបោះបង់ stream ពេលរួច ដើម្បីដោះធនធាន។

---

## 🔗 ឧទាហរណ៍

### 1) តាមដាន P&L ទីតាំងទាំងអស់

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
        # Poll every 500ms, skip empty updates
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # New positions
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Updated positions (profit changed)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Closed positions
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"Final P&L={pos.profit:.2f}")

            # Account summary
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] Balance={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, Profit={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Stopping stream...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) ផ្ទាំង P&L សរុបភ្លាមៗ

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

    # Track all positions
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Add new positions
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Update existing positions
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Remove closed positions
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Calculate total P&L
            total_profit = sum(profit for _, profit in positions.values())

            # Display dashboard
            print("\033[2J\033[H")  # Clear screen
            print("=" * 60)
            print(f"REAL-TIME P&L DASHBOARD")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Balance:  ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"Margin:   ${acc.margin:,.2f}")
                print(f"Free:     ${acc.free_margin:,.2f}")
                print(f"Profit:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nOpen Positions: {len(positions)}")
            print(f"Total P&L: ${total_profit:,.2f}\n")

            # Show individual positions
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nStopping dashboard...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) បិទស្វ័យប្រវត្តិពេលដល់គោលចំណេញ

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
            # Check updated positions for profit target
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] Profit reached for #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Close position
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Close all
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Success
                        print(f"[SUCCESS] Position #{pos.ticket} closed")
                    else:
                        print(f"[FAILED] Could not close #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nStopping auto TP...")

    finally:
        await account.channel.close()

# Close positions when they reach $100 profit
asyncio.run(auto_take_profit(100.0))
```

### 4) ការពារពេលខាតដល់កម្រិត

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
            # Check for excessive losses
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] Loss limit exceeded for #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Emergency close
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Allow higher slippage for emergency
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] Position #{pos.ticket} closed")
                    else:
                        print(f"[FAILED] Could not close: {result.error.description}")

    except KeyboardInterrupt:
        print("\nStopping loss protection...")

    finally:
        await account.channel.close()

# Close positions when they lose more than $50
asyncio.run(loss_limit_protection(-50.0))
```

### 5) តាមដានស្ថិតិ P&L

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

    # Statistics storage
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

            # Add new positions
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Update statistics
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Mark deleted positions
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Print statistics
        print("\n" + "=" * 70)
        print("P&L STATISTICS REPORT")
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

# Track statistics for 5 minutes
asyncio.run(track_pnl_stats(300))
```

### 6) ដាស់តឿនចំណេញសរុបគណនី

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

                # Check if target reached
                if total_profit >= target and not alerted:
                    print(f"\n[TARGET REACHED]")
                    print(f"Total account profit: ${total_profit:.2f}")
                    print(f"Balance: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Show progress
                progress = (total_profit / target) * 100
                print(f"\rProfit: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% of target)", end="")

    except KeyboardInterrupt:
        print("\nStopping alert...")

    finally:
        await account.channel.close()

# Alert when total profit reaches $500
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 មើលផងដែរ

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - យកព័ត៌មានទីតាំងពេញ (ស្ថានភាពពេលនេះ)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - បិទទីតាំង
* [OnSymbolTick](./on_symbol_tick.md) - Stream បច្ចុប្បន្នភាពតម្លៃ
* [AccountSummary](../1.%20Account_Information/account_summary.md) - យកព័ត៌មានគណនី (ស្ថានភាពពេលនេះ)
