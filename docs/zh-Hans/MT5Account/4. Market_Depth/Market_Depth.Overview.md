# MT5Account - 市场深度 - 概览

> 订阅、获取和管理市场深度（DOM）数据：监控订单簿、分析流动性并跟踪 Bid/Ask 价位。

## 📁 本组内容

### DOM 操作

* **[market_book_add](./market_book_add.md)** - 订阅某个交易品种的 DOM 更新。
* **[market_book_get](./market_book_get.md)** - 获取当前 DOM 数据。
* **[market_book_release](./market_book_release.md)** - 取消订阅 DOM 更新。

---

## 📚 分步教程

**注意：**所有 DOM 操作都是 async 方法。详细示例请参阅各方法页面。

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - 订阅示例
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - DOM 分析示例
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - 资源清理示例

---

## 🧭 简要说明

* **market_book_add** -> **订阅** Level 2 市场数据（订单簿）。
* **market_book_get** -> **获取**当前 DOM 快照及 Bid/Ask 档位。
* **market_book_release** -> **取消订阅**并在使用完毕后释放资源。

> 一般用法：使用 `market_book_add` **订阅一次**，使用 `market_book_get` **反复获取数据**，完成后使用 `market_book_release` **清理资源**。

---

## 快速选择

| 需求                                   | 使用方法 | 返回值 | 主要输入参数                          |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| 订阅 DOM 更新                         | `market_book_add`     | MarketBookAddData          | 交易品种 |
| 获取当前订单簿快照                  | `market_book_get`     | MarketBookGetData          | 交易品种 |
| 取消订阅 DOM                             | `market_book_release` | MarketBookReleaseData      | 交易品种 |
| 分析 Bid/Ask 流动性                        | `market_book_get`     | MarketBookGetData          | 交易品种 |
| 监控订单流                               | `market_book_get`     | MarketBookGetData          | 交易品种（循环中） |
| 查找支撑位/阻力位                   | `market_book_get`     | MarketBookGetData          | 交易品种 |

---

## ℹ️ 相关说明与注意事项

* **经纪商支持：**并非所有经纪商都提供 DOM 数据，请向经纪商确认。
* **需要先订阅：**调用 `market_book_add` 前必须先调用 `market_book_add`。
* **必须先选中交易品种：**订阅前请确认交易品种已加入 Market Watch。
* **务必取消订阅：**使用完毕后调用 `market_book_release` 释放资源。
* **数据为空：**没有可用 DOM 数据或尚未订阅时，会返回空列表。
* **Async 方法：**所有 DOM 操作都是 async 方法，请使用 `await` 调用。
* **自动重连：**所有方法都通过 `execute_with_reconnect` 内置重连机制。
* **按交易品种管理：**每个交易品种都需要单独订阅或取消订阅。
* **类型 枚举：**`MrpcMqlBookInfo` 中，type 为 0 和 2 表示 SELL 订单，1 和 3 表示 BUY 订单。
* **交易量字段：**请使用 `volume_real`（double），不要使用 `volume`（int64）。
* **实时数据：**DOM 会实时更新；监控时请反复调用 `market_book_get`。

---

## 🟢 简要示例

```python
import asyncio
from MetaRpcMT5 import MT5Account

# 订阅 DOM
async def subscribe_dom():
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
        # 订阅 EURUSD 的 DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] 已订阅 EURUSD 的 DOM")
        else:
            print(f"[FAILED] 无法订阅")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# 获取 DOM 数据
async def get_dom():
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
        # 先订阅
        await account.market_book_add("EURUSD")

        # 获取 DOM 快照
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD 共有 {len(dom_data.mql_book_infos)} 个档位")

        for entry in dom_data.mql_book_infos[:5]:  # Show first 5
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} 交易量：{entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# 取消 DOM 订阅
async def unsubscribe_dom():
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
        # 订阅
        await account.market_book_add("EURUSD")

        # 执行分析……
        dom_data = await account.market_book_get("EURUSD")
        print(f"[分析] {len(dom_data.mql_book_infos)} 个档位")

        # 使用完毕后取消订阅
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM 已释放")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# 完整的 DOM 操作流程
async def dom_workflow():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # 1. 订阅 DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] 无法订阅 {symbol}")
            return

        print(f"[1] 已订阅 {symbol} 的 DOM")

        # 2. Monitor DOM for 10 seconds
        print(f"[2] 正在监控 DOM……")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # 计算流动性
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] 档位数： {len(dom_data.mql_book_infos)}, "
                  f"BUY： {buy_volume:.2f}, SELL： {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Unsubscribe
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM 已成功释放")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# 分析 Bid/Ask Spread
async def analyze_spread():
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
        symbol = "EURUSD"

        # 订阅并获取 DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # 分别统计 BUY 和 SELL 订单
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  最佳 Bid： {best_bid.price:.5f}")
            print(f"  最佳 Ask： {best_ask.price:.5f}")
            print(f"  点差： {spread_pips:.1f} pip）")

        # 清理资源
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# 监控多个交易品种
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

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # 订阅所有交易品种
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[已订阅] {symbol}")

        # 监控所有交易品种
        print("\n[监控中] 所有交易品种的 DOM：")

        for _ in range(5):  # Monitor for 5 iterations
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} 档位数： {len(dom_data.mql_book_infos):<4} "
                      f"BUY： {buy_volume:>8.2f}  SELL： {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # 取消所有交易品种的订阅
        print("\n[正在取消订阅] 所有订阅……")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# 用于自动清理的上下文管理器
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """自动清理 DOM 订阅的 context manager"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"订阅失败： {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)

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
        # 退出时会自动取消 DOM 订阅
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} 个档位")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# 查找关键流动性价位
async def find_key_levels():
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
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # 查找成交量最高的 5 个档位
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[关键价位] {symbol} - 成交量最高的 5 个档位：\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} 手")

        # 清理资源
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 另请参阅

* **交易品种：** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - 订阅前将交易品种加入 Market Watch
* **价格：** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - 获取当前 tick 价格
* **Streaming：** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - 实时 tick stream
