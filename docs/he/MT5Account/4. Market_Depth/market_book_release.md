# 取消מנוי市場深度

> **בקשה:** 取消מנוי某סימבול的市場深度（訂單簿）更新。

**מידע על ה-API:**

* **Python API:** `MT5Account.market_book_release(...)`(מוגדר ב- `MT5Account`）
* **שירות gRPC:** `mt5_term_api.MarketInfo`
* **הגדרת Proto:** `MarketBookRelease`(מוגדר ב- `mt5-term-api-market-info.proto`）
* **Enums במתודה זו:** 0 個 enum（簡單的 boolean 結果）

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **לקוח ברמה נמוכה (generated):** `MarketInfoStub.MarketBookRelease(request, metadata)`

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
        關閉某סימבול的市場深度 (DOM) 並取消מנוי更新。

        Returns:
            MarketBookReleaseData: 取消מנוי結果。
        """
```

**הודעת Request：**

```protobuf
MarketBookReleaseRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 קלט

|參數|類型|說明|
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          |סימבול名稱(למשל "EURUSD"）|
| `deadline`           | `Optional[datetime]`           |操作的截止時間（אופציונלי）|
| `cancellation_event` | `Optional[asyncio.Event]`      |用於取消請求的 event（אופציונלי）|

---

## ⬆️ פלט

מחזיר `MarketBookReleaseData` אובייקט。

**MarketBookReleaseData 欄位：**

|欄位|類型|說明|
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` |取消מנויהצלחה אם True|

---

## 💬 עיקרי הדברים

* **מה זה.**** 取消מנוי某סימבול的 Level 2 市場資料（訂單簿）。
* **למה זה צריך。** 在不再需要時清理資源並停止接收 DOM 更新。
* **最佳實務。** 完成 DOM 監控後務必呼叫以釋放資源。

---

## 🎯 שימושים

כדאי להשתמש כדי:

* 取消מנוי DOM 更新
* 釋放系統資源
* 在 DOM 分析後清理
* 停止市場深度監控
* 管理מנוי生命週期
* 降低頻寬使用

---

## 📚 מדריך

להסבר שורה-אחר-שורה עם דוגמאות, ראו:
**[MarketBookRelease - 運作原理](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 הערות וטיפים

* **חיבור מחדש אוטומטי:** 所有 `MT5Account` 方法都內建防護機制，可透過 `execute_with_reconnect` 在遇到短暫的 gRPC error 時自動重新連線。
* **資源清理：** 完成 DOM 監控後務必呼叫此方法。
* **未מנוי也不會出錯：** 即使目前未מנוי，呼叫也是安全的。
* **逐סימבול處理：** 每個סימבול必須分別釋放。
* **與 add 成對：** 每個 `market_book_add` 都應有對應的 `market_book_release`。
* **工作階段清理：** מנוי會持續到明確釋放或工作階段結束為止。
* **檢查是否成功：** 務必驗證 `closed_successfully == True`。

---

## 🔗 דוגמאות שימוש

### 1) 基本取消מנוי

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

        # מנוי DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[已מנוי] {symbol} DOM")

        # 進行一些分析...
        dom_data = await account.market_book_get(symbol)
        print(f"[分析] {len(dom_data.mql_book_infos)} 個 DOM 層級")

        # 完成後取消מנוי
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[已取消מנוי] {symbol} DOM 已釋放")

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
    """用於自動清理 DOM מנוי的 context manager"""
    try:
        # מנוי
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"無法מנוי {symbol} DOM")

        print(f"[已מנוי] {symbol} DOM")
        yield
    finally:
        # 離開時務必釋放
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
            # DOM 在此處為啟用狀態
            dom_data = await account.market_book_get("EURUSD")
            print(f"[分析] {len(dom_data.mql_book_infos)} 個 DOM 層級")
        # DOM 在此處自動釋放

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) 釋放多個סימבול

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
        # מנוי多個סימבול
        print("[מנוי中] 多個סימבול...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} 已מנוי")

        # 進行分析...
        await asyncio.sleep(5)

        # 釋放所有סימבול
        print("\n[釋放中] 所有מנוי...")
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
        # מנוי
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[錯誤] 無法מנוי {symbol}")
            return

        subscribed = True
        print(f"[已מנוי] {symbol} DOM")

        # 執行分析
        dom_data = await account.market_book_get(symbol)
        print(f"[分析] {len(dom_data.mql_book_infos)} 個層級")

    except ApiExceptionMT5 as e:
        print(f"[API 錯誤] {e}")

    except Exception as e:
        print(f"[錯誤] 非預期的 error: {e}")

    finally:
        # 若已מנוי則務必清理
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[清理] {symbol} DOM 已成功釋放")
                else:
                    print(f"[警告] 無法釋放 {symbol} DOM")
            except Exception as e:
                print(f"[清理錯誤] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) מנוי管理器類別

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """מנוי DOM 並進行追蹤"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[已מנוי] {symbol} (總計: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[失敗] 無法מנוי {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """取消מנוי DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[警告] {symbol} 不在啟用中的מנוי內")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[已取消מנוי] {symbol} (剩餘: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[失敗] 無法取消מנוי {symbol}")
            return False

    async def release_all(self):
        """釋放所有啟用中的מנוי"""
        print(f"[釋放中] 全部 {len(self.active_subscriptions)} 個מנוי...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[完成] 所有מנוי已釋放")

    def list_active(self):
        """列出所有啟用中的מנוי"""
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
        # מנוי多個סימבול
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[啟用中] מנוי: {manager.list_active()}")

        # 進行分析...
        await asyncio.sleep(5)

        # 釋放特定סימבול
        await manager.unsubscribe("GBPUSD")

        # 釋放所有剩餘的
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) 暫時性 DOM 快照輔助函式

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    用於快速取得 DOM 快照並自動清理的輔助函式。
    מנוי -> 取得資料 -> 釋放
    """
    try:
        # מנוי
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[錯誤] 無法מנוי {symbol}")
            return None

        # 取得 DOM 資料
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
            print(f"\n[快照] 取得 {symbol} DOM...")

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

## 📚 ראו גם

* [MarketBookAdd](./market_book_add.md) - מנוי DOM 更新
* [MarketBookGet](./market_book_get.md) - 取得 DOM 資料
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - 管理 Market Watch סימבול
