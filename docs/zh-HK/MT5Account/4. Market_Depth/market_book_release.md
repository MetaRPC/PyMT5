# 取消訂閱市場深度

> **請求：** 取消訂閱某個品種的市場深度（委託簿）更新。

**API 資訊：**

* **Python API：** `MT5Account.market_book_release(...)`（定義喺 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC service：** `mt5_term_api.MarketInfo`
* **Proto 定義：** `MarketBookRelease`（定義喺 `mt5-term-api-market-info.proto`）
* **此方法中的 Enum：** 0 個 enum（簡單嘅 boolean 結果）

### RPC

* **Service：** `mt5_term_api.MarketInfo`
* **Method：** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **低階 client（generated）：** `MarketInfoStub.MarketBookRelease(request, metadata)`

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
        關閉某個品種的市場深度 (DOM) 並取消訂閱更新。

        Returns:
            MarketBookReleaseData: 取消訂閱結果。
        """
```

**Request 訊息：**

```protobuf
MarketBookReleaseRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 輸入

| 參數                 | 類型                           | 說明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | 品種名稱（例如 "EURUSD"）                     |
| `deadline`           | `Optional[datetime]`           | 操作截止時間（選填）                        |
| `cancellation_event` | `Optional[asyncio.Event]`      | 取消請求用嘅 event（選填）                  |

---

## ⬆️ 輸出

回傳 `MarketBookReleaseData` 物件。

**MarketBookReleaseData 欄位：**

| 欄位                   | 類型   | 說明                                 |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | 取消訂閱成功就係 True                |

---

## 💬 重點精華

* **係咩。** 取消訂閱某個品種的 Level 2 市場資料（委託簿）。
* **點解要。** 唔再需要嗰陣清理資源並停止接收 DOM 更新。
* **最佳做法。** 做完 DOM 監控之後務必 call 釋放資源。

---

## 🎯 用途

用佢嚟：

* 取消訂閱 DOM 更新
* 釋放系統資源
* 在 DOM 分析後清理
* 停止市場深度監控
* 管理訂閱生命週期
* 減少頻寬使用

---

## 📚 教學

想要逐行講解同範例，睇：
**[MarketBookRelease - 運作原理](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 注意事項同提示

* **自動重新連線：** 所有 `MT5Account` 方法都內建保護，可以透過 `execute_with_reconnect` 碰到一時嘅 gRPC error 時自動重新連線。
* **清理資源：** 完成 DOM 監控後務必呼叫此方法。
* **未訂閱也不會出錯：** 就算目前未訂閱，照樣 call 都安全。
* **逐品種處理：** 每個品種一定要逐個釋放。
* **與 add 成對：** 每個 `market_book_add` 都應有對應的 `market_book_release`。
* **工作階段清理：** 訂閱會一直去到明確釋放或工作階段結束為止。
* **檢查有冇成功：** 務必確認 `closed_successfully == True`。

---

## 🔗 使用範例

### 1) 基本取消訂閱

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

        # 訂閱 DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[已訂閱] {symbol} DOM")

        # 做一些分析...
        dom_data = await account.market_book_get(symbol)
        print(f"[分析] {len(dom_data.mql_book_infos)} 個 DOM 層級")

        # 做完之後取消訂閱
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[已取消訂閱] {symbol} DOM 已釋放")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Context manager 模式

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """用嚟自動清理 DOM 訂閱的 context manager"""
    try:
        # 訂閱
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"搞唔到訂閱 {symbol} DOM")

        print(f"[已訂閱] {symbol} DOM")
        yield
    finally:
        # 離開嗰陣務必釋放
        await account.market_book_release(symbol)
        print(f"[已釋放] {symbol} DOM")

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
            # DOM 在呢度為啟用狀態
            dom_data = await account.market_book_get("EURUSD")
            print(f"[分析] {len(dom_data.mql_book_infos)} 個 DOM 層級")
        # DOM 在呢度自動釋放

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) 釋放多個品種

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
        # 訂閱多個品種
        print("[訂閱中] 多個品種...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} 已訂閱")

        # 做分析...
        await asyncio.sleep(5)

        # 釋放所有品種
        print("\n[釋放中] 所有訂閱...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} 已釋放")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Error 處理與清理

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
        # 訂閱
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[錯誤] 搞唔到訂閱 {symbol}")
            return

        subscribed = True
        print(f"[已訂閱] {symbol} DOM")

        # 執行分析
        dom_data = await account.market_book_get(symbol)
        print(f"[分析] {len(dom_data.mql_book_infos)} 個層級")

    except ApiExceptionMT5 as e:
        print(f"[API 錯誤] {e}")

    except Exception as e:
        print(f"[錯誤] 意料之外嘅 error: {e}")

    finally:
        # 如果已經訂閱就要清理
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[清理] {symbol} DOM 已成功釋放")
                else:
                    print(f"[警告] 搞唔到釋放 {symbol} DOM")
            except Exception as e:
                print(f"[清理錯誤] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) 訂閱管理器類別

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """訂閱 DOM 並做追蹤"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[已訂閱] {symbol} (總計: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[失敗] 搞唔到訂閱 {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """取消訂閱 DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[警告] {symbol} 不在用緊嘅訂閱內")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[已取消訂閱] {symbol} (剩餘: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[失敗] 搞唔到取消訂閱 {symbol}")
            return False

    async def release_all(self):
        """釋放所有用緊嘅訂閱"""
        print(f"[釋放中] 全部 {len(self.active_subscriptions)} 個訂閱...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[完成] 所有訂閱已釋放")

    def list_active(self):
        """列出所有用緊嘅訂閱"""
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
        # 訂閱多個品種
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[啟用中] 訂閱: {manager.list_active()}")

        # 做分析...
        await asyncio.sleep(5)

        # 釋放特定品種
        await manager.unsubscribe("GBPUSD")

        # 釋放所有剩餘的
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) 臨時 DOM 快照helper 函式

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    用嚟快速攞 DOM 快照並自動清理的helper 函式。
    訂閱 -> 攞資料 -> 釋放
    """
    try:
        # 訂閱
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[錯誤] 搞唔到訂閱 {symbol}")
            return None

        # 攞 DOM 資料
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # 務必釋放
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[警告] 清理 error: {e}")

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
            print(f"\n[快照] 攞 {symbol} DOM...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  層級: {len(dom_data.mql_book_infos)}")
                print(f"  BUY 成交量: {buy_volume:.2f} lots")
                print(f"  SELL 成交量: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # 快照之間稍作暫停

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 仲可以睇

* [MarketBookAdd](./market_book_add.md) - 訂閱 DOM 更新
* [MarketBookGet](./market_book_get.md) - 攞 DOM 資料
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - 管理 Market Watch 品種
