# 获取市场深度数据

> **请求：** 获取已订阅交易品种当前的市场深度（订单簿）数据。

**API 信息：**

* **Python API：** `MT5Account.market_book_get(...)` （定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.MarketInfo`
* **Proto 定义：** `MarketBookGet` （定义于 `mt5-term-api-market-info.proto`）
* **此方法中的枚举：** 1 个枚举，包含 4 个常量（1 个输出）

### RPC

* **服务：** `mt5_term_api.MarketInfo`
* **方法：** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **底层客户端（自动生成）：** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        获取指定交易品种当前的市场深度（DOM）数据。

        返回值：
            MarketBookGetData：包含该交易品种 DOM 档位的列表。
        """
```

**请求消息：**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // 交易品种名称
}
```

---

## 🔽 输入

| 参数                 | 类型                           | 描述                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | 交易品种名称 （例如 "EURUSD"）                  |
| `deadline`           | `Optional[datetime]`           | 操作的截止时间（可选）         |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用于取消请求的事件（可选）        |

---

## ⬆️ 输出

返回 `MarketBookGetData` 对象。

**MarketBookGetData 字段：**

| 字段                   | 类型                     | 描述                          |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | 订单簿条目列表           |

**MrpcMqlBookInfo 字段：**

| 字段                   | 类型      | 描述                          |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | 订单类型（enum）                   |
| `price`                | `double`  | 价格档位                          |
| `volume`               | `int64`   | 交易量（手，旧字段）              |
| `volume_real`          | `double`  | 实际交易量（手）                  |

---

## 🧱 相关枚举（来自 proto）

### `BookType`

用于在 `MrpcMqlBookInfo` 中表示订单簿条目的类型。

| 常量名称                | 值    | 描述                          |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | SELL 订单                           |
| `BOOK_TYPE_BUY`         | 1     | BUY 订单                            |
| `BOOK_TYPE_SELL_MARKET` | 2     | 按市价卖出的订单           |
| `BOOK_TYPE_BUY_MARKET`  | 3     | 按市价买入的订单            |

**用法：**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# 访问枚举值
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 核心要点

* **功能：** 获取指定交易品种当前的 Level 2 市场数据（订单簿）。
* **用途。** 分析市场深度、Bid/Ask 流动性和订单流。
* **需要先订阅。** 必须先调用 `market_book_add`。

---

## 🎯 用途

此方法可用于：

* 获取当前 DOM 快照
* 分析 Bid/Ask 流动性档位
* 监控订单簿深度
* 识别支撑位和阻力位
* 计算各价格档位的交易量
* 发现大额订单（识别冰山订单）
* 分析市场微观结构

---

## 📚 教程

如需逐行讲解和示例，请参阅：
**[MarketBookGet - 工作原理](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 说明与提示

* **自动重连：**所有 `MT5Account` 方法都内置了保护机制，可通过 `execute_with_reconnect` 自动处理暂时性的 gRPC 错误 并自动重连。
* **需要先订阅：**调用此方法前必须先调用 `market_book_add`。
* **数据为空：**没有可用 DOM 数据时会返回空列表。
* **经纪商支持：**并非所有经纪商都提供 DOM 数据。
* **实时快照：**返回请求发起时的当前状态。
* **交易量字段：**请使用 `volume_real`（double），不要使用 `volume`（int64）。
* **价格档位：**按价格排序，最优 Bid/Ask 排在前面。

---

## 🔗 使用示例

### 1）获取当前 DOM 数据

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # 首先订阅 DOM
        await account.market_book_add("EURUSD")

        # 获取 DOM 数据
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD 市场深度:")
        print(f"档位总数： {len(dom_data.mql_book_infos)}\n")

        print(f"{'类型':<10} {'价格':<15} {'成交量':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # 显示前 10 个 个档位
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2）分析 Bid/Ask Spread

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

        if not dom_data.mql_book_infos:
            print(f"[WARNING] 没有可用的 DOM 数据： {symbol}")
            return

        # 分别统计 BUY 和 SELL 订单
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[价差分析] {symbol}")
            print(f"  最佳 Bid： {best_bid.price:.5f}（成交量： {best_bid.volume_real:.2f})")
            print(f"  最佳 Ask： {best_ask.price:.5f}（成交量： {best_ask.volume_real:.2f})")
            print(f"  点差： {spread:.5f} （{spread_pips:.1f} pip）")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3）计算总流动性

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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

        # 按方向计算交易量总和
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  DOM 档位总数： {len(dom_data.mql_book_infos)}")
        print(f"  BUY 方向成交量： {buy_volume:.2f} 手")
        print(f"  SELL 方向成交量： {sell_volume:.2f} 手")
        print(f"  总成交量： {total_volume:.2f} 手")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY： {buy_percent:.1f}% | SELL： {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] BUY 方向流动性强")
            elif sell_percent > 60:
                print("  [SIGNAL] SELL 方向流动性强")
            else:
                print("  [SIGNAL] 流动性均衡")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4）查找支撑位和阻力位

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[关键价位] {symbol} - 成交量最高的档位：\n")
        print(f"{'排名':<6} {'类型':<10} {'价格':<15} {'成交量':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] 大额成交量聚集区可能形成支撑位或阻力位")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5）监控 DOM 买卖力量失衡

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """在指定时长内监控 DOM 买卖盘失衡"""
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
        print(f"[监控中] {symbol} DOM imbalance ，持续 {duration} 秒\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # 计算不平衡度
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # 清屏
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM 不平衡度 ===\n")
                print(f"BUY：  {buy_volume:>8.2f} 手")
                print(f"SELL： {sell_volume:>8.2f} 手")
                print(f"\n不平衡度： {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] 买方压力强")
                elif imbalance < -20:
                    print("\n[SIGNAL] 卖方压力强")
                else:
                    print("\n[SIGNAL] 市场平衡")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] 监控已结束")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6）按价格分析交易量（VAP）

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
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

        # 按价格区间统计交易量（例如每 5 pip 一个区间）
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # 将价格舍入到最近的区间
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # 按价格排序
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[各价位成交量] {symbol} ({pip_range} pip 区间)\n")
        print(f"{'价格区间':<20} {'成交量':<15} {'柱状图':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Show top 15 bins
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} 手  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 另请参阅

* [MarketBookAdd](./market_book_add.md) - 订阅 DOM 更新
* [MarketBookRelease](./market_book_release.md) - 取消订阅 DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - 获取当前 tick 价格
