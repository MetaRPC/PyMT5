# 订阅市场深度（DOM）

> **请求：** 订阅指定交易品种的市场深度（订单簿）更新。

**API 信息：**

* **Python API：** `MT5Account.market_book_add(...)` （定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.MarketInfo`
* **Proto 定义：** `MarketBookAdd` （定义于 `mt5-term-api-market-info.proto`）
* **此方法中的枚举：** 0 个枚举（简单布尔值结果）

### RPC

* **服务：** `mt5_term_api.MarketInfo`
* **方法：** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **底层客户端（自动生成）：** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        为指定交易品种打开市场深度（DOM）并订阅更新。

        返回值：
            MarketBookAddData：订阅结果。
        """
```

**请求消息：**

```protobuf
MarketBookAddRequest {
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

返回 `MarketBookAddData` 对象。

**MarketBookAddData 字段：**

| 字段                   | 类型   | 描述                          |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | 订阅成功时为 True  |

---

## 💬 核心要点

* **功能：** 订阅指定交易品种的 Level 2 市场数据（订单簿）。
* **用途。** 必须先订阅，之后才能调用 `market_book_get` 获取 DOM 数据。
* **只需订阅一次。** 每个交易品种调用一次，然后使用 `market_book_get` 获取数据。

---

## 🎯 用途

此方法可用于：

* 订阅市场深度（DOM）更新
* 启用指定交易品种的 Level 2 数据访问
* 为订单簿分析做准备
* 监控 Bid/Ask 流动性档位
* 分析市场微观结构

---

## 📚 教程

如需逐行讲解和示例，请参阅：
**[market_book_add - 工作原理](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 说明与提示

* **自动重连：**所有 `MT5Account` 方法都内置了保护机制，可通过 `execute_with_reconnect` 自动处理暂时性的 gRPC 错误 并自动重连。
* **需要先订阅：**调用 `market_book_get` 前必须先调用此方法。
* **必须先选中交易品种：**订阅前请确认交易品种已加入 Market Watch。
* **经纪商支持：**并非所有经纪商都提供 DOM 数据。
* **资源清理：**使用完毕后调用 `market_book_release` 取消订阅。
* **只需订阅一次：**每个交易品种订阅一次即可。
* **确认结果：**务必检查 `opened_successfully == True`。

---

## 🔗 使用示例

### 1）订阅 EURUSD 的 DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # 订阅 DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] 已订阅 EURUSD 的 DOM")
        else:
            print(f"[FAILED] 无法订阅 DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2）订阅并确认结果

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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

        # 首先，确认该交易品种已加入 Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] 交易品种 {symbol} 已加入 Market Watch")

        # 现在订阅 DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] 已成功订阅 {symbol} DOM")

            # 获取 DOM 数据并确认订阅成功
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM 共有 {len(dom_data.mql_book_infos)} 个档位")
        else:
            print(f"[2] DOM 订阅失败")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3）订阅多个交易品种

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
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
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - DOM 已订阅")
            else:
                print(f"[FAIL] {symbol} - 无法订阅")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4）订阅并处理错误

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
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
        # 订阅 DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] 已订阅 {symbol} 的 DOM")
            return True
        else:
            print(f"[WARNING] 订阅未成功")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API 错误] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] 发生意外错误：{e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5）检查经纪商是否支持 DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("正在检查各交易品种是否支持 DOM：\n")
        print(f"{'交易品种':<10} {'DOM 支持情况':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # 尝试获取 DOM 数据
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'有（'+str(len(dom_data.mql_book_infos))+' 个档位）':<15}")
                    else:
                        print(f"{symbol:<10} {'无数据':<15}")

                    # 清理资源
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'不支持':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6）订阅并监控 DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """在指定时长内订阅并监控 DOM"""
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
        # 订阅 DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] 无法订阅 {symbol} DOM")
            return

        print(f"[已订阅] 正在监控 {symbol} DOM ，持续 {duration} 秒\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # 获取当前 DOM 状态
            dom_data = await account.market_book_get(symbol)

            # 清屏
            print("\033[2J\033[H")

            print(f"=== {symbol} 市场深度 ===")
            print(f"档位总数： {len(dom_data.mql_book_infos)}\n")

            print(f"{'类型':<10} {'价格':<15} {'成交量':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # 显示前 10 个 个档位
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Update every second

        # 使用完毕后取消订阅
        await account.market_book_release(symbol)
        print(f"\n[已取消订阅] 监控已停止 {symbol} DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 另请参阅

* [MarketBookGet](./market_book_get.md) - 获取当前 DOM 数据
* [MarketBookRelease](./market_book_release.md) - 取消订阅 DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - 将交易品种加入 Market Watch
