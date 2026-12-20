# 送出市價單或掛單

> **請求：** 將市價單或掛單送去交易伺服器。

**API 資訊：**

* **Python API：** `MT5Account.order_send(...)`（定義喺 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服務：** `mt5_term_api.TradingHelper`
* **Proto 定義：** `OrderSend`（定義喺 `mt5-term-api-trading-helper.proto`）
* **此方法嘅 Enum：** 2 個 enum，有 13 個常數（2 個輸入）

### RPC

* **Service：** `mt5_term_api.TradingHelper`
* **Method：** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **低階 client（generated）：** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 重點精華

* **係咩。** 將市價單或掛單送去 MT5 交易伺服器。
* **點解要。** 開倉同落掛單嘅主要方法。
* **成功碼。** 回傳碼 10009 即係成功。

---

## 🎯 用途

用佢嚟：

* 開啟市價部位（BUY 或 SELL）
* 放置掛單（LIMIT、STOP、STOP_LIMIT）
* 設定 Stop Loss 與 Take Profit 水準
* 指定訂單到期時間
* 新增訂單註解與 magic number

---

## 📚 教學

想要逐行講解同範例，睇：
**[OrderSend - 運作原理](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        以非同步方式將市價單或掛單送去交易伺服器。

        Returns:
            OrderSendData: 含成交/訂單確認資料的回覆。
        """
```

**Request message：**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Trading symbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Order type (BUY, SELL, BUY_LIMIT, etc.)
  double volume = 3;                             // Order volume in lots
  double price = 4;                              // Order price (for pending orders)
  uint64 slippage = 5;                           // Max slippage in points
  double stop_loss = 6;                          // Stop loss price (optional)
  double take_profit = 7;                        // Take profit price (optional)
  string comment = 8;                            // Order comment
  uint64 expert_id = 9;                          // Expert Advisor ID (magic number)
  double stop_limit_price = 10;                  // Stop limit price (for STOP_LIMIT orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Expiration type (GTC, DAY, etc.)
  google.protobuf.Timestamp expiration_time = 12;       // Expiration time
}
```

---

## 🔽 輸入

| 參數                 | 型別                           | 說明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | 訂單請求（見上方欄位）                        |
| `deadline`           | `Optional[datetime]`           | 操作的截止期限（選填）                        |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用嚟取消請求的事件（選填）                    |

---

## ⬆️ 輸出

回傳 `OrderSendData` 物件。

**OrderSendData 欄位：**

| 欄位                          | 型別      | 說明                                 |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | 回傳碼（10009 = 成功）               |
| `deal`                        | `uint32`  | 成交 ticket（市價單）                |
| `order`                       | `uint32`  | 訂單 ticket（掛單）                  |
| `volume`                      | `double`  | 已成交量                             |
| `price`                       | `double`  | 執行價格                             |
| `bid`                         | `double`  | 目前 Bid 價格                        |
| `ask`                         | `double`  | 目前 Ask 價格                        |
| `comment`                     | `string`  | 經紀商註解                             |
| `request_id`                  | `uint32`  | 請求 ID                              |
| `ret_code_external`           | `uint64`  | 外部回傳碼                           |
| `returned_string_code`        | `string`  | 字串回傳碼                           |
| `returned_code_description`   | `string`  | 回傳碼說明                           |

---

## 🧱 相關 enum（來自 proto）

### `TMT5_ENUM_ORDER_TYPE`

喺 `OrderSendRequest` 入面用嚟指定訂單類型。

| 常數名稱                          | 值    | 說明                                 |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | 市價買單                             |
| `TMT5_ORDER_TYPE_SELL`            | 1     | 市價賣單                             |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | 買入限價掛單                         |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | 賣出限價掛單                         |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | 買入停損掛單                         |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | 賣出停損掛單                         |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | 買入停損限價掛單                     |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | 賣出停損限價掛單                     |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | 以反向部位對沖平倉                   |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# 存取列舉值
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

喺 `OrderSendRequest` 入面用嚟指定訂單存續時間。

| 常數名稱                        | 值    | 說明                                 |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | 有效至目前交易日結束                 |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | 有效至指定日期                       |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | 有效至指定日                         |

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

## 🧩 注意事項同提示

* **自動重新連線：** 所有 `MT5Account` 方法都內建保護，透過 `execute_with_reconnect` 碰到臨時 gRPC error 時自動重新連線。
* **回傳碼：** 務必檢查 `returned_code == 10009` 以確認成功。
* **市價 vs 掛單：** 市價單使用 operation 0（BUY）或 1（SELL），其他代碼用嚟掛單。
* **Slippage：** 為市價單設定適當的 slippage 以容許價格移動。
* **Volume：** 成交量以 lots 指定（例如 0.01 = 1 micro lot）。
* **SL/TP：** 可在下單時設定，或稍後再修改。
* **Magic number：** 使用 `expert_id` 來識別來自你 EA 的訂單。
* **結果（deal/order）：** `order_send` 回傳 `deal`（成交 ID）與 `order`（掛單 ticket）。如果要修改或平倉產生的**部位**，請勿將 `deal` 當作部位 ticket：請從 `opened_orders().position_infos` 攞 ticket。
* **驗證：** 送出前使用 `order_check` 來驗證訂單。

---

## 🔗 使用範例

### 1) 送出市價 BUY 訂單

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # 建立市價 BUY 訂單請求
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots（1 micro lot）
            price=0,      # 市價單為 0
            slippage=20,  # 最大 20 points slippage
            stop_loss=0,  # 無 SL
            take_profit=0,  # 無 TP
            comment="Market BUY",
            expert_id=12345
        )

        # 送出訂單
        result = await account.order_send(request)

        # 檢查結果
        if result.returned_code == 10009:
            print(f"[SUCCESS] 訂單已執行！")
            print(f"  成交: #{result.deal}")
            print(f"  成交量: {result.volume}")
            print(f"  價格: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] 代碼: {result.returned_code}")
            print(f"  說明: {result.returned_code_description}")
            print(f"  註解: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) 送出含 SL/TP 的市價單

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # 先攞目前價格
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # 計算 SL/TP 水準（50 pips）
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 下方 50 pips
        tp_price = current_ask + (50 * pip_size)  # 上方 50 pips

        # 建立含 SL/TP 的 BUY 訂單
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 含 SL/TP 的訂單已執行！")
            print(f"  進場: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) 放置掛單 BUY LIMIT 訂單

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # 攞目前價格
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # 放置 BUY LIMIT 於目前價格下方 20 pips
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # 建立 BUY LIMIT 訂單
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # 掛單不使用
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY LIMIT 訂單已放置！")
            print(f"  訂單: #{result.order}")
            print(f"  價格: {limit_price:.5f}")
            print(f"  目前: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) 放置含到期時間的 BUY STOP 訂單

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # 攞目前價格
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # 放置 BUY STOP 於目前價格上方 20 pips
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # 將到期時間設為從而家起 1 小時後
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # 建立 BUY STOP 訂單
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY STOP 訂單已放置！")
            print(f"  訂單: #{result.order}")
            print(f"  價格: {stop_price:.5f}")
            print(f"  到期: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) 多筆訂單搭配 error 處理

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: 成交 #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] 成功: {successful}, 失敗: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) 具備重試邏輯的訂單

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # 秒

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] 訂單在第 {attempt} 次嘗試時已執行！")
                print(f"  成交: #{result.deal}")
                print(f"  價格: {result.price}")
                break
            else:
                print(f"[FAILED] 代碼: {result.returned_code}")
                print(f"  說明: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  {retry_delay} 秒後重試...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  已達最大重試次數。放棄。")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 仲可以睇

* [OrderCheck](./order_check.md) - 送出前驗證訂單
* [OrderModify](./order_modify.md) - 修改既有訂單
* [OrderClose](./order_close.md) - 平倉部位
* [OrderCalcMargin](./order_calc_margin.md) - 計算所需保證金
* [OrderCalcProfit](./order_calc_profit.md) - 計算潛在獲利/虧損
