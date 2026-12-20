# 檢查訂單是否有效

> **請求：** 驗證交易請求在目前市場條件下是否可執行。

**API 資訊：**

* **Python API：** `MT5Account.order_check(...)`（定義於 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服務：** `mt5_term_api.TradeFunctions`
* **Proto 定義：** `OrderCheck`（定義於 `mt5-term-api-trade-functions.proto`）
* **本方法中的列舉：** 4 個列舉，共 23 個常數（4 個輸入）

### RPC

* **服務：** `mt5_term_api.TradeFunctions`
* **方法：** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **低階用戶端（產生的）：** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 重點摘要

* **它是什麼。** 在執行前驗證交易請求。
* **為何需要它。** 檢查帳戶是否有足夠保證金並驗證訂單參數。
* **送出前使用。** 務必在送出前檢查訂單以避免被拒絕。

---

## 🎯 用途

用它來：

* 在開倉前確認保證金充足
* 驗證訂單參數（價格、量、SL/TP）
* 檢查券商限制
* 計算保證金需求
* 預估餘額/Equity 變化
* 防止訂單被拒絕


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        檢查交易請求是否可成功執行。

        Returns:
            OrderCheckData: 交易請求檢查的結果。
        """
```

**請求訊息：**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Trade request to validate
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Trade operation type
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // Order ticket
  string symbol = 4;                           // Symbol name
  double volume = 5;                           // Volume in lots
  double price = 6;                            // Price
  double stop_limit = 7;                       // Stop limit price
  double stop_loss = 8;                        // Stop loss price
  double take_profit = 9;                      // Take profit price
  uint64 deviation = 10;                       // Maximum deviation from price
  ENUM_ORDER_TYPE_TF order_type = 11;          // Order type
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Filling mode
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Order lifetime
  google.protobuf.Timestamp expiration = 14;   // Expiration time
  string comment = 15;                         // Comment
  uint64 position = 16;                        // Position ticket
  uint64 position_by = 17;                     // Opposite position ticket
  google.protobuf.Timestamp expiration_utc = 18;  // Expiration time (UTC)
}
```

---

## 🔽 輸入

| 參數                 | 型別                           | 說明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | 要驗證的交易請求                              |
| `deadline`           | `Optional[datetime]`           | 操作的截止時間（選用）                        |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用於取消請求的事件（選用）                    |

---

## ⬆️ 輸出

回傳含驗證結果的 `OrderCheckData` 物件。

**OrderCheckData 欄位：**

| 欄位                     | 型別                          | 說明                                 |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | 驗證結果結構                         |

**MrpcMqlTradeCheckResult 欄位：**

| 欄位                 | 型別      | 說明                                 |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | 回傳代碼（0 = 成功）                 |
| `balance_after_deal` | `double`  | 訂單執行後的餘額                     |
| `equity_after_deal`  | `double`  | 訂單執行後的 Equity                  |
| `profit`             | `double`  | 預估損益                             |
| `margin`             | `double`  | 所需保證金                           |
| `free_margin`        | `double`  | 訂單後的可用保證金                   |
| `margin_level`       | `double`  | 保證金水準百分比                     |
| `comment`            | `string`  | 註解或錯誤說明                       |

---

## 🧱 相關列舉（來自 proto）

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

用於 `MrpcMqlTradeRequest` 以指定交易操作類型。

| 常數名稱                | 值    | 說明                                 |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | 下市價單                             |
| `TRADE_ACTION_PENDING`  | 1     | 下掛單                               |
| `TRADE_ACTION_SLTP`     | 2     | 修改 SL/TP                           |
| `TRADE_ACTION_MODIFY`   | 3     | 修改訂單                             |
| `TRADE_ACTION_REMOVE`   | 4     | 移除訂單                             |
| `TRADE_ACTION_CLOSE_BY` | 5     | 以對向部位平倉                       |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# 存取列舉值
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

用於 `MrpcMqlTradeRequest` 以指定訂單類型。

| 常數名稱                       | 值    | 說明                                 |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | 市價 buy 訂單                        |
| `ORDER_TYPE_TF_SELL`           | 1     | 市價 sell 訂單                       |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Buy limit 掛單                       |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Sell limit 掛單                      |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Buy stop 掛單                        |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Sell stop 掛單                       |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Buy stop limit 掛單                  |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Sell stop limit 掛單                 |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | 以對向部位平倉                       |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# 存取列舉值
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

用於 `MrpcMqlTradeRequest` 以指定訂單成交模式。

| 常數名稱                | 值    | 說明                                 |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | 執行可用量，其餘保留在系統中         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# 存取列舉值
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

用於 `MrpcMqlTradeRequest` 以指定訂單存續期間。

| 常數名稱                   | 值    | 說明                                 |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `ORDER_TIME_SPECIFIED`     | 2     | Good till specified date and time    |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# 存取列舉值
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 教學

如需含範例的逐行詳細說明，請參閱：
**[OrderCheck - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 注意事項與提示

* **自動重新連線：** 所有 `MT5Account` 方法都內建保護機制，可透過 `execute_with_reconnect` 在暫時性 gRPC 錯誤時自動重新連線。
* **不執行：** 本方法並不執行訂單，僅驗證。
* **巢狀結構：** 請求使用包含 `MrpcMqlTradeRequest` 的 `OrderCheckRequest`。
* **保證金檢查：** 回傳所需保證金與訂單後的可用保證金。
* **回傳代碼：** 檢查 `returned_code` 欄位（0 = 成功）。
* **最佳實務：** 務必在送出前檢查，尤其是大額交易量。
* **並非執行的保證：** 檢查成功並不保證成交；市場條件（價格、Spread、保證金）可能在 `order_send` 前改變。

---

## 🔗 使用範例

### 1) 基本訂單驗證

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # 建立訂單檢查請求
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Check order"

        # 檢查訂單是否有效
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = 有效
            print(f"[VALID] 訂單可執行！")
            print(f"  所需保證金: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  之後的可用保證金: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  之後的餘額: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] 訂單無法執行！")
            print(f"  代碼: {result.mql_trade_check_result.returned_code}")
            print(f"  註解: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) 檢查並送出模式

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # 建立訂單檢查請求
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Checked order"

        # 首先，檢查訂單
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] 訂單有效")
            print(f"  保證金: ${check_result.mql_trade_check_result.margin:.2f}")

            # 現在以市價單送出訂單。
            # OrderSendRequest 是扁平的（無 mql_trade_request），位於 trading_helper。
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] 訂單已執行！")
                print(f"  成交: #{send_result.deal}")
                print(f"  價格: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] 無法送出訂單")
            print(f"  原因: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) 檢查多個交易量

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("正在檢查 EURUSD BUY 的交易量:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lots - "
                      f"保證金: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"可用: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) 尋找最大交易量

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # 以二元搜尋找出最大交易量
        current = 0.01

        while current <= 10.0:  # 最多檢查到 10 lots
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] 最大交易量: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) 保證金使用率計算器

> **注意：** 所需保證金並非交易的最大虧損。此範例衡量 **保證金使用率**，而非風險；若要計算實際風險（到 SL 的虧損）請使用 `order_calc_profit`。

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # 取得目前餘額
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # 檢查訂單
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[MARGIN USAGE]")
            print(f"  量: {volume:.2f} lots")
            print(f"  目前餘額: ${current_balance:,.2f}")
            print(f"  所需保證金: ${margin_required:,.2f}")
            print(f"  保證金使用率: 餘額的 {margin_use_percent:.2f}%")
            print(f"  之後的可用保證金: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) 在自動化交易前驗證訂單

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """執行前驗證訂單"""

        # 檢查訂單
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # 檢查可用保證金門檻（例如最低 30%）
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': '可用保證金不足（< 30%）'
            }

        # 執行訂單。OrderSendRequest 是扁平的（無 mql_trade_request），位於
        # trading_helper；將已驗證的欄位對應過去（TF 與 TMT5 訂單
        # 類型共用相同的數值，因此 order_type -> operation 是安全的）。
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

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

    validator = OrderValidator(account)

    try:
        # 建立交易請求
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] 成交: #{result['deal']}, 價格: {result['price']}")
        else:
            print(f"[FAILED] 階段: {result['stage']}, 錯誤: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 另請參閱

* [OrderSend](./order_send.md) - 驗證後送出訂單
* [OrderCalcMargin](./order_calc_margin.md) - 僅計算保證金
* [OrderCalcProfit](./order_calc_profit.md) - 計算潛在損益
* [AccountSummary](../1.%20Account_Information/account_summary.md) - 取得帳戶餘額/保證金
