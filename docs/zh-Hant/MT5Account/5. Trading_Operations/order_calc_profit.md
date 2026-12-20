# 計算潛在損益

> **請求：** 計算計畫交易操作的潛在獲利或虧損。

**API 資訊：**

* **Python API：** `MT5Account.order_calc_profit(...)`（定義於 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服務：** `mt5_term_api.TradeFunctions`
* **Proto 定義：** `OrderCalcProfit`（定義於 `mt5-term-api-trade-functions.proto`）
* **本方法中的列舉：** 1 個列舉，含 9 個常數（1 個輸入）

### RPC

* **服務：** `mt5_term_api.TradeFunctions`
* **方法：** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **低階用戶端（產生的）：** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 重點摘要

* **它是什麼。** 計算交易的潛在損益，而不執行該交易。
* **為何需要它。** 規劃交易、計算風險/報酬比、決定部位規模。
* **帳戶貨幣。** 以你的帳戶貨幣回傳損益（USD、EUR 等）。

---

## 🎯 用途

用它來：

* 在開倉前計算損益
* 判斷風險/報酬比
* 規劃出場策略
* 比較不同商品的獲利能力
* 計算不同 lot 大小的 pip 價值
* 投資組合損益預估

---

## 📚 教學

如需含範例的逐行詳細說明，請參閱：
**[OrderCalcProfit - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        計算計畫交易操作的潛在損益。

        Returns:
            OrderCalcProfitData: 以帳戶貨幣計的潛在損益。
        """
```

**請求訊息：**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Order type
  string symbol = 2;                  // Symbol name
  double volume = 3;                  // Trade volume in lots
  double open_price = 4;              // Entry price
  double close_price = 5;             // Exit price
}
```

---

## 🔽 輸入

| 參數                 | 型別                           | 說明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | 獲利計算請求                                  |
| `deadline`           | `Optional[datetime]`           | 操作的截止時間（選用）                        |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用於取消請求的事件（選用）                    |

**OrderCalcProfitRequest 欄位：**

| 欄位          | 型別                 | 說明                                 |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | 訂單類型（列舉）                     |
| `symbol`      | `string`             | 商品名稱（例如 "EURUSD"）            |
| `volume`      | `double`             | 交易量（lots）                       |
| `open_price`  | `double`             | 進場價格                             |
| `close_price` | `double`             | 出場價格                             |

---

## ⬆️ 輸出

回傳 `OrderCalcProfitData` 物件。

**OrderCalcProfitData 欄位：**

| 欄位     | 型別     | 說明                                          |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | 以帳戶貨幣計的損益（負值 = 虧損）             |

---

## 🧱 相關列舉（來自 proto）

### `ENUM_ORDER_TYPE_TF`

用於 `OrderCalcProfitRequest` 以指定訂單類型。

| 常數名稱                 | 值    | 說明                                 |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | 市價 buy 訂單                        |
| `ORDER_TYPE_TF_SELL`        | 1     | 市價 sell 訂單                       |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Buy limit 掛單                       |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Sell limit 掛單                      |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Buy stop 掛單                        |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Sell stop 掛單                       |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Buy stop limit 掛單                  |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Sell stop limit 掛單                 |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | 以對向部位平倉                       |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# 存取列舉值
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 注意事項與提示

* **自動重新連線：** 所有 `MT5Account` 方法都內建保護機制，可透過 `execute_with_reconnect` 在暫時性 gRPC 錯誤時自動重新連線。
* **回傳代碼：** 檢查 `returned_code == 0` 是否成功（驗證方法使用 0，而非 10009）。
* **正/負值：** 正獲利 = 賺，負獲利 = 虧。
* **帳戶貨幣：** 結果一律以帳戶貨幣計（USD、EUR 等）。
* **不含價差：** 本方法計算理論獲利 - 實際獲利可能因 Spread 與佣金而不同。
* **用於規劃：** 很適合在進場前計算風險/報酬。
* **Pip 價值：** 用來計算對你的 lot 大小而言 1 個 pip 值多少。

---

## 🔗 使用範例

### 1) 計算 BUY 交易的獲利

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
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
        # 計算 BUY 0.10 lots EURUSD 的獲利
        # 進場: 1.10000, 出場: 1.10100（獲利 10 pips）
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[PROFIT CALCULATION]")
        print(f"  進場: 1.10000")
        print(f"  出場: 1.10100")
        print(f"  量: 0.10 lots")
        print(f"  獲利: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) 計算 SELL 交易的虧損

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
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
        # 計算 SELL 0.01 lots EURUSD 的虧損
        # 進場: 1.10000, 出場: 1.10050（虧損 5 pips）
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # 價格對我們不利
        )

        result = await account.order_calc_profit(request)

        print(f"[LOSS CALCULATION]")
        print(f"  進場: 1.10000")
        print(f"  出場: 1.10050")
        print(f"  量: 0.01 lots")
        print(f"  虧損: ${result.profit:.2f}")  # 將會是負值

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) 計算風險/報酬比

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # 5 pips SL
        take_profit = 1.10100  # 10 pips TP

        # 計算潛在虧損（觸及 SL）
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # 計算潛在獲利（觸及 TP）
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[WARNING] 計算出的風險為 0；無法計算 R:R 比。")
            return

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  進場: {entry}")
        print(f"  SL: {stop_loss}（風險: ${risk:.2f}）")
        print(f"  TP: {take_profit}（報酬: ${reward:.2f}）")
        print(f"  R:R 比: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) 計算 pip 價值

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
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
        # 計算 0.10 lots EURUSD 的 1 個 pip 價值
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # 1 個 pip 移動
        )

        result = await account.order_calc_profit(request)

        print(f"[PIP VALUE CALCULATION]")
        print(f"  Symbol: EURUSD")
        print(f"  量: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) 比較不同商品的獲利能力

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[PROFITABILITY COMPARISON]")
        print("相同 pip 移動（10 pips），相同 lot 大小（0.10）")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"{symbol}: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6) 依風險決定部位規模

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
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
        max_risk = 100.00  # 最大 $100 風險
        entry = 1.10000
        stop_loss = 1.09950  # 5 pips SL

        # 測試不同的 lot 大小以找出適當的規模
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"量: {volume} lots -> 風險: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] 即使是最小量也超過 ${max_risk} 的最大風險")
        else:
            print(f"\n[RECOMMENDATION] 使用 {recommended_size} lots 以達 ${max_risk} 的最大風險")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 另請參閱

* [OrderCalcMargin](./order_calc_margin.md) - 計算所需保證金
* [OrderCheck](./order_check.md) - 送出前驗證訂單
* [OrderSend](./order_send.md) - 送出市價或掛單
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - 取得目前價格
