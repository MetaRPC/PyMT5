# 串流部位與掛單的 Ticket

> **請求：** 訂閱部位與掛單 ticket ID 的定期更新。

**API 資訊：**

* **Python API：** `MT5Account.on_positions_and_pending_orders_tickets(...)`（定義於 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC service：** `mt5_term_api.SubscriptionService`
* **Proto 定義：** `OnPositionsAndPendingOrdersTickets`（定義於 `mt5-term-api-subscriptions.proto`）

### RPC

* **Service：** `mt5_term_api.SubscriptionService`
* **Method：** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **低階 client（自動產生）：** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 只講重點

* **它是什麼。** 未平倉部位與掛單 ticket ID 的定期串流。
* **為什麼需要它。** 輕量地監控部位/訂單，無須完整資料即可偵測異動。
* **定期更新。** 以指定間隔送出快照（例如每 1000ms）。

---

## 🎯 用途

用它來：

* 監控部位與訂單數量的變化
* 偵測何時有新部位開倉（出現新的 ticket）
* 偵測何時有部位平倉（ticket 消失）
* 當你只需要 ticket ID 時，作為 `on_trade` 的輕量替代方案
* 追蹤 ticket 的生命週期，而無須取得完整部位資料
* 建置高效率的異動偵測系統


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_positions_and_pending_orders_tickets(
        self,
        interval_ms: int,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        訂閱部位與掛單 ticket ID 的更新。

        Yields:
            OnPositionsAndPendingOrdersTicketsData: ticket 快照。
        """
```

**Request message：**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 輸入

| 參數                  | 型別                           | 說明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | 輪詢間隔（毫秒）                               |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用來取消串流的事件（選填）                      |

---

## ⬆️ 輸出 - Async Generator

回傳一個 async generator，產生 `OnPositionsAndPendingOrdersTicketsData` 物件。

**OnPositionsAndPendingOrdersTicketsData 欄位：**

| 欄位                           | 型別                          | 說明                                 |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | 未平倉部位 ticket ID 清單            |
| `pending_order_tickets`       | `repeated uint64`             | 掛單 ticket ID 清單                  |
| `server_time`                 | `google.protobuf.Timestamp`   | 伺服器時間戳                         |
| `terminal_instance_guid_id`   | `str`                         | 終端機實例識別碼                     |


---

## 📚 教學

如需逐行說明與範例，請參閱：
**[OnPositionsAndPendingOrdersTickets - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 注意事項與訣竅

* **自動重連：** 所有 `MT5Account` 串流方法皆透過 `execute_stream_with_reconnect` 內建自動重連機制，可防範暫時性的 gRPC error。
* **Async generator：** 本方法回傳 async generator - 使用 `async for` 來消費資料。
* **定期快照：** 每次更新都是完整快照（而非增量異動）。
* **輕量：** 只回傳 ticket ID - 當你不需要完整部位/訂單資料時使用。
* **異動偵測：** 比較各次更新之間的 ticket 清單，以偵測新增/平倉的部位。
* **輪詢間隔：** 依需求選擇間隔 - 越短 = 更新越頻繁。
* **資源高效：** 比 `on_trade` 或 `on_position_profit` 輕量許多。

---

## 🔗 使用範例

### 1) 監控 ticket 異動

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

    prev_positions = set()
    prev_orders = set()

    try:
        # 每秒輪詢一次
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # 偵測新部位
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] 部位: {new_positions}")

            # 偵測已平倉的部位
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] 部位: {closed_positions}")

            # 偵測新掛單
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] 訂單: {new_orders}")

            # 偵測被移除的掛單
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] 訂單: {removed_orders}")

            # 顯示目前狀態
            print(f"[STATUS] 部位: {len(current_positions)}, "
                  f"訂單: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("停止監控中...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) 部位數量變化時警示

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def alert_on_position_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_count = 0

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            current_count = len(update.position_tickets)

            # 變化時警示
            if current_count > prev_count:
                print(f"\n[ALERT] 有 {current_count - prev_count} 個部位已開倉")
                print(f"   總部位數: {current_count}")
                print(f"   Ticket: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] 有 {prev_count - current_count} 個部位已平倉")
                print(f"   剩餘部位數: {current_count}")
                print(f"   Ticket: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\n停止警示中...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) 追蹤部位/訂單統計

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_ticket_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'max_positions': 0,
        'max_orders': 0,
        'total_opened': 0,
        'total_closed': 0,
        'updates': 0,
    }

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # 更新最大數量
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # 計算開倉/平倉數
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # 印出統計資料
        print("\n" + "=" * 60)
        print("TICKET 統計報告")
        print("=" * 60)
        print(f"持續時間:          {duration_seconds} 秒")
        print(f"收到的更新數:      {stats['updates']}")
        print(f"最大部位數:        {stats['max_positions']}")
        print(f"最大訂單數:        {stats['max_orders']}")
        print(f"總開倉數:          {stats['total_opened']}")
        print(f"總平倉數:          {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# 追蹤 5 分鐘
asyncio.run(track_ticket_statistics(300))
```

### 4) 部位數量限制器

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def position_count_limiter(max_positions=5):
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
            interval_ms=500
        ):
            position_count = len(update.position_tickets)

            if position_count >= max_positions:
                print(f"\n[WARNING] 已達部位上限！")
                print(f"   目前部位數: {position_count}/{max_positions}")
                print(f"   Ticket: {list(update.position_tickets)}")
                print(f"   [BLOCK] 應封鎖新部位\n")
            else:
                available = max_positions - position_count
                print(f"[OK] 部位: {position_count}/{max_positions} "
                      f"(尚有 {available} 個名額)")

    except KeyboardInterrupt:
        print("\n停止限制器中...")

    finally:
        await account.channel.close()

# 當有 5 個或以上部位開倉時警示
asyncio.run(position_count_limiter(5))
```

### 5) 將 ticket 異動記錄到檔案

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        with open('ticket_changes.log', 'w') as logfile:
            logfile.write("Timestamp,Event,Ticket\n")

            async for update in account.on_positions_and_pending_orders_tickets(
                interval_ms=1000
            ):
                timestamp = datetime.now().isoformat()
                current_positions = set(update.position_tickets)
                current_orders = set(update.pending_order_tickets)

                # 記錄新部位
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] 部位已開倉: {ticket}")

                # 記錄已平倉的部位
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] 部位已平倉: {ticket}")

                # 記錄新訂單
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] 訂單已建立: {ticket}")

                # 記錄被移除的訂單
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] 訂單已移除: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\n停止記錄器中...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) 輕量部位監控儀表板

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def position_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    start_time = datetime.now()

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            # 清除畫面
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"部位監控儀表板")
            print("=" * 70)
            print(f"執行時間:    {runtime}")
            print(f"伺服器時間:  {server_time}")
            print(f"最後更新:    {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\n未平倉部位: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (無)")

            print(f"\n掛單: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (無)")

            print("\n" + "=" * 70)
            print("按 Ctrl+C 停止")

    except KeyboardInterrupt:
        print("\n\n停止儀表板中...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 另請參閱

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - 取得 ticket 快照（單次）
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - 取得完整部位資料（單次）
* [OnTrade](./on_trade.md) - 串流詳細的交易事件
* [OnPositionProfit](./on_position_profit.md) - 串流部位獲利更新
