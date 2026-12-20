# 平倉部位或訂單

> **請求：** 平倉市價部位或刪除掛單。

**API 資訊：**

* **Python API：** `MT5Account.order_close(...)`（定義於 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服務：** `mt5_term_api.TradingHelper`
* **Proto 定義：** `OrderClose`（定義於 `mt5-term-api-trading-helper.proto`）
* **本方法中的列舉：** 1 個列舉，含 3 個常數（1 個輸出）

### RPC

* **服務：** `mt5_term_api.TradingHelper`
* **方法：** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **低階用戶端（產生的）：** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 重點摘要

* **它是什麼。** 平倉市價部位或刪除掛單。
* **為何需要它。** 出場部位或取消掛單。
* **部分平倉。** 將 volume 設為小於部位量以部分平倉，或設為 0 以全部平倉。

---

## 🎯 用途

用它來：

* 完全或部分平倉市價部位
* 刪除掛單
* 快速出場虧損部位
* 為獲利部位獲利了結
* 取消未成交的掛單


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        以非同步方式平倉市價單或掛單。

        Returns:
            OrderCloseData: 平倉結果與回傳代碼。
        """
```

**請求訊息：**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 輸入

| 參數                 | 型別                           | 說明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | 平倉請求（見上方欄位）                        |
| `deadline`           | `Optional[datetime]`           | 操作的截止時間（選用）                        |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用於取消請求的事件（選用）                    |

---

## ⬆️ 輸出

回傳 `OrderCloseData` 物件。

**OrderCloseData 欄位：**

| 欄位                          | 型別      | 說明                                 |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | 回傳代碼（10009 = 成功）             |
| `returned_string_code`        | `string`  | 字串回傳代碼                         |
| `returned_code_description`   | `string`  | 回傳代碼說明                         |
| `close_mode`                  | `int32`   | 所使用的平倉模式                     |

---

## 🧱 相關列舉（來自 proto）

### `MRPC_ORDER_CLOSE_MODE`

用於 `OrderCloseData` 以指出平倉模式。

| 常數名稱                           | 值    | 說明                                 |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | 完全平倉部位                         |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | 部分平倉部位                         |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | 移除掛單                             |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# 存取列舉值
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 教學

如需含範例的逐行詳細說明，請參閱：
**[OrderClose - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 注意事項與提示

* **自動重新連線：** 所有 `MT5Account` 方法都內建保護機制，可透過 `execute_with_reconnect` 在暫時性 gRPC 錯誤時自動重新連線。
* **回傳代碼：** 務必檢查 `returned_code == 10009` 以確認成功。
* **全部平倉：** 將 `volume = 0` 以平倉整個部位。
* **部分平倉：** 將 `volume` 設為特定數量以部分平倉。
* **滑價：** 為市價部位設定適當的滑價，以容許價格移動。
* **掛單：** 平倉掛單時會忽略滑價。
* **Ticket 編號：** 若要平倉 **部位**，請使用部位 ticket（`opened_orders().position_infos`）；若要刪除 **掛單**，請使用訂單 ticket（`opened_orders().opened_orders`）。它不是 `order_send` 的 `deal`。
  
---

## 🔗 使用範例

### 1) 完全平倉部位

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # 平倉 ticket 為 123456 的部位
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = 全部平倉
            slippage=20  # 最大滑價 20 points
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 部位已平倉！")
            print(f"  模式: {result.close_mode}")
        else:
            print(f"[FAILED] 代碼: {result.returned_code}")
            print(f"  說明: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) 平倉所有未平倉部位

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # 取得所有未平倉部位
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # 平倉每個部位
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # 全部平倉
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] 部位 #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] 部位 #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] 已平倉: {closed_count}, 失敗: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) 部分平倉部位

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # 平倉 0.10 lot 部位的一半
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # 平倉 0.05 lots
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 部分平倉已執行！")
            print(f"  已平倉量: 0.05 lots")
            print(f"  剩餘: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) 刪除掛單

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # 刪除掛單
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # 掛單不使用滑價
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 掛單已刪除！")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) 依商品平倉部位

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # 取得所有未平倉部位
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # 平倉特定商品的部位
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[CLOSED] {symbol} 部位 #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] 已平倉: {len(closed)}, 失敗: {len(failed)}")

    finally:
        await account.channel.close()

# 平倉所有 EURUSD 部位
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) 含重試與 error 處理的平倉

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")
            # 在（重新）送出平倉前，確認部位仍開啟中
            # （以防 ticket 已平倉或過期）。
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] 部位 #{ticket} 已不再開啟；無需平倉。")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # 重試時容許較高的滑價
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] 已在第 {attempt} 次嘗試平倉部位！")
                    return True
                else:
                    print(f"[FAILED] 代碼: {result.returned_code}")
                    print(f"  說明: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  1 秒後重試...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] 經過 {max_retries} 次嘗試後仍無法平倉部位")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 另請參閱

* [OrderSend](./order_send.md) - 開倉部位
* [OrderModify](./order_modify.md) - 修改部位/訂單
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - 取得未平倉部位
