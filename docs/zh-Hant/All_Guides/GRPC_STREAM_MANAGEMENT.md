# gRPC 串流與訂閱管理指南

> 在 PyMT5 中使用即時訂閱的**完整指南**

本文件涵蓋：

- ✅ **如何正確訂閱**市場資料串流
- ✅ **如何停止訂閱**而不造成資源洩漏
- ✅ **常見模式**，從簡單到進階
- ✅ **架構**與內建的安全機制
- ✅ **疑難排解**與最佳做法

---

## 目錄

1. [快速開始 - 簡單訂閱](#quick-start-simple-subscription)
2. [可用的串流方法](#available-streaming-methods)
3. [完整模式（簡單 → 進階）](#complete-patterns-simple-advanced)
4. [問題：為什麼串流需要管理](#problem-why-streams-need-management)
5. [解決方案與最佳做法](#solutions-and-best-practices)
6. [使用 Enums 的進階範例](#advanced-examples-with-enums)
7. [多個並行串流](#multiple-concurrent-streams)
8. [架構與安全](#architecture-notes)
9. [疑難排解](#troubleshooting-and-async-task-leaks)

---

## 快速開始 - 簡單訂閱

### 1️⃣ 最簡單的模式（自動逾時）

**使用 asyncio.wait_for** - 時間到後自動停止：

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # 設定連線
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ 串流 10 秒 - 自動停止！
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("串流結束")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  中斷連線警告: {e}")

asyncio.run(main())
```

**何時使用：** 快速範例、測試、短時間的監控工作階段

---

### 2️⃣ 手動控制模式

**為了完整控制** - 由你決定何時停止：

```python
async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ 建立 cancellation event
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"價格: {tick.bid:.5f}")

    # 在背景開始監控
    monitor_task = asyncio.create_task(monitor_prices())

    # ... 做其他工作 ...

    # 需要時停止
    await asyncio.sleep(5)
    cancel_event.set()  # 通知串流停止
    await asyncio.sleep(0.5)  # 給串流時間清理

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  中斷連線警告: {e}")

asyncio.run(main())
```

**何時使用：** 長期監控、背景服務、生產環境應用程式

---

## 可用的串流方法

### MT5Account（底層串流）

所有串流方法都會回傳 yield 資料物件的**非同步產生器**。

| 方法 | 說明 | 回傳（非同步產生器） |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | 商品的即時價格 tick | `OnSymbolTickData` |
| `on_trade()` | 交易事件（訂單執行、修改等） | `OnTradeData` |
| `on_position_profit()` | 部位 P&L 更新 | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | 訂單/部位 ticket | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | 底層交易事務事件 | `OnTradeTransactionData` |

**全部都支援 `cancellation_event` 參數以正常停止！**

**文件：**

- [串流方法總覽](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**範例：**

- `examples/1_lowlevel/03_streaming_methods.py` - 底層串流範例

- `examples/2_service/05_service_streaming.py` - 中層串流範例

---

## 完整模式（簡單 → 進階）

### 模式 1：快速範例（5-10 秒）

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ 自動逾時 - 非常適合測試
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  中斷連線警告: {e}")

asyncio.run(quick_stream_example())
# 在 5 個 tick 或 10 秒後自動停止 ✅
```

---

### 模式 2：以事件數為限的串流

```python
async def event_limited_streaming():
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
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"已達最大事件數 ({max_events}) - 停止中")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # 等待正常清理
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  中斷連線警告: {e}")

asyncio.run(event_limited_streaming())
```

---

### 模式 3：基於條件的停止

```python
async def condition_based_stop():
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

    try:
        # ✅ 當符合特定條件時停止
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"價格: {tick.bid:.5f}")

            # 若價格越過門檻就停止
            if tick.bid > 1.10000:
                print("已達目標價格！")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  中斷連線警告: {e}")

asyncio.run(condition_based_stop())
```

---

### 模式 4：具手動控制的背景服務

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """在背景開始監控"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """內部監控迴圈"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """處理每個 tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # 你的邏輯寫在這裡 ...

    async def stop(self):
        """正常停止監控"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # 給時間清理
            await self.task

# 用法：
async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("監控中…… 按 Ctrl+C 停止")
    await asyncio.sleep(30)  # 監控 30 秒

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  中斷連線警告: {e}")

asyncio.run(main())
```

---

## 問題：為什麼串流需要管理

在 PyMT5 中使用 gRPC 串流時，了解串流的生命週期至關重要：

**串流訂閱**（`on_symbol_tick`、`on_trade` 等）是**帶有網路連線的活躍非同步 task**，會持續執行直到明確停止為止。

---

## 問題說明

### 沒有適當清理會發生什麼

```python
# ❌ 不良：串流會永遠持續執行
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ 問題：串流仍在背景執行！
                   # ❌ 問題：gRPC 連線未關閉！

    # ❌ 串流持續消耗資源
    # ❌ 網路連線保持開啟
    # ❌ 記憶體逐漸累積
```

**結果：**

- 背景非同步 task 持續消耗資源
- MT5 終端機持續傳送更新
- **非同步 task 洩漏** - task 在事件迴圈中累積
- 網路連線保持開啟
- 多個被遺棄的串流 = **嚴重的資源洩漏**

---

## 解決方案與最佳做法

## 解決方案 1：永遠使用 cancellation_event ✅

### 模式 1：盡早建立 cancellation_event

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ 關鍵：建立 cancellation event
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ 傳入串流
        ):
            tick = tick_data.symbol_tick
            print(f"價格: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ 正確：通知停止
                break

    finally:
        # ✅ 關鍵：給串流時間清理
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  中斷連線警告: {e}")

asyncio.run(proper_cancellation())
```

### 模式 2：以 asyncio.wait_for 逾時

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"價格: {tick_data.symbol_tick.bid:.5f}")

        # ✅ 30 秒後自動停止
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("串流已達逾時")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  中斷連線警告: {e}")

asyncio.run(timeout_pattern())
```

---

## 解決方案 2：永遠在 finally 區塊中清理 ✅

**關鍵：** 永遠要中斷連線並等待串流清理

### ✅ 正確 - 適當的清理

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # 處理資料 ...
            pass

    finally:
        # ✅ 關鍵：適當的清理順序
        # 步驟 1：通知所有串流停止
        cancel_event.set()

        # 步驟 2：等待正常清理（0.5-1.0 秒）
        await asyncio.sleep(0.5)

        # 步驟 3：關閉 gRPC channel
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  中斷連線警告: {e}")

asyncio.run(proper_cleanup())
```

---

## 常見的串流錯誤

### ❌ 錯誤 1：沒有 Cancellation Event

```python
# ❌ 錯誤：無法正常停止串流
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # 如果你想停止 - 你無法正常停止！
```

**修正：**
```python
# ✅ 正確：隨時都能正常停止
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # 現在可以呼叫 cancel_event.set() 來停止
```

---

### ❌ 錯誤 2：Break 卻沒有清理

```python
# ❌ 錯誤：break 不會清理資源
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ 串流仍在執行！

    # ❌ 沒有清理 - 資源洩漏！
```

**修正：**
```python
# ✅ 正確：在 finally 中適當清理
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ 清理時間
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  中斷連線警告: {e}")
```

---

### ❌ 錯誤 3：沒有 Disconnect

```python
# ❌ 錯誤：channel 從未關閉
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # 處理 ...
        pass

    # ❌ 忘記中斷連線 - 連線洩漏！
```

**修正：**
```python
# ✅ 正確：永遠在 finally 中中斷連線
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # 處理 ...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ 關鍵：關閉 gRPC channel
```

---

## 使用 Enums 的進階範例

### 範例 1：依類型過濾交易事件

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    監控交易事件並使用 protobuf enums 依類型過濾。
    示範如何使用 SUB_ENUM_TRADE_TRANSACTION_TYPE。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ 使用 protobuf enums 進行過濾
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("監控交易事務（依類型過濾）……")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ 使用 enums 依事務類型過濾
                if tx.type == ORDER_ADD:
                    print(f"[新訂單] Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"Price={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[訂單已刪除] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[新成交] Deal={tx.deal_ticket}, Order={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Price={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  中斷連線警告: {e}")

asyncio.run(filter_trade_events())
```

---

### 範例 2：依獲利排序並過濾部位

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    監控部位獲利並依 P&L 排序。
    示範使用串流進行進階的資料處理。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("監控部位（依獲利排序）……")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ 收集所有已更新的部位
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ 依獲利排序（遞減 - 獲利者在前）
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[更新] 部位總數: {len(positions_sorted)}")
            print(f"{'商品':<10} {'Ticket':<10} {'獲利':<12} {'狀態':<10}")
            print("-" * 60)

            # ✅ 顯示前 5 名獲利者與前 5 名虧損者
            for pos in positions_sorted[:5]:  # 前 5 名獲利者
                status = "✅ 獲利" if pos.profit > 0 else "❌ 虧損"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   …… 中間的部位已省略 ……")

            for pos in positions_sorted[-5:]:  # 前 5 名虧損者
                status = "✅ 獲利" if pos.profit > 0 else "❌ 虧損"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ 計算統計
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"總計 P&L: {total_profit:+.2f} | 獲利筆數: {winners} | 虧損筆數: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  中斷連線警告: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### 範例 3：依狀態與類型過濾訂單

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    監控交易事件並依狀態與類型過濾訂單。
    示範使用多個 enums 進行複雜的過濾。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ 定義用於過濾的 enum 值
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("監控掛單（依狀態過濾）……")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ 處理新訂單 - 只過濾出掛單中的限價單
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[新掛單] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ 處理狀態已變更的訂單 - 只顯示已成交或已取消
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[已成交] 訂單 #{current.ticket} 已成交: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[已取消] 訂單 #{current.ticket} 已取消: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  中斷連線警告: {e}")

asyncio.run(filter_orders_by_state())
```

---

### 範例 4：多商品 Tick 彙整與排序

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    彙整來自多個商品的 tick 並依 spread 排序。
    示範使用多個商品進行進階的資料處理。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ 追蹤每個商品的最新 tick
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"監控 {len(symbols)} 個商品，依 spread 排序……")
        print("-" * 80)

        update_interval = 5  # 每 5 個 tick 列印一次排序結果
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ 更新該商品的最新 tick
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ 每 N 個 tick 顯示一次排序摘要
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Tick 摘要（依 spread 排序）:")
                print("-" * 80)
                print(f"{'排名':<6} {'商品':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ 計算 spread 並排序
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # 依 spread 排序（遞增 - 最窄的在前）
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ 顯示排序後的結果
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # 適用於 4 位數報價的貨幣對
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"已收到的 tick 總數: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  中斷連線警告: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## 多個並行串流

### 範例：同時執行多個串流

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    並行執行多個串流方法。
    示範如何正確管理多個串流。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ 所有串流共用單一 cancellation event
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """監控 tick 資料"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK 錯誤] {e}")

    async def stream_trades():
        """監控交易事件"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[交易] 已收到事件: {trade_data.type}")
        except Exception as e:
            print(f"[交易錯誤] {e}")

    async def stream_profits():
        """監控部位獲利"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[獲利] 已更新 {total_positions} 個部位")
        except Exception as e:
            print(f"[獲利錯誤] {e}")

    async def auto_stop(duration: float):
        """經過指定時間後自動停止"""
        await asyncio.sleep(duration)
        print(f"\n[停止] {duration} 秒後自動停止……")
        cancel_event.set()

    try:
        print("正在啟動多個並行串流……")
        print("-" * 60)

        # ✅ 並行執行所有串流
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # 30 秒後全部停止
        )

    finally:
        # ✅ 確保 cancellation event 已設定
        cancel_event.set()

        # ✅ 等待所有串流清理
        await asyncio.sleep(0.5)

        # ✅ 中斷連線（關閉 channel）
        try:
            await account.disconnect()
            print("[完成] 所有串流已正常停止")
        except Exception as e:
            print(f"⚠️  中斷連線警告: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## 架構備註

### Python 串流在 MT5Account 中如何運作

**🔑 關鍵理解：**

**所有串流方法**（`on_symbol_tick`、`on_trade`、`on_position_profit`、`on_trade_transaction`、`on_positions_and_pending_orders_tickets`）內部都使用**同一個隱藏機制**：`execute_stream_with_reconnect`。

這就是為什麼：
- while 迴圈的行為適用於**所有**串流操作
- `cancellation_event` 機制是**所有**串流方法都需要的
- 資源清理規則對所有串流操作都**完全相同**

**使用者不會直接看到這一點** - 當你呼叫 `account.on_symbol_tick()` 時，內部會呼叫 `execute_stream_with_reconnect`，其中包含無限的重連迴圈。

**資料流程：**

```
使用者程式碼（async for 迴圈）
    ↓
非同步產生器（yield 資料）
    ↓
execute_stream_with_reconnect（背景非同步 task）
    ↓
gRPC ClientStream
    ↓
網路（連到 MT5 終端機）
```

**取消傳播：**
```
使用者程式碼 → cancellation_event → 非同步產生器 → gRPC 呼叫 → 網路
```

**當你設定 cancellation_event 時：**

1. 使用者在程式碼中呼叫 `cancel_event.set()`
2. while 迴圈在下一次迭代時檢查條件：
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # 呼叫 .set() 之後 → 兩個條件都為 False → 迴圈停止
   ```
3. 目前的迭代結束（async for yield 最後一筆資料）
4. `finally` 區塊執行 → `stream.cancel()` 關閉 gRPC 串流 ✅
5. 迴圈中斷（不會建立新串流）
6. 網路連線關閉
7. 資源釋放 ✅

**關鍵洞見：** while 迴圈會**在每次迭代時**檢查 `cancellation_event.is_set()`。呼叫 `.set()` 會讓迴圈在目前的串流結束後退出。

### MT5Account 的清理機制

⚠️ **重要：** 這個機制是**所有串流方法內部共用的**。當你呼叫任何串流方法（`on_symbol_tick`、`on_trade` 等）時，你其實是在背後使用 `execute_stream_with_reconnect`。

`execute_stream_with_reconnect` 方法內建了重連邏輯，並會自動清理串流：

```python
# 位於 MT5Account（真實結構）
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ 關鍵：無限重連迴圈
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # 把資料 yield 給使用者
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # 網路錯誤 → 嘗試重連
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ 永遠關閉目前的 gRPC 串流

        # 重連邏輯
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ 迴圈繼續 → 建立新的串流
        else:
            break  # 只在這裡退出
```

**這代表什麼：**

✅ **它會做的事：**
- 自動關閉目前的 gRPC 串流（在 `finally` 區塊中）
- 以自動重連處理網路錯誤
- 清理每一條個別串流的資源

⚠️ **它不會做的事：**
- 在沒有 `cancellation_event` 的情況下**停止重連迴圈**
- **阻止建立新的串流**

**關鍵理解：**

```python
# ❌ 沒有 cancellation_event：
async for tick in account.on_symbol_tick(["EURUSD"]):  # 沒有 cancellation_event！
    if count >= 10:
        break  # 使用者 break → 目前的串流關閉 ✅
                # 但 while 迴圈繼續 → 建立新的串流 ❌
                # → 洩漏：孤立的串流持續執行

# ✅ 有 cancellation_event：
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # 停止 while 迴圈 ✅
        break               # 目前的串流關閉 ✅
                            # → 乾淨：不會建立新串流
```

**結論：**

- ✅ `stream.cancel()` 會清理**目前的**串流
- ❌ **只有** `cancellation_event.set()` 才能停止**重連 while 迴圈**
- 🔑 **運作方式**：`while cancellation_event is None or not cancellation_event.is_set()` 會在每次迭代時檢查
- 🔴 **沒有 cancellation_event** → while 條件永遠為 True → 迴圈永遠執行 → **洩漏**
- 🔴 **有 cancellation_event 但沒有 .set()** → while 條件維持 True → 迴圈永遠執行 → **洩漏**
- ✅ **有 cancellation_event.set()** → while 條件變為 False → 迴圈停止 → **乾淨**
- ✅ **你必須呼叫 `disconnect()`** 以釋放 gRPC 連線（它會關閉 channel）

---

## 建議

### ✅ 該做：

1. **在串流方法中永遠使用 `cancellation_event`**
2. **退出前永遠呼叫 `cancel_event.set()`**
3. **永遠使用 `try/finally` 區塊**進行清理
4. **設定 cancellation_event 後永遠等待 0.5-1.0 秒**
5. **永遠在 finally 區塊中中斷連線**：`await account.disconnect()`
6. **使用 `asyncio.wait_for()`** 做自動逾時
7. **使用 `asyncio.gather()`** 並行執行多個串流

### ❌ 不該做：

1. **切勿在沒有 cancellation_event 的情況下開始串流**
2. **切勿在未設定 cancellation_event 的情況下跳出迴圈**
3. **切勿忘記帶有清理程式碼的 finally 區塊**
4. **取消後切勿略過等待期**
5. **串流結束後切勿讓 channel 保持開啟**
6. **切勿忽略來自串流的例外**

---

## 疑難排解與非同步 task 洩漏

### 檢查 Task 洩漏

```python
import asyncio

async def check_task_leaks():
    # 串流之前
    before = len(asyncio.all_tasks())
    print(f"串流前的 task 數: {before}")

    # 你的串流程式碼寫在這裡 ...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  中斷連線警告: {e}")

    # 串流之後（稍等片刻讓它清理）
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"串流後的 task 數: {after}")
    print(f"洩漏的 task 數: {after - before}")
    # 若正確清理應為 0-1

asyncio.run(check_task_leaks())
```

### 偵錯待處理的 Task

```python
import asyncio

async def debug_pending_tasks():
    # 取得所有 task
    tasks = asyncio.all_tasks()

    print(f"待處理的 task 總數: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  完成: {task.done()}")
        if not task.done():
            print(f"  ⚠️  仍在執行中！")
        print()
```

### 常見的洩漏模式

1. **沒有使用 cancellation_event：**
   ```python
   # ❌ 洩漏：串流永不停止
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # 忘記了 cancellation_event 參數
       pass
   ```

2. **沒有設定 cancellation_event：**
   ```python
   # ❌ 洩漏：break 後串流持續執行
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # 忘記 cancel_event.set()
   ```

3. **沒有關閉 channel：**
   ```python
   # ❌ 洩漏：連線保持開啟
   cancel_event.set()
   await asyncio.sleep(0.5)
   # 忘記 await account.disconnect()
   ```

---

## 另請參閱

* **[串流方法總覽](../MT5Account/MT5Account.Master.Overview.md)** - 完整的串流方法文件
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - Tick 串流參考
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - 交易事件參考
* **[Python asyncio 文件](https://docs.python.org/3/library/asyncio.html)** - 官方 asyncio 指南
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - 官方 gRPC Python 指南

---

**請記住：** 串流是取得即時市場資料的強大工具，但它們需要適當的生命週期管理。掌握 cancellation_event、永遠在 finally 區塊中清理，你的串流程式碼就會穩固且不會洩漏。祝你串流愉快！🚀
