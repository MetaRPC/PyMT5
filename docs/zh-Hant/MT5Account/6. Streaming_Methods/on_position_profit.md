# 串流即時部位獲利/虧損

> **請求：** 訂閱未平倉部位的即時獲利/虧損更新。

**API 資訊：**

* **Python API：** `MT5Account.on_position_profit(...)`（定義於 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC service：** `mt5_term_api.SubscriptionService`
* **Proto 定義：** `OnPositionProfit`（定義於 `mt5-term-api-subscriptions.proto`）

### RPC

* **Service：** `mt5_term_api.SubscriptionService`
* **Method：** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **低階 client（自動產生）：** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 只講重點

* **它是什麼。** 部位獲利/虧損更新的定期串流。
* **為什麼需要它。** 監控 P&L、實作停損邏輯、追蹤帳戶績效。
* **定期更新。** 以指定間隔送出更新（例如每 500ms）。

---

## 🎯 用途

用它來：

* 監控未平倉部位的即時獲利/虧損
* 實作動態停損與停利邏輯
* 即時追蹤帳戶績效
* 設定獲利/虧損警示
* 建置即時 P&L 儀表板
* 立即偵測部位異動

---

## 📚 教學

如需逐行說明與範例，請參閱：
**[OnPositionProfit - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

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
        訂閱未平倉部位的即時獲利更新。

        Yields:
            OnPositionProfitData: 獲利更新資料。
        """
```

**Request message：**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 輸入

| 參數                  | 型別                           | 說明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | 輪詢伺服器的間隔（毫秒）                        |
| `ignore_empty`       | `bool`                         | 跳過沒有異動的 frame（預設：True）             |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用來取消串流的事件（選填）                      |

---

## ⬆️ 輸出 - Async Generator

回傳一個 async generator，產生 `OnPositionProfitData` 物件。

**OnPositionProfitData 欄位：**

| 欄位                           | 型別                                   | 說明                                 |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | 更新類型                             |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| 新開的部位                           |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| 獲利有異動的部位                     |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| 已平倉的部位                         |
| `account_info`                | `OnEventAccountInfo`                   | 目前帳戶資訊                         |
| `terminal_instance_guid_id`   | `str`                                  | 終端機實例識別碼                     |

**OnPositionProfitPositionInfo 欄位：**

| 欄位              | 型別     | 說明                                     |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | 清單中的部位索引                         |
| `ticket`          | `uint64` | 部位 ticket 編號                         |
| `profit`          | `double` | 目前獲利/虧損                            |
| `position_symbol` | `string` | 交易商品                                 |

**OnEventAccountInfo 欄位：**

| 欄位              | 型別     | 說明                                     |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | 帳戶餘額                                 |
| `equity`          | `double` | 帳戶 Equity                              |
| `profit`          | `double` | 總獲利                                   |
| `margin`          | `double` | 已用保證金                               |
| `margin_free`     | `double` | 可用保證金                               |

**部位類型列舉 (SUB_ENUM_POSITION_TYPE)：**

| 名稱                      | 值    | 說明                                 |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Buy 部位（多單）                     |
| `SUB_POSITION_TYPE_SELL`  | 1     | Sell 部位（空單）                    |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# 存取列舉值
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 注意事項與訣竅

* **自動重連：** 所有 `MT5Account` 串流方法皆透過 `execute_stream_with_reconnect` 內建自動重連機制，可防範暫時性的 gRPC error。
* **Async generator：** 本方法回傳 async generator - 使用 `async for` 來消費資料。
* **輪詢間隔：** 依需求選擇間隔 - 間隔越短 = 更新越頻繁但負載越高。
* **忽略空值：** 設定 `ignore_empty=True` 可在無異動時跳過更新（建議）。
* **三個清單：** 每次更新包含 `new_positions`、`updated_positions` 與 `deleted_positions`。
* **帳戶資訊：** 每次更新皆包含目前帳戶餘額、Equity 與保證金。
* **資源管理：** 用完後務必取消串流以釋放資源。

---

## 🔗 使用範例

### 1) 監控所有部位的 P&L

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
        # 每 500ms 輪詢一次，跳過空的更新
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # 新部位
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] 部位 #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # 已更新的部位（獲利有異動）
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] 部位 #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # 已平倉的部位
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] 部位 #{pos.ticket} ({pos.position_symbol}): "
                          f"最終 P&L={pos.profit:.2f}")

            # 帳戶摘要
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] 餘額={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, 獲利={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("停止串流中...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) 即時總 P&L 儀表板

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

    # 追蹤所有部位
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # 加入新部位
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # 更新既有部位
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # 移除已平倉的部位
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # 計算總 P&L
            total_profit = sum(profit for _, profit in positions.values())

            # 顯示儀表板
            print("\033[2J\033[H")  # 清除畫面
            print("=" * 60)
            print(f"即時 P&L 儀表板")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"餘額:    ${acc.balance:,.2f}")
                print(f"Equity:  ${acc.equity:,.2f}")
                print(f"保證金:  ${acc.margin:,.2f}")
                print(f"可用:    ${acc.free_margin:,.2f}")
                print(f"獲利:    ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\n未平倉部位: {len(positions)}")
            print(f"總 P&L: ${total_profit:,.2f}\n")

            # 顯示各別部位
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\n停止儀表板中...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) 達到獲利目標時自動停損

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
            # 檢查已更新的部位是否達到獲利目標
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] #{pos.ticket} 已達到獲利目標: "
                          f"${pos.profit:.2f}")

                    # 平倉
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # 全部平倉
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # 成功
                        print(f"[SUCCESS] 部位 #{pos.ticket} 已平倉")
                    else:
                        print(f"[FAILED] 無法平倉 #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\n停止自動 TP 中...")

    finally:
        await account.channel.close()

# 當部位達到 $100 獲利時平倉
asyncio.run(auto_take_profit(100.0))
```

### 4) 虧損上限保護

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
            # 檢查是否有過度虧損
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] #{pos.ticket} 超出虧損上限: "
                          f"${pos.profit:.2f}")

                    # 緊急平倉
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # 緊急狀況允許較高的滑點
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] 部位 #{pos.ticket} 已平倉")
                    else:
                        print(f"[FAILED] 無法平倉: {result.error.description}")

    except KeyboardInterrupt:
        print("\n停止虧損保護中...")

    finally:
        await account.channel.close()

# 當部位虧損超過 $50 時平倉
asyncio.run(loss_limit_protection(-50.0))
```

### 5) P&L 統計追蹤器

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

    # 統計資料儲存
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

            # 加入新部位
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # 更新統計資料
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # 標記已刪除的部位
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # 印出統計資料
        print("\n" + "=" * 70)
        print("P&L 統計報告")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\n部位 #{ticket} ({s['symbol']}) - {status}")
            print(f"  最大獲利:      ${s['max_profit']:>10,.2f}")
            print(f"  最大虧損:      ${s['max_loss']:>10,.2f}")
            print(f"  更新次數:      {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  最終 P&L:      ${s['final_profit']:>10,.2f}")
            else:
                print(f"  目前 P&L:      ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# 追蹤統計資料 5 分鐘
asyncio.run(track_pnl_stats(300))
```

### 6) 帳戶總獲利警示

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

                # 檢查是否達到目標
                if total_profit >= target and not alerted:
                    print(f"\n[已達目標]")
                    print(f"帳戶總獲利: ${total_profit:.2f}")
                    print(f"餘額: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # 顯示進度
                progress = (total_profit / target) * 100
                print(f"\r獲利: ${total_profit:>8.2f} "
                      f"(目標的 {progress:>5.1f}%)", end="")

    except KeyboardInterrupt:
        print("\n停止警示中...")

    finally:
        await account.channel.close()

# 當總獲利達到 $500 時警示
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 另請參閱

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - 取得完整部位明細（快照）
* [OrderClose](../5.%20Trading_Operations/order_close.md) - 平倉部位
* [OnSymbolTick](./on_symbol_tick.md) - 串流價格更新
* [AccountSummary](../1.%20Account_Information/account_summary.md) - 取得帳戶資訊（快照）
