# gRPC 串流同訂閱管理指南

> 喺 PyMT5 用即時訂閱嘅**完整指南**

本文涵蓋：

- ✅ **點樣正確訂閱**市場資料串流
- ✅ **點樣停止訂閱**而又唔會洩漏資源
- ✅ **常見模式**，由簡單到進階
- ✅ **架構**同內建安全機制
- ✅ **疑難排解**同最佳做法

---

## 目錄

1. [快速開始 - 簡單訂閱](#quick-start-simple-subscription)
2. [可用嘅串流方法](#available-streaming-methods)
3. [完整模式（簡單 → 進階）](#complete-patterns-simple-advanced)
4. [問題：點解串流要管理](#problem-why-streams-need-management)
5. [解決方案同最佳做法](#solutions-and-best-practices)
6. [用 Enums 嘅進階範例](#advanced-examples-with-enums)
7. [多個並行串流](#multiple-concurrent-streams)
8. [架構同安全](#architecture-notes)
9. [疑難排解](#troubleshooting-and-async-task-leaks)

---

## 快速開始 - 簡單訂閱

### 1️⃣ 最簡單嘅模式（自動逾時）

**用 `asyncio.wait_for`** — 時間到就自動停：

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
            print(f"⚠️  斷線警告: {e}")

asyncio.run(main())
```

**幾時用：** 快速範例、測試、短時間監控

---

### 2️⃣ 手動控制模式

**想完全自己控制** — 幾時停由你決定：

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

    # 喺背景開始監控
    monitor_task = asyncio.create_task(monitor_prices())

    # ... 做其他嘢 ...

    # 需要嗰陣就停
    await asyncio.sleep(5)
    cancel_event.set()  # 通知串流停
    await asyncio.sleep(0.5)  # 畀串流時間清理

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  斷線警告: {e}")

asyncio.run(main())
```

**幾時用：** 長期監控、背景服務、正式環境應用程式

---

## 可用嘅串流方法

### MT5Account（底層串流）

所有串流方法都會回傳 yield 資料物件嘅**非同步產生器**。

| 方法 | 說明 | 回傳（非同步產生器） |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | 商品嘅即時價格 tick | `OnSymbolTickData` |
| `on_trade()` | 交易事件（訂單執行、修改等） | `OnTradeData` |
| `on_position_profit()` | 倉位 P&L 更新 | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | 訂單/倉位 ticket | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | 底層交易事務事件 | `OnTradeTransactionData` |

**全部都支援 `cancellation_event` 參數嚟好好噉停！**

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
        # ✅ 自動逾時 - 好啱做測試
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
            print(f"⚠️  斷線警告: {e}")

asyncio.run(quick_stream_example())
# 在 5 個 tick 或 10 秒後自動停止 ✅
```

---

### 模式 2：以事件數為限嘅串流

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
                print(f"已到最大事件數 ({max_events}) - 停止緊")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # 等佢正常清理完
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  斷線警告: {e}")

asyncio.run(event_limited_streaming())
```

---

### 模式 3：基於條件嘅停止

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
        # ✅ 符合某個條件就停
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"價格: {tick.bid:.5f}")

            # 若果價格過咗門檻就停
            if tick.bid > 1.10000:
                print("已到目標價！")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  斷線警告: {e}")

asyncio.run(condition_based_stop())
```

---

### 模式 4：可手動控制嘅背景服務

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """喺背景開始監控"""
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
        # 你嘅邏輯放喺呢度 …

    async def stop(self):
        """好好噉停監控"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # 畀時間清理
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

    print("監控緊…… 按 Ctrl+C 停")
    await asyncio.sleep(30)  # 監控 30 秒

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  斷線警告: {e}")

asyncio.run(main())
```

---

## 問題：點解串流要管理

喺 PyMT5 用 gRPC 串流嗰陣，了解串流生命週期好重要：

**串流訂閱**（`on_symbol_tick`、`on_trade` 等）係**帶住網路連線嘅活躍非同步 task**，會一直跑到你明確停佢為止。

---

## 問題說明

### 冇好好清理會發生咩事

```python
# ❌ 唔啱：串流會永遠跑落去
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ 問題：串流仲喺背景跑！
                   # ❌ 問題：gRPC 連線未關！

    # ❌ 串流不停消耗資源
    # ❌ 網路連線保持開住
    # ❌ 記憶體慢慢累積
```

**結果：**

- 背景非同步 task 不停消耗資源
- MT5 終端機不停傳更新
- **非同步 task 洩漏** - task 喺事件迴圈入面累積
- 網路連線保持開住
- 多條俾人放棄咗嘅串流 = **嚴重嘅資源洩漏**

---

## 解決方案同最佳做法

## 解決方案 1：一定要用 cancellation_event ✅

### 模式 1：一開始就建立 cancellation_event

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
                cancel_event.set()  # ✅ 啱：通知停
                break

    finally:
        # ✅ 關鍵：畀串流時間清理
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  斷線警告: {e}")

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
            print(f"⚠️  斷線警告: {e}")

asyncio.run(timeout_pattern())
```

---

## 解決方案 2：一定要喺 finally 區塊清理 ✅

**關鍵：** 一定要斷線，同埋等串流清理完

### ✅ 啱 — 正確清理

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
        # ✅ 關鍵：正確清理順序
        # 步驟 1：通知所有串流停
        cancel_event.set()

        # 步驟 2：等佢正常清理（0.5–1.0 秒）
        await asyncio.sleep(0.5)

        # 步驟 3：關閉 gRPC channel
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  斷線警告: {e}")

asyncio.run(proper_cleanup())
```

---

## 常見嘅串流錯誤

### ❌ 錯誤 1：冇 Cancellation Event

```python
# ❌ 錯誤：冇辦法好好噉停串流
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # 你想停嘅話——冇辦法好好噉停！
```

**修正：**
```python
# ✅ 啱：隨時都可以好好噉停
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # 而家可以 call cancel_event.set() 停
```

---

### ❌ 錯誤 2：break 咗但冇清理

```python
# ❌ 錯誤：break 唔會清理資源
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ 串流仲跑緊！

    # ❌ 冇清理 — 資源洩漏！
```

**修正：**
```python
# ✅ 啱：喺 finally 入面正確清理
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
            print(f"⚠️  斷線警告: {e}")
```

---

### ❌ 錯誤 3：冇 Disconnect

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

    # ❌ 忘記斷線 — 連線洩漏！
```

**修正：**
```python
# ✅ 啱：一定要喺 finally 入面斷線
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

## 用 Enums 嘅進階範例

### 範例 1：按類型過濾交易事件

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    監控交易事件，用 protobuf enum 按類型過濾。
    示範點用 SUB_ENUM_TRADE_TRANSACTION_TYPE。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ 用 protobuf enum 過濾
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("監控交易事務（按類型過濾）……")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ 用 enum 按事務類型過濾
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
            print(f"⚠️  斷線警告: {e}")

asyncio.run(filter_trade_events())
```

---

### 範例 2：按盈利排序同過濾倉位

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    監控倉位盈利並按 P&L 排序。
    示範用串流做進階資料處理。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("監控倉位（按盈利排序）……")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ 收集所有已更新嘅倉位
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ 按盈利排序（遞減 — 盈利嘅喺前面）
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[更新] 倉位總數: {len(positions_sorted)}")
            print(f"{'商品':<10} {'Ticket':<10} {'盈利':<12} {'狀態':<10}")
            print("-" * 60)

            # ✅ 顯示頭 5 個盈利同尾 5 個虧損
            for pos in positions_sorted[:5]:  # 頭 5 個盈利
                status = "✅ 盈利" if pos.profit > 0 else "❌ 虧損"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   …… 中間倉位省略 ……")

            for pos in positions_sorted[-5:]:  # 尾 5 個虧損
                status = "✅ 盈利" if pos.profit > 0 else "❌ 虧損"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ 計算統計
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"總計 P&L: {total_profit:+.2f} | 盈利筆數: {winners} | 虧損筆數: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  斷線警告: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### 範例 3：按狀態同類型過濾訂單

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    監控交易事件，按狀態同類型過濾訂單。
    示範用多個 enum 做複雜過濾。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ 定義用嚟過濾嘅 enum 值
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

            # ✅ 處理新訂單 — 只過濾掛單入面嘅限價單
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[新掛單] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ 處理狀態變咗嘅訂單 — 只顯示已成交或已取消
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
            print(f"⚠️  斷線警告: {e}")

asyncio.run(filter_orders_by_state())
```

---

### 範例 4：多商品 Tick 彙整同排序

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    彙整多隻商品嘅 tick，再按 spread 排序。
    示範用多隻商品做進階資料處理。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ 追蹤每個商品嘅最新 tick
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"監控 {len(symbols)} 隻商品，按 spread 排序……")
        print("-" * 80)

        update_interval = 5  # 每 5 個 tick print 一次排序結果
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ 更新嗰隻商品嘅最新 tick
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ 每 N 個 tick 顯示一次排序摘要
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Tick 摘要（按 spread 排序）:")
                print("-" * 80)
                print(f"{'排名':<6} {'商品':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ 計算 spread 並排序
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # 按 spread 排序（遞增 — 最窄嘅喺前面）
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ 顯示排序後嘅結果
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # 適用於 4 位報價嘅貨幣對
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"收到嘅 tick 總數: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  斷線警告: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## 多個並行串流

### 範例：一齊跑多條串流

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    並行跑多個串流方法。
    示範點樣正確管理多條串流。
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
                print(f"[交易] 收到事件: {trade_data.type}")
        except Exception as e:
            print(f"[交易錯誤] {e}")

    async def stream_profits():
        """監控倉位盈利"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[盈利] 更新咗 {total_positions} 個倉位")
        except Exception as e:
            print(f"[盈利錯誤] {e}")

    async def auto_stop(duration: float):
        """到指定時間就自動停"""
        await asyncio.sleep(duration)
        print(f"\n[停止] {duration} 秒後自動停 ……")
        cancel_event.set()

    try:
        print("啟動緊多條並行串流 ……")
        print("-" * 60)

        # ✅ 並行跑晒所有串流
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # 30 秒後全部停
        )

    finally:
        # ✅ 確保 cancellation event 已 set
        cancel_event.set()

        # ✅ 等待所有串流清理
        await asyncio.sleep(0.5)

        # ✅ 斷線（關閉 channel）
        try:
            await account.disconnect()
            print("[完成] 所有串流已好好噉停晒")
        except Exception as e:
            print(f"⚠️  斷線警告: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## 架構說明

### MT5Account 入面 Python 串流點樣運作

**🔑 關鍵要知：**

**所有串流方法**（`on_symbol_tick`、`on_trade`、`on_position_profit`、`on_trade_transaction`、`on_positions_and_pending_orders_tickets`）內部都用**同一套隱藏機制**：`execute_stream_with_reconnect`。

所以：
- while 迴圈嘅行為對**所有**串流操作都一樣
- `cancellation_event` 機制係**所有**串流方法都需要
- 資源清理規則對所有串流操作都**完全相同**

**用家唔會直接見到** - 當你 call `account.on_symbol_tick()` 嗰陣，內部會 call `execute_stream_with_reconnect`，入面有無限重連迴圈。

**資料流程：**

```
用家程式碼（async for 迴圈）
    ↓
非同步產生器（yield 資料）
    ↓
execute_stream_with_reconnect（背景非同步 task）
    ↓
gRPC ClientStream
    ↓
網路（連去 MT5 終端機）
```

**取消傳播：**
```
用家程式碼 → cancellation_event → 非同步產生器 → gRPC 呼叫 → 網路
```

**當你 set cancellation_event 嗰陣：**

1. 用家喺程式碼 call `cancel_event.set()`
2. while 迴圈下次迭代會檢查條件：
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # call `.set()` 之後 → 兩個條件都係 False → 迴圈停
   ```
3. 今次迭代結束（async for yield 最後一筆資料）
4. `finally` 區塊執行 → `stream.cancel()` 關閉 gRPC 串流 ✅
5. 迴圈斷開（唔會再開新串流）
6. 網路連線關閉
7. 釋放資源 ✅

**重點：** while 迴圈會**每次迭代都**檢查 `cancellation_event.is_set()`。call `.set()` 會喺而家條串流完結之後退出迴圈。

### MT5Account 嘅清理機制

⚠️ **重要：** 呢個機制係**所有串流方法內部共用**。當你 call 任何串流方法（`on_symbol_tick`、`on_trade` 等）時，你其實背後用緊 `execute_stream_with_reconnect`。

`execute_stream_with_reconnect` 內建重連邏輯，會自動清理串流：

```python
# 喺 MT5Account（真實結構）
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ 關鍵：無限重連迴圈
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # yield 資料俾用家
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # 網路錯誤 → 嘗試重連
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ 一定會關閉而家呢條 gRPC 串流

        # 重連邏輯
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ 迴圈繼續 → 開新串流
        else:
            break  # 淨係喺呢度退出
```

**即係話：**

✅ **佢會做嘅嘢：**
- 自動關閉而家呢條 gRPC 串流（喺 `finally` 區塊）
- 以自動重連處理網路錯誤
- 清理每一條個別串流嘅資源

⚠️ **佢唔會做嘅嘢：**
- 冇 `cancellation_event` 就**停唔到重連迴圈**
- **阻止開新串流**

**關鍵理解：**

```python
# ❌ 冇 cancellation_event：
async for tick in account.on_symbol_tick(["EURUSD"]):  # 冇 cancellation_event！
    if count >= 10:
        break  # 用家 break → 而家條串流關咗 ✅
                # 但 while 迴圈繼續 → 開新串流 ❌
                # → 洩漏：冇人理嘅串流繼續跑

# ✅ 有 cancellation_event：
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # 停 while 迴圈 ✅
        break               # 而家條串流關咗 ✅
                            # → 乾淨：唔會再開新串流
```

**總結：**

- ✅ `stream.cancel()` 會清理**而家呢條**串流
- ❌ **淨係** `cancellation_event.set()` 先至停到**重連 while 迴圈**
- 🔑 **點樣運作**：`while cancellation_event is None or not cancellation_event.is_set()` 每次迭代都會檢查
- 🔴 **冇 cancellation_event** → while 條件永遠係 True → 迴圈永遠跑 → **洩漏**
- 🔴 **有 cancellation_event 但冇 .set()** → while 條件保持 True → 迴圈永遠跑 → **洩漏**
- ✅ **有 cancellation_event.set()** → while 條件變為 False → 迴圈停止 → **乾淨**
- ✅ **你一定要 call `disconnect()`** 先至釋放得 gRPC 連線（佢會關閉 channel）

---

## 建議

### ✅ 應該做：

1. **串流方法一定要用 `cancellation_event`**
2. **退出前一定要 call `cancel_event.set()`**
3. **一定要用 `try/finally` 區塊**清理
4. **set cancellation_event 之後一定要等 0.5–1.0 秒**
5. **一定要喺 finally 斷線**：`await account.disconnect()`
6. **使用 `asyncio.wait_for()`** 做自動逾時
7. **用 `asyncio.gather()`** 並行跑多條串流

### ❌ 唔應該做：

1. **唔好喺冇 cancellation_event 嘅情況下開始串流**
2. **唔好未 set cancellation_event 就跳出迴圈**
3. **唔好忘記 finally 區塊入面嘅清理 code**
4. **取消之後唔好跳過等待時間**
5. **串流完咗唔好留低開住嘅 channel**
6. **唔好忽略串流拋出嘅例外**

---

## 疑難排解同非同步 task 洩漏

### 檢查 Task 洩漏

```python
import asyncio

async def check_task_leaks():
    # 串流之前
    before = len(asyncio.all_tasks())
    print(f"串流前嘅 task 數: {before}")

    # 你嘅串流程式碼放喺呢度 …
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
            print(f"⚠️  斷線警告: {e}")

    # 串流之後（等多陣等佢清理）
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"串流後嘅 task 數: {after}")
    print(f"洩漏嘅 task 數: {after - before}")
    # 清理啱嘅話應該係 0–1

asyncio.run(check_task_leaks())
```

### 偵錯未完成嘅 Task

```python
import asyncio

async def debug_pending_tasks():
    # 攞晒所有 task
    tasks = asyncio.all_tasks()

    print(f"未完成 task 總數: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  完成: {task.done()}")
        if not task.done():
            print(f"  ⚠️  仲跑緊！")
        print()
```

### 常見洩漏模式

1. **冇用 cancellation_event：**
   ```python
   # ❌ 洩漏：串流永遠停唔到
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # 忘記傳 cancellation_event 參數
       pass
   ```

2. **冇 set cancellation_event：**
   ```python
   # ❌ 洩漏：break 之後串流繼續跑
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # 忘記 cancel_event.set()
   ```

3. **冇關閉 channel：**
   ```python
   # ❌ 洩漏：連線保持開住
   cancel_event.set()
   await asyncio.sleep(0.5)
   # 忘記 await account.disconnect()
   ```

---

## 另見

* **[串流方法總覽](../MT5Account/MT5Account.Master.Overview.md)** - 完整串流方法文件
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - Tick 串流參考
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - 交易事件參考
* **[Python asyncio 文件](https://docs.python.org/3/library/asyncio.html)** - 官方 asyncio 指南
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - 官方 gRPC Python 指南

---

**記住：** 串流係攞即時市場資料嘅強大工具，但係要管好佢哋嘅生命週期。用好 cancellation_event、一定要喺 finally 清理，你嘅串流 code 就會穩陣又唔會洩漏。祝你串流順利！🚀
