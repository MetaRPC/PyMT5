# 取消市场深度订阅

> **请求：** 取消订阅指定交易品种的市场深度（订单簿）更新。

**API 信息：**

* **Python API：** `MT5Account.market_book_release(...)` （定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.MarketInfo`
* **Proto 定义：** `MarketBookRelease` （定义于 `mt5-term-api-market-info.proto`）
* **此方法中的枚举：** 0 个枚举（简单布尔值结果）

### RPC

* **服务：** `mt5_term_api.MarketInfo`
* **方法：** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **底层客户端（自动生成）：** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        关闭指定交易品种的市场深度（DOM）并取消订阅更新。

        返回值：
            MarketBookReleaseData：取消订阅的结果。
        """
```

**请求消息：**

```protobuf
MarketBookReleaseRequest {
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

返回 `MarketBookReleaseData` 对象。

**MarketBookReleaseData 字段：**

| 字段                   | 类型   | 描述                          |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | 取消订阅成功时为 True|

---

## 💬 核心要点

* **功能：** 取消订阅指定交易品种的 Level 2 市场数据（订单簿）。
* **用途。** 不再需要 DOM 更新时，清理资源并停止接收更新。
* **最佳实践。** DOM 监控结束后务必调用此方法释放资源。

---

## 🎯 用途

此方法可用于：

* 取消订阅 DOM 更新
* 释放系统资源
* 完成 DOM 分析后的清理工作
* 停止监控市场深度
* 管理订阅生命周期
* 减少带宽占用

---

## 📚 教程

如需逐行讲解和示例，请参阅：
**[MarketBookRelease - 工作原理](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 说明与提示

* **自动重连：**所有 `MT5Account` 方法都内置了保护机制，可通过 `execute_with_reconnect` 自动处理暂时性的 gRPC 错误 并自动重连。
* **资源清理：**DOM 监控结束后务必调用此方法。
* **未订阅时调用也不会报错：**即使当前没有订阅，调用此方法也是安全的。
* **按交易品种分别处理：**每个交易品种都必须单独取消订阅。
* **与 add 配对使用：**每次调用 `market_book_add` 后，都应对应调用一次 `market_book_release`。
* **会话清理：**订阅会一直保留，直到显式取消或会话结束。
* **检查是否成功：** 务必确认 `closed_successfully == True`.

---

## 🔗 使用示例

### 1）基本取消订阅

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        symbol = "EURUSD"

        # 订阅 DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[已订阅] {symbol} DOM")

        # 执行分析……
        dom_data = await account.market_book_get(symbol)
        print(f"[分析] {len(dom_data.mql_book_infos)} DOM 档位")

        # 使用完毕后取消订阅
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[已取消订阅] {symbol} DOM 已释放")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2）上下文管理器用法

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """自动清理 DOM 订阅的 context manager"""
    try:
        # 订阅
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"订阅失败： {symbol} DOM")

        print(f"[已订阅] {symbol} DOM")
        yield
    finally:
        # 退出时务必释放订阅
        await account.market_book_release(symbol)
        print(f"[已释放] {symbol} DOM")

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
        async with dom_subscription(account, "EURUSD"):
            # 在此处 DOM 订阅处于活动状态
            dom_data = await account.market_book_get("EURUSD")
            print(f"[分析] {len(dom_data.mql_book_infos)} DOM 档位")
        # 此处会自动取消 DOM 订阅

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3）取消多个交易品种的订阅

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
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
        # 订阅多个交易品种
        print("[正在订阅] 正在处理多个交易品种……")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} 已订阅")

        # 执行分析……
        await asyncio.sleep(5)

        # 释放所有交易品种的订阅
        print("\n[正在取消订阅] 所有订阅……")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} 已释放")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4）错误处理与资源清理

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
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
    subscribed = False

    try:
        # 订阅
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] 订阅失败： {symbol}")
            return

        subscribed = True
        print(f"[已订阅] {symbol} DOM")

        # 执行分析
        dom_data = await account.market_book_get(symbol)
        print(f"[分析] {len(dom_data.mql_book_infos)} 个档位")

    except ApiExceptionMT5 as e:
        print(f"[API 错误] {e}")

    except Exception as e:
        print(f"[ERROR] 发生意外错误：{e}")

    finally:
        # 如果已订阅，务必清理资源
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] {symbol} DOM 已成功释放")
                else:
                    print(f"[WARNING] 取消 {symbol} 的 DOM 订阅失败")
            except Exception as e:
                print(f"[清理错误] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5）订阅管理器类

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """订阅 DOM 并跟踪状态"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[已订阅] {symbol}（订阅总数：{len(self.active_subscriptions)}）")
            return True
        else:
            print(f"[FAILED] 无法订阅 {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """取消订阅 DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} 未在活动订阅中")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[已取消订阅] {symbol} (剩余： {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] 无法取消 {symbol} 的订阅")
            return False

    async def release_all(self):
        """释放所有活动订阅"""
        print(f"[正在取消订阅] 正在释放全部 {len(self.active_subscriptions)} 个订阅……")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] 所有订阅均已释放")

    def list_active(self):
        """列出所有活动订阅"""
        return list(self.active_subscriptions)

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

    manager = DOMSubscriptionManager(account)

    try:
        # 订阅多个交易品种
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] 订阅列表： {manager.list_active()}")

        # 执行分析……
        await asyncio.sleep(5)

        # 释放指定交易品种的订阅
        await manager.unsubscribe("GBPUSD")

        # 释放其余所有订阅
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6）临时获取 DOM 快照的辅助函数

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Helper function to get a quick DOM snapshot with automatic cleanup.
    订阅 -> Get data -> Release
    """
    try:
        # 订阅
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] 订阅失败： {symbol}")
            return None

        # 获取 DOM 数据
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # 务必取消订阅
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] 清理资源时发生错误： {e}")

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
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[快照] 正在获取 {symbol} DOM...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  档位数： {len(dom_data.mql_book_infos)}")
                print(f"  BUY 方向成交量: {buy_volume:.2f} 手")
                print(f"  SELL 方向成交量: {sell_volume:.2f} 手")

            await asyncio.sleep(1)  # 快照之间短暂停顿

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 另请参阅

* [MarketBookAdd](./market_book_add.md) - 订阅 DOM 更新
* [MarketBookGet](./market_book_get.md) - 获取 DOM 数据
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - 管理 Market Watch 中的交易品种
