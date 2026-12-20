# 修改訂單或部位

> **請求：** 修改訂單/部位的 Stop Loss、Take Profit、價格或到期時間。

**API 資訊：**

* **Python API：** `MT5Account.order_modify(...)`（定義於 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服務：** `mt5_term_api.TradingHelper`
* **Proto 定義：** `OrderModify`（定義於 `mt5-term-api-trading-helper.proto`）
* **本方法中的列舉：** 1 個列舉，含 4 個常數（1 個輸入）

### RPC

* **服務：** `mt5_term_api.TradingHelper`
* **方法：** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **低階用戶端（產生的）：** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 重點摘要

* **它是什麼。** 修改現有訂單/部位的 SL/TP、價格或到期時間。
* **為何需要它。** 調整風險管理水準或掛單參數。
* **設為零。** 使用 0 以移除 SL 或 TP。

---

## 🎯 用途

用它來：

* 新增或修改 Stop Loss 水準
* 新增或修改 Take Profit 水準
* 變更掛單價格
* 更新訂單到期時間
* 調整移動停損
* 移除 SL/TP（設為 0）


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        以非同步方式修改現有訂單或部位。

        Returns:
            OrderModifyData: 包含更新後訂單/成交資訊的回應。
        """
```

**請求訊息：**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Order/position ticket to modify
  double stop_loss = 2;                          // New Stop Loss price (0 = remove)
  double take_profit = 3;                        // New Take Profit price (0 = remove)
  double price = 4;                              // New price (for pending orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // New expiration type
  google.protobuf.Timestamp expiration_time = 6;       // New expiration time
  double stop_limit = 8;                         // New stop limit price
}
```

---

## 🔽 輸入

| 參數                 | 型別                           | 說明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | 修改請求（見上方欄位）                        |
| `deadline`           | `Optional[datetime]`           | 操作的截止時間（選用）                        |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用於取消請求的事件（選用）                    |

---

## ⬆️ 輸出

回傳 `OrderModifyData` 物件。

**OrderModifyData 欄位：**

| 欄位                          | 型別      | 說明                                 |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | 回傳代碼（10009 = 成功）             |
| `returned_string_code`        | `string`  | 字串回傳代碼                         |
| `returned_code_description`   | `string`  | 回傳代碼說明                         |
| `deal`                        | `uint64`  | 成交 ticket（若已執行）              |
| `order`                       | `uint64`  | 訂單 ticket                          |
| `volume`                      | `double`  | 量                                   |
| `price`                       | `double`  | 執行價格                             |
| `bid`                         | `double`  | 目前 bid 價格                        |
| `ask`                         | `double`  | 目前 ask 價格                        |
| `comment`                     | `string`  | 券商註解                             |
| `request_id`                  | `uint64`  | 請求 ID                              |
| `ret_code_external`           | `uint32`  | 外部回傳代碼                         |

---

## 🧱 相關列舉（來自 proto）

### `TMT5_ENUM_ORDER_TYPE_TIME`

用於 `OrderModifyRequest` 以指定到期時間類型。

| 常數名稱                        | 值    | 說明                                 |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Good till specified date             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# 存取列舉值
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 教學

如需含範例的逐行詳細說明，請參閱：
**[OrderModify - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 注意事項與提示

* **自動重新連線：** 所有 `MT5Account` 方法都內建保護機制，可透過 `execute_with_reconnect` 在暫時性 gRPC 錯誤時自動重新連線。
* **設零以移除：** 將 `stop_loss=0` 或 `take_profit=0` 以移除它們。
* **保留某個水準：** 由於 0 會移除該水準，若要變更其中一個並保留另一個，請重新送出你想保留那個的目前值（從 `opened_orders().position_infos` 讀取）。
* **Ticket：** 部位請使用部位 ticket；掛單請使用訂單 ticket。`order_send` 的 `deal` 本身並非部位 ticket。
* **掛單：** 可修改掛單的價格與到期時間。
* **市價部位：** 市價部位僅能修改 SL/TP。
* **最小距離：** 券商會強制 SL/TP 與目前價格之間的最小距離。
* **凍結水準：** 無法修改過於接近市場價格的訂單（券商設定）。

---

## 🔗 使用範例

### 1) 為部位新增 Stop Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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
        # 取得目前價格
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # 將 SL 設在目前價格下方 50 pips
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # 修改部位以新增 SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 會移除 TP（若要保留，請傳入其目前的值）
            price=0         # 市價部位不使用
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] 已在 {sl_price:.5f} 新增 Stop Loss")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) 同時修改 SL 與 TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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
        # 取得目前價格
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # 30 pips SL
        new_tp = current_bid + (60 * pip_size)  # 60 pips TP（2:1 R:R）

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] 已修改 SL/TP！")
        print(f"  新 SL: {new_sl:.5f}")
        print(f"  新 TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) 移除 Stop Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # 將 SL 設為 0 以移除它
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # 移除 SL
            take_profit=0,   # 0 會移除 TP（若要保留，請傳入其目前的值）
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss 已移除！")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) 修改掛單價格

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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
        # 取得目前價格
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # 新的 BUY LIMIT 價格（目前下方 15 pips）
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # 掛單 ticket
            stop_loss=0,
            take_profit=0,
            price=new_price  # 新的進場價格
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] 掛單價格已更新為 {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) 移動停損實作

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # 取得目前價格
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # 計算新的 SL
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # 僅在新 SL 較高時更新（適用於 BUY）
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL 已更新為 {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # 每秒檢查一次

    except KeyboardInterrupt:
        print("\n移動停損已停止")

    finally:
        await account.channel.close()

# 將停損移動至價格後方 30 pips
asyncio.run(trailing_stop(123456, 30))
```

### 6) 保本停損

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # 取得部位詳情
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] 找不到部位 #{ticket}")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # 以 pips 計的獲利取決於部位方向
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # 將 SL 移至保本點
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # 將 SL 設為進場價格
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL 已移至進場價格 {entry_price:.5f}")
            print(f"  目前獲利: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] 獲利 {profit_pips:.1f} pips < 觸發值 {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# 當獲利達到 20 pips 時移至保本點
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 另請參閱

* [OrderSend](./order_send.md) - 開倉部位
* [OrderClose](./order_close.md) - 平倉部位
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - 取得部位詳情
