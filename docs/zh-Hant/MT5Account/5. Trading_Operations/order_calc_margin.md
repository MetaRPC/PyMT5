# 計算所需保證金

> **請求：** 計算計畫交易操作所需的保證金。

**API 資訊：**

* **Python API：** `MT5Account.order_calc_margin(...)`（定義於 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服務：** `mt5_term_api.TradeFunctions`
* **Proto 定義：** `OrderCalcMargin`（定義於 `mt5-term-api-trade-functions.proto`）
* **本方法中的列舉：** 1 個列舉，含 9 個常數（1 個輸入）

### RPC

* **服務：** `mt5_term_api.TradeFunctions`
* **方法：** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **低階用戶端（產生的）：** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 重點摘要

* **它是什麼。** 計算交易所需的保證金，而不執行該交易。
* **為何需要它。** 規劃部位規模與風險管理。
* **帳戶貨幣。** 以你的帳戶貨幣回傳保證金（USD、EUR 等）。

---

## 🎯 用途

用它來：

* 在交易前計算保證金需求
* 判斷可用保證金可支援的最大部位規模
* 規劃多個部位
* 風險管理計算
* 投資組合保證金分析
* 比較不同商品的保證金需求

---

## 📚 教學

如需含範例的逐行詳細說明，請參閱：
**[OrderCalcMargin - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        計算計畫交易操作所需的保證金。

        Returns:
            OrderCalcMarginData: 以帳戶貨幣計的所需保證金。
        """
```

**請求訊息：**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 輸入

| 參數                 | 型別                           | 說明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | 保證金計算請求                                |
| `deadline`           | `Optional[datetime]`           | 操作的截止時間（選用）                        |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用於取消請求的事件（選用）                    |

**OrderCalcMarginRequest 欄位：**

| 欄位         | 型別                    | 說明                                 |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | 商品名稱（例如 "EURUSD"）            |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | 訂單類型（列舉）                     |
| `volume`     | `double`                | 交易量（lots）                       |
| `open_price` | `double`                | 訂單開倉價格                         |

---

## ⬆️ 輸出

回傳含保證金計算結果的 `OrderCalcMarginData` 物件。

**OrderCalcMarginData 欄位：**

| 欄位     | 型別     | 說明                                 |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | 以帳戶貨幣計的所需保證金             |

---

## 🧱 相關列舉（來自 proto）

### `ENUM_ORDER_TYPE_TF`

用於 `OrderCalcMarginRequest` 以指定保證金計算的訂單類型。

| 常數名稱                      | 值    | 說明                                 |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | 市價 buy 訂單                        |
| `ORDER_TYPE_TF_SELL`          | 1     | 市價 sell 訂單                       |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Buy limit 掛單                       |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Sell limit 掛單                      |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Buy stop 掛單                        |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Sell stop 掛單                       |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Buy stop limit 掛單                  |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Sell stop limit 掛單                 |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | 以對向部位平倉                       |

**用法：**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# 存取列舉值
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 注意事項與提示

* **自動重新連線：** 所有 `MT5Account` 方法都內建保護機制，可透過 `execute_with_reconnect` 在暫時性 gRPC 錯誤時自動重新連線。
* **不執行：** 本方法僅計算保證金，並不執行訂單。
* **相同請求：** 使用與 `order_send` 相同的請求結構。
* **槓桿影響：** 結果取決於商品槓桿與帳戶設定。
* **即時計算：** 使用目前市場價格進行計算。
* **與 order_check 不同：** 本方法僅回傳保證金，`order_check` 會驗證完整訂單。

---

## 🔗 使用範例

### 1) 計算單筆交易的保證金

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_margin():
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
        # 計算 0.10 lots EURUSD 的保證金
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] 保證金計算:")
        print(f"  Symbol: EURUSD")
        print(f"  量: 0.10 lots")
        print(f"  所需保證金: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) 比較不同商品的保證金

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"{volume} lots 的保證金需求:\n")
        print(f"{'Symbol':<10} {'Margin':<15}")
        print("-" * 30)

        for symbol in symbols:
            # 保證金取決於實際價格與商品規格：
            # 使用目前報價，而非固定價格。
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3) 計算最大部位規模

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """使用可用保證金的 X% 計算最大部位規模"""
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
        # 取得可用保證金
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"正在計算 {symbol} 的最大部位:")
        print(f"  可用保證金: ${summary.account_margin_free:,.2f}")
        print(f"  使用 {margin_percent}% = ${available_margin:,.2f}\n")

        # 保證金取決於商品的實際價格；使用目前報價。
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # 以二元搜尋找出最大量
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[RESULT] 最大部位規模: {best_volume:.2f} lots")

        # 驗證最終計算
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  所需保證金: ${final_result.margin:,.2f}")
        print(f"  保證金使用率: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) 投資組合保證金計算

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # 計畫的投資組合
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # 取得目前帳戶狀態
        summary = await account.account_summary()

        print(f"投資組合保證金分析\n")
        print(f"目前狀態:")
        print(f"  餘額: ${summary.account_balance:,.2f}")
        print(f"  可用保證金: ${summary.account_margin_free:,.2f}\n")

        print(f"計畫交易:")
        print(f"{'Symbol':<10} {'Volume':<10} {'Margin':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'TOTAL':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # 檢查投資組合是否可容納
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] 投資組合可容納！")
            print(f"  保證金使用率: {usage_percent:.1f}%")
            print(f"  剩餘可用保證金: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] 保證金不足！")
            print(f"  所需: ${total_margin:,.2f}")
            print(f"  可用: ${summary.account_margin_free:,.2f}")
            print(f"  短缺: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) 依保證金使用率決定部位規模

> **注意：** 所需保證金 **並非** 交易的最大虧損。此範例將 **保證金使用率** 限制為餘額的某個百分比；若要依實際風險（到 Stop Loss 的潛在虧損）決定規模，請使用 `order_calc_profit` 搭配你的 SL 價格。

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """將保證金使用率限制為餘額的 X% 來決定部位規模"""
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
        # 取得帳戶餘額
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # 保證金取決於商品的實際價格；使用目前報價。
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"{symbol} 的保證金使用率部位規模:")
        print(f"  帳戶餘額: ${summary.account_balance:,.2f}")
        print(f"  最大保證金使用率: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # 測試不同的量
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Volume':<10} {'Margin':<15} {'% of Balance':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[OK]" if margin_percent <= max_margin_percent else "[OVER]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) 保證金計算輔助類別

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # 快取計算結果

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """取得保證金並快取"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # 保證金取決於商品的實際價格；使用目前報價。
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """計算商品的有效槓桿。

        contract_size 是商品的合約規模（100000 僅適用於標準
        FX 貨幣對）；其他商品請傳入該商品的實際合約規模。
        """
        # 目前價格（symbol_info_tick 直接回傳 tick）
        tick = await self.account.symbol_info_tick(symbol)

        # 計算給定量的保證金
        margin = await self.get_margin(symbol, volume)

        # 合約價值 = 價格 * 合約規模 * 量
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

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

    calc = MarginCalculator(account)

    try:
        # 計算保證金
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"0.10 lots EURUSD 的保證金: ${margin:,.2f}")

        # 計算槓桿
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"有效槓桿: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 另請參閱

* [OrderCheck](./order_check.md) - 完整的訂單驗證（包含保證金）
* [OrderCalcProfit](./order_calc_profit.md) - 計算潛在損益
* [OrderSend](./order_send.md) - 執行訂單
* [AccountSummary](../1.%20Account_Information/account_summary.md) - 取得帳戶保證金資訊
