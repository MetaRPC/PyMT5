# gRPC Streaming 与订阅管理指南

> PyMT5 实时订阅的**完整使用指南**

本文介绍：

- ✅ 如何正确订阅市场数据 stream
- ✅ 如何停止订阅并避免资源泄漏
- ✅ 从简单到进阶的常见模式
- ✅ 架构和内置安全机制
- ✅ 故障排查和最佳实践

---

## 目录

1. [快速开始 — 简单订阅](#quick-start-simple-subscription)
2. [可用的 Streaming 方法](#available-streaming-methods)
3. [完整模式（简单 → 进阶）](#complete-patterns-simple-advanced)
4. [问题：为什么需要管理 Stream](#problem-why-streams-need-management)
5. [解决方案和最佳实践](#solutions-and-best-practices)
6. [使用 Enums 的进阶示例](#advanced-examples-with-enums)
7. [同时运行多个 Stream](#multiple-concurrent-streams)
8. [架构和安全机制](#architecture-notes)
9. [故障排查](#troubleshooting-and-async-task-leaks)

---

## 快速开始 — 简单订阅

### 1️⃣ 最简单的模式（自动 timeout）

使用 `asyncio.wait_for` — 时间到后自动停止：

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # 配置连接
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ 订阅 10 秒，到时自动停止！
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}：Bid={tick.bid:.5f}，Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("Stream 已结束")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  断开连接时出现警告：{e}")

asyncio.run(main())
```

**适用场景：** 快速示例、测试、短时间监控。

---

### 2️⃣ 手动控制模式

需要完全控制时，由你决定何时停止：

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

    # ✅ 创建取消事件
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"价格：{tick.bid:.5f}")

    # 在后台开始监控
    monitor_task = asyncio.create_task(monitor_prices())

    # ……执行其他工作……

    # 需要停止时
    await asyncio.sleep(5)
    cancel_event.set()  # 通知 stream 停止
    await asyncio.sleep(0.5)  # 留出时间进行清理

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  断开连接时出现警告：{e}")

asyncio.run(main())
```

**适用场景：** 长时间监控、后台服务、生产应用。

---

## 可用的 Streaming 方法

### MT5Account（底层 Stream）

所有 streaming 方法都会返回 **async generator**，并逐条生成数据对象。

| 方法 | 说明 | 返回值（async generator） |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | 获取 symbol 的实时价格 tick | `OnSymbolTickData` |
| `on_trade()` | 交易事件（订单执行、修改等） | `OnTradeData` |
| `on_position_profit()` | 持仓盈亏更新 | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | 订单 / 持仓 ticket | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | 底层交易事务事件 | `OnTradeTransactionData` |

**所有方法都支持 `cancellation_event` 参数，可用于正常停止！**

**文档：**

- [Streaming Methods 概览](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**示例：**

- `examples/1_lowlevel/03_streaming_methods.py` — 底层 streaming 示例
- `examples/2_service/05_service_streaming.py` — 中层 streaming 示例

---

## 完整模式（从简单到进阶）

### 模式 1：快速示例（5–10 秒）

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
        # ✅ 自动 timeout，非常适合测试
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}：{tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  断开连接时出现警告：{e}")

asyncio.run(quick_stream_example())
# 收到 5 个 tick 或经过 10 秒后会自动停止 ✅
```

---

### 模式 2：限制事件数量的 Streaming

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
            print(f"[{count}] {tick.symbol}：{tick.bid:.5f}")

            if count >= max_events:
                print(f"已达到事件上限（{max_events}），正在停止")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # 等待正常完成清理
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  断开连接时出现警告：{e}")

asyncio.run(event_limited_streaming())
```

---

### 模式 3：满足条件后停止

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
        # ✅ 满足指定条件时停止
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"价格：{tick.bid:.5f}")

            # 价格突破阈值时停止
            if tick.bid > 1.10000:
                print("已达到目标价格！")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  断开连接时出现警告：{e}")

asyncio.run(condition_based_stop())
```

---

### 模式 4：可手动控制的后台服务

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """在后台开始监控。"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """内部监控循环。"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """处理每个 tick。"""
        print(f"{tick.symbol}：{tick.bid:.5f} / {tick.ask:.5f}")
        # 在这里添加你的逻辑……

    async def stop(self):
        """正常停止监控。"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # 留出时间进行清理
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

    print("正在监控……按 Ctrl+C 停止")
    await asyncio.sleep(30)  # 监控 30 秒

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  断开连接时出现警告：{e}")

asyncio.run(main())
```

---

## 问题：为什么需要管理 Stream

使用 PyMT5 的 gRPC streaming 时，理解 stream 的生命周期至关重要：

**Stream 订阅**（`on_symbol_tick`、`on_trade` 等）是带有网络连接的**活动 async task**，除非明确停止，否则会持续运行。

---

## 问题说明

### 没有妥善清理会发生什么

```python
# ❌ 错误：Stream 会一直运行
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick：{tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ 问题：Stream 仍在后台运行！
                   # ❌ 问题：gRPC 连接也没有关闭！

    # ❌ Stream 仍在消耗资源
    # ❌ 网络连接仍保持打开
    # ❌ 内存会逐渐累积
```

**结果：**

- 后台 async task 继续消耗资源
- MT5 终端继续发送更新
- **async task 泄漏** — event loop 中累积了越来越多的 task
- 网络连接仍保持打开
- 多个未清理的 stream 会造成**严重的资源泄漏**

---

## 解决方案和最佳实践

## 解决方案 1：始终使用 cancellation_event ✅

### 模式 1：尽早创建 cancellation_event

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ 关键：创建取消事件
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ 传给 stream
        ):
            tick = tick_data.symbol_tick
            print(f"价格：{tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ 正确：发出停止信号
                break

    finally:
        # ✅ 关键：留出时间让 stream 完成清理
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  断开连接时出现警告：{e}")

asyncio.run(proper_cancellation())
```

### 模式 2：使用 asyncio.wait_for 设置 timeout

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
                print(f"价格：{tick_data.symbol_tick.bid:.5f}")

        # ✅ 30 秒后自动停止
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Stream 已超时")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  断开连接时出现警告：{e}")

asyncio.run(timeout_pattern())
```

---

## 解决方案 2：始终在 finally 代码块中清理 ✅

**重要：** 始终断开连接，并等待 stream 完成清理。

### ✅ 正确 — 妥善清理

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
            # 处理数据……
            pass

    finally:
        # ✅ 关键：按顺序妥善清理
        # 第 1 步：通知所有 stream 停止
        cancel_event.set()

        # 第 2 步：等待 stream 完成清理（0.5–1.0 秒）
        await asyncio.sleep(0.5)

        # 第 3 步：关闭 gRPC channel
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  断开连接时出现警告：{e}")

asyncio.run(proper_cleanup())
```

---

## 常见 Streaming 错误

### ❌ 错误 1：没有 Cancellation Event

```python
# ❌ 错误：无法正常停止 stream
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # 如果想停止，就无法正常停止！
```

**修正方法：**
```python
# ✅ 正确：可以随时正常停止
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # 现在可以调用 cancel_event.set() 停止
```

---

### ❌ 错误 2：break 后没有清理

```python
# ❌ 错误：break 不会清理资源
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Stream 仍在运行！

    # ❌ 没有清理，资源会泄漏！
```

**修正方法：**
```python
# ✅ 正确：在 finally 中妥善清理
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
        await asyncio.sleep(0.5)  # 留出清理时间
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  断开连接时出现警告：{e}")
```

---

### ❌ 错误 3：没有断开连接

```python
# ❌ 错误：channel 始终保持打开
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # 处理数据……
        pass

    # ❌ 忘记断开连接，连接会泄漏！
```

**修正方法：**
```python
# ✅ 正确：始终在 finally 中断开连接
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # 处理数据……
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ 关键：关闭 gRPC channel
```

---

## 使用 Enums 的进阶示例

### 示例 1：按类型筛选交易事件

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    监控交易事件，并使用 protobuf enums 按类型筛选。
    演示如何使用 SUB_ENUM_TRADE_TRANSACTION_TYPE。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ 使用 protobuf enums 进行筛选
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("正在监控交易事务（按类型筛选）……")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ 使用 enums 按事务类型筛选
                if tx.type == ORDER_ADD:
                    print(f"[新订单] Ticket={tx.order_ticket}，Symbol={tx.symbol}，"
                          f"价格={tx.price:.5f}，交易量={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[订单已删除] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[新成交] Deal={tx.deal_ticket}，Order={tx.order_ticket}，"
                          f"Symbol={tx.symbol}，价格={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  断开连接时出现警告：{e}")

asyncio.run(filter_trade_events())
```

---

### 示例 2：按盈亏排序并筛选持仓

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    监控持仓盈亏并按盈亏排序。
    演示如何通过 streaming 进行进阶数据处理。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("正在监控持仓（按盈亏排序）……")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ 收集所有已更新的持仓
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ 按盈亏降序排序，盈利持仓排在前面
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[更新] 持仓总数：{len(positions_sorted)}")
            print(f"{'Symbol':<10} {'Ticket':<10} {'Profit':<12} {'状态':<10}")
            print("-" * 60)

            # ✅ 显示盈利最多的 5 个和亏损最多的 5 个持仓
            for pos in positions_sorted[:5]:  # 盈利最多的 5 个
                status = "✅ 盈利" if pos.profit > 0 else "❌ 亏损"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ……中间的持仓已省略……")

            for pos in positions_sorted[-5:]:  # 亏损最多的 5 个
                status = "✅ 盈利" if pos.profit > 0 else "❌ 亏损"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ 计算统计数据
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"总 P/L：{total_profit:+.2f} | 盈利：{winners} | 亏损：{losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  断开连接时出现警告：{e}")

asyncio.run(sort_positions_by_profit())
```

---

### 示例 3：按状态和类型筛选订单

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    监控交易事件，并按订单状态和类型筛选。
    演示如何组合多个 enums 进行筛选。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ 定义用于筛选的 enum 值
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("正在监控挂单（按状态筛选）……")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ 处理新订单 — 仅筛选 Limit 挂单
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[新挂单] {order_type_str} #{order.ticket}："
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"交易量={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ 处理状态变化的订单 — 只显示已成交或已取消的订单
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[已成交] 订单 #{current.ticket} 已成交："
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[已取消] 订单 #{current.ticket} 已取消："
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  断开连接时出现警告：{e}")

asyncio.run(filter_orders_by_state())
```

---

### 示例 4：汇总多个 Symbol 的 Tick 并排序

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    汇总多个 symbol 的 tick，并按 Spread 排序。
    演示如何处理多个 symbol 的 streaming 数据。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ 跟踪每个 symbol 的最新 tick
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"正在监控 {len(symbols)} 个 symbol，并按 Spread 排序……")
        print("-" * 80)

        update_interval = 5  # 每收到 5 个 tick，输出一次排序结果
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ 更新该 symbol 的最新 tick
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ 每收到 N 个 tick，显示排序后的摘要
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Tick 摘要（按 Spread 排序）：")
                print("-" * 80)
                print(f"{'排名':<6} {'Symbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ 计算 Spread 并排序
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # 按 Spread 升序排列，较小的排在前面
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ 显示排序结果
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # 适用于 4 位报价的货币对
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"累计收到的 tick：{total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  断开连接时出现警告：{e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## 同时运行多个 Stream

### 示例：同时启动多个 Stream

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    同时运行多个 streaming 方法。
    演示如何正确管理多个 stream。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ 所有 stream 共用一个取消事件
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """监控 tick 数据。"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}：{tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK 错误] {e}")

    async def stream_trades():
        """监控交易事件。"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] 收到事件：{trade_data.type}")
        except Exception as e:
            print(f"[TRADE 错误] {e}")

    async def stream_profits():
        """监控持仓盈亏。"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] 已更新 {total_positions} 个持仓")
        except Exception as e:
            print(f"[PROFIT 错误] {e}")

    async def auto_stop(duration: float):
        """在指定时间后自动停止。"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] 已运行 {duration} 秒，正在自动停止……")
        cancel_event.set()

    try:
        print("正在启动多个并发 Stream……")
        print("-" * 60)

        # ✅ 并发运行所有 stream
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # 30 秒后停止所有 stream
        )

    finally:
        # ✅ 确保取消事件已设置
        cancel_event.set()

        # ✅ 等待所有 stream 完成清理
        await asyncio.sleep(0.5)

        # ✅ 断开连接（关闭 channel）
        try:
            await account.disconnect()
            print("[DONE] 所有 Stream 均已正常停止")
        except Exception as e:
            print(f"⚠️  断开连接时出现警告：{e}")

asyncio.run(multiple_concurrent_streams())
```

---

## 架构说明

### MT5Account 中的 Python Streaming 工作方式

**🔑 关键点：**

所有 streaming 方法（`on_symbol_tick`、`on_trade`、`on_position_profit`、`on_trade_transaction`、`on_positions_and_pending_orders_tickets`）内部都使用**同一个隐藏机制**：`execute_stream_with_reconnect`。

因此：
- while 循环的行为适用于**所有** streaming 操作
- **所有** streaming 方法都需要 `cancellation_event` 机制
- 所有 streaming 操作的资源清理规则**完全相同**

**用户不会直接看到这个机制** — 调用 `account.on_symbol_tick()` 时，内部会调用 `execute_stream_with_reconnect`，后者包含无限重连循环。

**数据流：**

```
用户代码（async for 循环）
    ↓
Async generator（生成数据）
    ↓
execute_stream_with_reconnect（后台 async task）
    ↓
gRPC ClientStream
    ↓
网络（连接 MT5 终端）
```

**取消信号的传递：**
```
用户代码 → cancellation_event → async generator → gRPC 调用 → 网络
```

**设置 cancellation_event 后会发生什么：**

1. 用户在代码中调用 `cancel_event.set()`。
2. while 循环在下一次迭代时检查条件：
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # 调用 .set() 后，两个条件均为 False → 循环停止
   ```
3. 当前迭代结束（async for 生成最后一条数据）。
4. 执行 `finally` 代码块 → `stream.cancel()` 关闭 gRPC stream ✅
5. 循环退出，不会再创建新的 stream。
6. 网络连接关闭。
7. 资源释放 ✅

**要点：** while 循环会在**每次迭代**中检查 `cancellation_event.is_set()`。调用 `.set()` 后，当前 stream 完成时循环就会退出。

### MT5Account 的清理机制

⚠️ **注意：** 此机制适用于**所有 streaming 方法**，并在内部运行。调用任何 streaming 方法（`on_symbol_tick`、`on_trade` 等）时，背后实际使用的是 `execute_stream_with_reconnect`。

`execute_stream_with_reconnect` 内置重连逻辑，并会自动清理 stream：

```python
# MT5Account 中的实际结构
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ 关键：无限重连循环
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # 向用户生成数据
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # 网络错误 → 尝试重新连接
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ 始终关闭当前 gRPC stream

        # 重连逻辑
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ 循环继续 → 创建新的 stream
        else:
            break  # 只有在这里才会退出
```

**这意味着：**

✅ **它会做的事：**
- 在 `finally` 代码块中自动关闭当前 gRPC stream
- 遇到网络错误时自动重新连接
- 清理每个 stream 所使用的资源

⚠️ **它不会做的事：**
- 没有 `cancellation_event` 时**不会停止重连循环**
- **不会阻止创建新的 stream**

**关键区别：**

```python
# ❌ 未传入 cancellation_event：
async for tick in account.on_symbol_tick(["EURUSD"]):  # 没有 cancellation_event！
    if count >= 10:
        break  # 用户退出循环 → 当前 stream 关闭 ✅
                # 但 while 循环继续 → 创建新的 stream ❌
                # → 泄漏：无人管理的 stream 仍在运行

# ✅ 传入 cancellation_event：
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # while 循环停止 ✅
        break               # 当前 stream 关闭 ✅
                            # → 清理完成：不会再创建新的 stream
```

**总结：**

- ✅ `stream.cancel()` 会清理**当前** stream
- ❌ 只有调用 `cancellation_event.set()` 才会停止**重连 while 循环**
- 🔑 **原理：** 每次迭代都会检查 `while cancellation_event is None or not cancellation_event.is_set()`
- 🔴 **未传入 cancellation_event** → while 条件始终为 True → 无限循环 → **泄漏**
- 🔴 **已传入 cancellation_event 但从未调用 `.set()`** → while 条件仍为 True → 无限循环 → **泄漏**
- ✅ **调用 `cancellation_event.set()`** → while 条件变为 False → 循环停止 → **清理完成**
- ✅ 必须调用 `disconnect()` 释放 gRPC 连接（该方法会关闭 channel）

---

## 建议

### ✅ 建议这样做：

1. streaming 方法始终使用 `cancellation_event`。
2. 退出前始终调用 `cancel_event.set()`。
3. 始终使用 `try/finally` 代码块进行清理。
4. 设置 cancellation_event 后，始终等待 0.5–1.0 秒。
5. 始终在 finally 代码块中断开连接：`await account.disconnect()`。
6. 使用 `asyncio.wait_for()` 自动设置 timeout。
7. 使用 `asyncio.gather()` 并发运行多个 stream。

### ❌ 不要这样做：

1. 不要在没有 `cancellation_event` 的情况下启动 streaming。
2. 不要在没有设置 cancellation_event 的情况下退出循环。
3. 不要遗漏包含清理代码的 finally 代码块。
4. 取消后不要跳过等待时间。
5. streaming 结束后不要让 channel 保持打开。
6. 不要忽略 stream 抛出的 exception。

---

## 故障排查与 Async Task 泄漏

### 检查 Task 是否泄漏

```python
import asyncio

async def check_task_leaks():
    # 开始 Streaming 前
    before = len(asyncio.all_tasks())
    print(f"开始前的 Task 数量：{before}")

    # 在这里运行你的 streaming 代码……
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
            print(f"⚠️  断开连接时出现警告：{e}")

    # Streaming 结束后（稍等片刻，让清理操作完成）
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"结束后的 Task 数量：{after}")
    print(f"泄漏的 Task 数量：{after - before}")
    # 正确清理后，结果应为 0–1

asyncio.run(check_task_leaks())
```

### 调试尚未完成的 Task

```python
import asyncio

async def debug_pending_tasks():
    # 获取所有 Task
    tasks = asyncio.all_tasks()

    print(f"待处理的 Task 总数：{len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}：{task.get_name()}")
        print(f"  Coro：{task.get_coro()}")
        print(f"  已完成：{task.done()}")
        if not task.done():
            print(f"  ⚠️  仍在运行！")
        print()
```

### 常见泄漏模式

1. **没有使用 cancellation_event：**
   ```python
   # ❌ 泄漏：stream 永远不会停止
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # 忘记传入 cancellation_event 参数
       pass
   ```

2. **没有设置 cancellation_event：**
   ```python
   # ❌ 泄漏：break 后 stream 仍继续运行
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # 忘记调用 cancel_event.set()
   ```

3. **没有关闭 channel：**
   ```python
   # ❌ 泄漏：连接仍保持打开
   cancel_event.set()
   await asyncio.sleep(0.5)
   # 忘记调用 await account.disconnect()
   ```

---

## 另请参阅

* **[Streaming Methods 概览](../MT5Account/MT5Account.Master.Overview.md)** — 完整的 streaming 方法文档
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** — Tick streaming 参考
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** — 交易事件参考
* **[Python asyncio 文档](https://docs.python.org/3/library/asyncio.html)** — asyncio 官方指南
* **[gRPC Python](https://grpc.io/docs/languages/python/)** — gRPC Python 官方指南

---

**请记住：** Stream 是获取实时市场数据的强大工具，但必须妥善管理其生命周期。掌握 `cancellation_event` 的用法，在 finally 代码块中完成清理，你的 streaming 代码就能稳定运行并避免资源泄漏。祝你使用顺利！🚀
