# 实时推送交易品种 tick

> **请求：** 订阅指定交易品种的实时 tick 数据。

**API 信息：**

* **Python API：** `MT5Account.on_symbol_tick(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.SubscriptionService`
* **Proto 定义：** `OnSymbolTick`（定义于 `mt5-term-api-subscriptions.proto`）

### RPC

* **服务：** `mt5_term_api.SubscriptionService`
* **方法：** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **底层客户端（自动生成）：** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 核心要点

* **功能：** 指定交易品种的实时价格 tick 数据流。
* **用途。** 监控实时价格、实现基于 tick 的策略并跟踪市场走势。
* **高频数据。** 市场活跃时，每秒可能产生大量更新。

---

## 🎯 用途

可用于：

* 监控交易品种的实时价格变化
* 实现基于 tick 的交易策略
* 实时跟踪 Bid/Ask Spread
* 构建实时价格看板
* 及时发现价格变动
* 收集 tick 数据用于分析


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        订阅指定交易品种的实时 tick 数据。

        生成：
            OnSymbolTickData: tick 数据 response 的异步数据流。
        """
```

**请求消息：**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // 要订阅的交易品种名称列表
}
```

---

## 🔽 输入

| 参数            | 类型                           | 描述                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | 要订阅的交易品种名称 (e.g., ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用于取消数据流ing 的事件（可选）          |

---

## ⬆️ 输出 - 异步生成器

返回一个异步生成器，并逐个生成 `OnSymbolTickData` 对象。

**OnSymbolTickData 字段：**

| 字段                         | 类型                      | 描述                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | tick 数据（见下文）                |
| `terminal_instance_guid_id`   | `str`                     | 终端实例标识符         |

**MrpcSubscriptionMqlTick 字段：**

| 字段         | 类型                          | 描述                              |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | 交易品种名称                              |
| `time`        | `google.protobuf.Timestamp`   | 最近一次价格更新时间                |
| `time_msc`    | `int64`                       | 最近一次价格更新时间（毫秒） |
| `bid`         | `float64`| 当前 Bid 价格                        |
| `ask`         | `float64`| 当前 Ask 价格                        |
| `last`        | `float64`| 最近一笔成交的价格（Last）                |
| `volume`      | `uint64` | 当前 Last 价格对应的交易量        |
| `volume_real` | `float64`| 当前 Last 价格对应的实际交易量 |
| `flags`       | `uint32` | tick 标志（指示买入/卖出）         |


---

## 📚 教程

如需逐行说明和示例，请参阅：
**[OnSymbolTick - 工作原理](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 说明与提示

* **自动重连：** 所有 `MT5Account` 流式方法都内置了保护机制，可通过 `execute_stream_with_reconnect` 自动处理暂时性 gRPC 错误 并重连。
* **异步生成器：** 此方法返回异步生成器，请使用 `async for` 读取数据。
* **多个交易品种：** 可以在同一个 stream 中订阅多个交易品种。
* **取消订阅：** 传入 `asyncio.Event`，并调用 `event.set()` 以正常停止数据流。
* **高频数据：** tick 数据流频率可能很高，请确保处理逻辑足够高效。
* **资源管理：** 使用完毕后务必取消数据流，以释放资源。
* **错误处理：** 发生错误时会抛出异常；请使用 try/except 进行错误处理。
* **UUID 处理：** 如果未提供 终端实例 UUID，服务器会自动生成。 
  如需显式控制（例如在 流式场景中），可在构造函数中传入 `id_=uuid4()`。

---

## 🔗 使用示例

### 1）监控 EURUSD 实时 tick

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # 订阅 EURUSD tick
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("正在停止 tick 数据流……")

    finally:
        await account.channel.close()

# 运行
asyncio.run(monitor_ticks())
```

### 2）监控多个交易品种并支持取消

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # 创建取消事件
    cancel_event = asyncio.Event()

    # 30 秒后停止
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\n正在停止数据流……")

    try:
        # 启动自动取消 task
        cancel_task = asyncio.create_task(auto_cancel())

        # 订阅多个交易品种
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # for 4-digit pairs

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3）跟踪 Bid-Ask 点差统计数据

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # 统计数据存储
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # 60 秒后停止
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # 输出统计数据
        print("\n=== 点差统计 ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  收到的 tick 数： {len(spread_list)}")
            print(f"  平均点差： {avg_spread * 10000:.1f} pips")
            print(f"  最小点差： {min_spread * 10000:.1f} pips")
            print(f"  最大点差： {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4）价格提醒系统

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # 设置价格提醒
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # 检查是否高于阈值
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} Bid {tick.bid:.5f} "
                          f"高于 {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # 检查是否低于阈值
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} Bid {tick.bid:.5f} "
                          f"低于 {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # 所有提醒都触发后停止
            if len(triggered) == len(alerts) * 2:
                print("\n所有提醒均已触发，正在停止……")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5）将实时 tick 写入 CSV 日志

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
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

    # 5 分钟后停止
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # 打开 CSV 文件
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # 写入 CSV
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"已记录 {tick_count} 个 tick……")
                    csvfile.flush()  # 刷新到磁盘

        await stop_task
        print(f"\n记录的 tick 总数： {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6）使用 task 并发监控 tick

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """处理 EURUSD tick"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # 限制输出频率

async def process_gbpusd_ticks(account):
    """处理 GBPUSD tick"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # 限制输出频率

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

    try:
        # 并发运行多个数据流
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\n正在停止数据流……")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 另请参阅

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - 获取当前 tick 快照（单次）
* [OnTrade](./on_trade.md) - 接收交易事件的数据流
* [OnPositionProfit](./on_position_profit.md) - 接收仓位盈亏更新的数据流
