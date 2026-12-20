# 訂閱市場深度 (DOM)

> **請求：** 訂閱某商品的市場深度（訂單簿）更新。

**API 資訊：**

* **Python API：** `MT5Account.market_book_add(...)`（定義於 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC service：** `mt5_term_api.MarketInfo`
* **Proto 定義：** `MarketBookAdd`（定義於 `mt5-term-api-market-info.proto`）
* **此方法中的 Enum：** 0 個 enum（簡單的 boolean 結果）

### RPC

* **Service：** `mt5_term_api.MarketInfo`
* **Method：** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **低階 client（generated）：** `MarketInfoStub.MarketBookAdd(request, metadata)`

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
        開啟某商品的市場深度 (DOM) 並訂閱更新。

        Returns:
            MarketBookAddData: 訂閱結果。
        """
```

**Request 訊息：**

```protobuf
MarketBookAddRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 輸入

| 參數                 | 類型                           | 說明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | 商品名稱（例如 "EURUSD"）                     |
| `deadline`           | `Optional[datetime]`           | 操作的截止時間（選填）                        |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用於取消請求的 event（選填）                  |

---

## ⬆️ 輸出

回傳 `MarketBookAddData` 物件。

**MarketBookAddData 欄位：**

| 欄位                   | 類型   | 說明                                 |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | 訂閱成功則為 True                    |

---

## 💬 重點精華

* **這是什麼。** 訂閱某商品的 Level 2 市場資料（訂單簿）。
* **為何需要。** 在呼叫 `market_book_get` 擷取 DOM 資料前必須先訂閱。
* **一次性訂閱。** 每個商品呼叫一次，然後使用 `market_book_get` 取得資料。

---

## 🎯 用途

用它來：

* 訂閱市場深度 (DOM) 更新
* 啟用某商品的 Level 2 資料存取
* 為訂單簿分析做準備
* 監控 bid/ask 流動性層級
* 分析市場微結構

---

## 📚 教學

如需含範例的逐行詳細說明，請見：
**[market_book_add - 運作原理](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 注意事項與提示

* **自動重新連線：** 所有 `MT5Account` 方法都內建防護機制，可透過 `execute_with_reconnect` 在遇到短暫的 gRPC error 時自動重新連線。
* **需要訂閱：** 在 `market_book_get` 之前必須先呼叫此方法。
* **商品必須已選取：** 訂閱前請確保商品已在 Market Watch 中。
* **券商支援：** 並非所有券商都提供 DOM 資料。
* **資源清理：** 完成後呼叫 `market_book_release` 以取消訂閱。
* **單次訂閱：** 每個商品只需訂閱一次。
* **檢查是否成功：** 務必驗證 `opened_successfully == True`。

---

## 🔗 使用範例

### 1) 訂閱 EURUSD 的 DOM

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
        # 訂閱 DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[成功] 已訂閱 EURUSD DOM")
        else:
            print(f"[失敗] 無法訂閱 DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) 訂閱並驗證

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

        # 首先，確保商品已在 Market Watch 中選取
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] 商品 {symbol} 已在 Market Watch 中選取")

        # 現在訂閱 DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] 已成功訂閱 {symbol} DOM")

            # 透過取得 DOM 資料來驗證
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM 有 {len(dom_data.mql_book_infos)} 個層級")
        else:
            print(f"[2] 訂閱 DOM 失敗")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) 訂閱多個商品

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
                print(f"[OK] {symbol} - DOM 已訂閱")
            else:
                print(f"[FAIL] {symbol} - 無法訂閱")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) 含 error 處理的訂閱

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
        # 訂閱 DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[成功] 已訂閱 {symbol} DOM")
            return True
        else:
            print(f"[警告] 訂閱回傳 false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API 錯誤] {e}")
        return False

    except Exception as e:
        print(f"[錯誤] 非預期的 error: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) 檢查券商 DOM 支援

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
        print("檢查各商品的 DOM 支援:\n")
        print(f"{'商品':<10} {'DOM 支援':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # 嘗試取得 DOM 資料
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'支援 ('+str(len(dom_data.mql_book_infos))+' 個層級)':<15}")
                    else:
                        print(f"{symbol:<10} {'無資料':<15}")

                    # 清理
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'不支援':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'錯誤':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) 訂閱並監控 DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """訂閱並監控 DOM 達指定時長"""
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
        # 訂閱 DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[失敗] 無法訂閱 {symbol} DOM")
            return

        print(f"[已訂閱] 監控 {symbol} DOM 達 {duration} 秒\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # 取得目前的 DOM 狀態
            dom_data = await account.market_book_get(symbol)

            # 清除畫面
            print("\033[2J\033[H")

            print(f"=== {symbol} 市場深度 ===")
            print(f"總層級數: {len(dom_data.mql_book_infos)}\n")

            print(f"{'類型':<10} {'價格':<15} {'成交量':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # 顯示前 10 個層級
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # 每秒更新

        # 完成後取消訂閱
        await account.market_book_release(symbol)
        print(f"\n[已取消訂閱] 已停止監控 {symbol} DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 另請參閱

* [MarketBookGet](./market_book_get.md) - 取得目前的 DOM 資料
* [MarketBookRelease](./market_book_release.md) - 取消訂閱 DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - 將商品加入 Market Watch
