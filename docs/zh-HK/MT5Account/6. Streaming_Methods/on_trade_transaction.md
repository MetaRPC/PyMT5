# 串流交易異動事件

> **請求：** 訂閱即時交易異動事件（詳細audit 軌跡）。

**API 資訊：**

* **Python API：** `MT5Account.on_trade_transaction(...)`（定義喺 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC service：** `mt5_term_api.SubscriptionService`
* **Proto 定義：** `OnTradeTransaction`（定義喺 `mt5-term-api-subscriptions.proto`）

### RPC

* **Service：** `mt5_term_api.SubscriptionService`
* **Method：** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **低階 client（自動產生）：** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        訂閱即時交易異動事件。

        Yields:
            OnTradeTransactionData: 交易異動資料。
        """
```

**Request message：**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 重點精華

* **係咩。** 詳細交易異動事件的即時串流（最齊全）。
* **點解要。** 完整的audit 軌跡、詳細的交易記錄、交易驗證。
* **事件驅動。** 每個異動有事件嗰陣立即觸發更新。

---

## 🎯 用途

用佢嚟：

* 砌完整的交易稽核記錄
* 追蹤詳細的交易異動生命週期
* 詳細監控訂單狀態變化
* 驗證交易執行
* 偵錯交易操作
* 實作以異動為基礎的邏輯
* 建立詳細的交易日誌

---

## 🔽 輸入

| 參數                  | 型別                           | 說明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | 取消串流用嘅 event（選填）                      |

---

## ⬆️ 輸出 - Async Generator

回傳一個 async generator，產生 `OnTradeTransactionData` 物件。

**OnTradeTransactionData 欄位：**

| 欄位                           | 型別                      | 說明                                 |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | 異動類型                             |
| `trade_transaction`           | `MqlTradeTransaction`     | 詳細異動資訊                         |
| `trade_request`               | `MqlTradeRequest`         | 原始交易請求                         |
| `trade_result`                | `MqlTradeResult`          | 交易執行結果                         |
| `account_info`                | `OnEventAccountInfo`      | 目前帳戶狀態                         |
| `terminal_instance_guid_id`   | `str`                     | 終端機實例識別碼                     |

**訂單類型列舉 (SUB_ENUM_ORDER_TYPE)：**

| 名稱                              | 值    | 說明                                 |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | 市價 buy 訂單                        |
| `SUB_ORDER_TYPE_SELL`             | 1     | 市價 sell 訂單                       |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Buy limit 掛單                       |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Sell limit 掛單                      |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Buy stop 掛單                        |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Sell stop 掛單                       |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Buy stop limit 掛單                  |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Sell stop limit 掛單                 |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | 以反向部位平倉                       |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**訂單狀態列舉 (SUB_ENUM_ORDER_STATE)：**

| 名稱                              | 值    | 說明                                 |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | 訂單已檢查，但尚未被接受              |
| `SUB_ORDER_STATE_PLACED`          | 1     | 訂單已接受                           |
| `SUB_ORDER_STATE_CANCELED`        | 2     | 訂單由 client 取消                   |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | 訂單部分執行                         |
| `SUB_ORDER_STATE_FILLED`          | 4     | 訂單完全執行                         |
| `SUB_ORDER_STATE_REJECTED`        | 5     | 訂單被拒絕                           |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | 訂單已到期                           |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | 訂單註冊中                           |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | 訂單修改中                           |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | 訂單刪除中                           |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**成交類型列舉 (SUB_ENUM_DEAL_TYPE)：**

| 名稱                                      | 值    | 說明                                 |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Buy 成交                             |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Sell 成交                            |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | 餘額操作                             |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | 信用操作                             |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | 額外收費                             |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | 修正                                 |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | 紅利                                 |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | 手續費                               |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | 每日手續費                           |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | 每月手續費                           |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | 代理每日手續費                       |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | 代理每月手續費                       |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | 利率                                 |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | 已取消的 buy 成交                    |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | 已取消的 sell 成交                   |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**成交進出列舉 (SUB_ENUM_DEAL_ENTRY)：**

| 名稱                       | 值    | 說明                                 |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | 進入部位                             |
| `SUB_DEAL_ENTRY_OUT`       | 1     | 退出部位                             |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | 部位反向                             |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | 以反向部位平倉                       |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**成交原因列舉 (SUB_ENUM_DEAL_REASON)：**

| 名稱                                  | 值    | 說明                                 |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | 成交從桌面終端機下單                 |
| `SUB_DEAL_REASON_MOBILE`              | 1     | 成交從行動裝置 app 下單             |
| `SUB_DEAL_REASON_WEB`                 | 2     | 成交從網頁終端機下單                 |
| `SUB_DEAL_REASON_EXPERT`              | 3     | 成交由 Expert Advisor 下單          |
| `SUB_DEAL_REASON_SL`                  | 4     | 由 Stop Loss 觸發的成交             |
| `SUB_DEAL_REASON_TP`                  | 5     | 由 Take Profit 觸發的成交           |
| `SUB_DEAL_REASON_SO`                  | 6     | 由 Stop Out 產生的成交              |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | 由 rollover 產生的成交              |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | 由變動保證金產生的成交               |
| `SUB_DEAL_REASON_SPLIT`               | 9     | 由 split 產生的成交                 |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | 由公司行動產生的成交                 |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**訂單時效類型列舉 (SUB_ENUM_ORDER_TYPE_TIME)：**

| 名稱                           | 值    | 說明                                 |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Good till cancel                     |
| `SUB_ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Good till specified date             |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**訂單成交方式列舉 (SUB_ENUM_ORDER_TYPE_FILLING)：**

| 名稱                         | 值    | 說明                                 |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**訂單原因列舉 (SUB_ENUM_ORDER_REASON)：**

| 名稱                         | 值    | 說明                                 |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | 訂單從桌面終端機下單                 |
| `SUB_ORDER_REASON_MOBILE`    | 2     | 訂單從行動裝置 app 下單             |
| `SUB_ORDER_REASON_WEB`       | 3     | 訂單從網頁終端機下單                 |
| `SUB_ORDER_REASON_EXPERT`    | 4     | 訂單由 Expert Advisor 下單          |
| `SUB_ORDER_REASON_SL`        | 5     | 訂單由 Stop Loss 觸發               |
| `SUB_ORDER_REASON_TP`        | 6     | 訂單由 Take Profit 觸發             |
| `SUB_ORDER_REASON_SO`        | 7     | 訂單由 Stop Out 觸發                |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**部位類型列舉 (SUB_ENUM_POSITION_TYPE)：**

| 名稱                       | 值    | 說明                                 |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Buy 部位                             |
| `SUB_POSITION_TYPE_SELL`   | 1     | Sell 部位                            |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**部位原因列舉 (SUB_ENUM_POSITION_REASON)：**

| 名稱                           | 值    | 說明                                 |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | 來自桌面終端機的部位                 |
| `SUB_POSITION_REASON_MOBILE`   | 2     | 來自行動裝置 app 的部位             |
| `SUB_POSITION_REASON_WEB`      | 3     | 來自網頁終端機的部位                 |
| `SUB_POSITION_REASON_EXPERT`   | 4     | 來自 Expert Advisor 的部位          |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**MqlTradeTransaction 欄位（部分清單）：**

| 欄位                       | 型別     | 說明                                     |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | 成交 ticket 編號                         |
| `order_ticket`             | `uint64` | 訂單 ticket 編號                         |
| `symbol`                   | `string` | 交易品種                                 |
| `type`                     | `enum`   | 異動類型                                 |
| `order_type`               | `enum`   | 訂單類型（market、limit、stop 等）       |
| `order_state`              | `enum`   | 訂單狀態（started、placed 等）           |
| `deal_type`                | `enum`   | 成交類型（buy、sell）                    |
| `order_time_type`          | `enum`   | 訂單時效類型（GTC、DAY 等）              |
| `price`                    | `double` | 價格                                     |
| `price_stop_loss`          | `double` | Stop loss 價格                           |
| `price_take_profit`        | `double` | Take profit 價格                         |
| `volume`                   | `double` | 成交量                                   |
| `position_ticket`          | `uint64` | 部位 ticket                              |

**MqlTradeRequest 欄位：**

| 欄位          | 型別     | 說明                                     |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | 交易操作類型                             |
| `magic`       | `uint64` | Expert Advisor ID                        |
| `order`       | `uint64` | 訂單 ticket                              |
| `symbol`      | `string` | 交易品種                                 |
| `volume`      | `double` | 請求的成交量                             |
| `price`       | `double` | 價格                                     |

**MqlTradeResult 欄位：**

| 欄位                           | 型別     | 說明                                     |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | 內部回傳碼                               |
| `trade_return_code`            | `uint32` | 操作回傳碼                               |
| `deal_ticket`                  | `uint64` | 成交 ticket                              |
| `order_ticket`                 | `uint64` | 訂單 ticket                              |
| `deal_volume`                  | `double` | 成交量                                   |
| `deal_price`                   | `double` | 成交價格                                 |
| `current_bid`                  | `double` | 目前 Bid 價                              |
| `current_ask`                  | `double` | 目前 Ask 價                              |
| `broker_comment_to_operation`  | `string` | 經紀商備註                               |
| `terminal_dispatch_request_id` | `uint32` | 終端機請求 ID                            |
| `return_code_external`         | `int32`  | 外部（經紀商）回傳碼                     |

---


## 📚 教學

想要逐行講解同範例，睇：
**[OnTradeTransaction - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 注意事項同提示

* **自動重連：** 所有 `MT5Account` 串流方法都透過 `execute_stream_with_reconnect` 內建自動重連機制，可以擋一時嘅 gRPC error。
* **Async generator：** 呢個方法會回傳 async generator - 用 `async for` 消費資料。
* **最詳盡：** 呢個係最齊全嘅異動串流 - 包含完整的 request/result 資料。
* **無參數：** 自動訂閱所有交易異動。
* **事件驅動：** 有異動嗰陣更新即刻送到（唔係定時更新）。
* **完整生命週期：** 追蹤訂單下單、修改、執行與取消。
* **包含失敗：** 成功與失敗的異動都會收到事件。
* **食資源：** 最詳盡嘅串流 - 如果你唔需要呢種程度的細節，請用 `on_trade`。

---

## 🔗 使用範例

### 1) 基本異動監控

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[交易異動事件]")
            print(f"   類型: {tx.type}")
            print(f"   品種: {tx.symbol}")
            print(f"   訂單: #{tx.order_ticket}")
            print(f"   成交: #{tx.deal_ticket}")
            print(f"   部位: #{tx.position_ticket}")
            print(f"   價格: {tx.price}")
            print(f"   成交量: {tx.volume}")
            print(f"   訂單狀態: {tx.order_state}")

            # 如果有請求則顯示
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   請求:")
                print(f"     品種: {req.symbol}")
                print(f"     成交量: {req.volume}")
                print(f"     價格: {req.price}")

            # 如果有結果則顯示
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   結果:")
                print(f"     回傳碼: {res.trade_return_code}")
                print(f"     備註: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\n停止異動監控中...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) 完整交易稽核記錄

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # 寫入稽核記錄
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] 已記錄異動: "
                      f"Order #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\n停止稽核記錄中...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) 訂單生命週期追蹤器

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> list of states

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # 追蹤訂單狀態變化
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. 狀態: {state['state']}, "
                          f"類型: {state['type']}, "
                          f"價格: {state['price']}")

    except KeyboardInterrupt:
        print("\n停止生命週期追蹤器中...")
        print(f"\n已追蹤 {len(order_states)} 筆訂單")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) 失敗異動監控

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # 檢查失敗的異動
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # 非 DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[交易失敗 #{failed_count}]")
                print(f"   回傳碼: {res.trade_return_code}")
                print(f"   備註: {res.broker_comment_to_operation}")
                print(f"   品種: {tx.symbol}")
                print(f"   訂單: #{tx.order_ticket}")
                print(f"   請求的成交量: {tx.volume}")
                print(f"   價格: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   原始請求:")
                    print(f"     操作: {req.action}")
                    print(f"     品種: {req.symbol}")
                    print(f"     成交量: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\n停止監控中。失敗總數: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) 異動統計收集器

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # 檢查成功/失敗
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # 印出統計資料
        print("\n" + "=" * 70)
        print("異動統計報告")
        print("=" * 70)
        print(f"異動總數:            {stats['total_transactions']:>6,}")
        print(f"成功:                {stats['successful']:>6,}")
        print(f"失敗:                {stats['failed']:>6,}")

        print("\n依類型:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  類型 {tx_type}: {count:>6,}")

        print("\n依狀態:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  狀態 {state}: {count:>6,}")

        print("\n依品種:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# 收集統計資料 5 分鐘
asyncio.run(collect_transaction_stats(300))
```

### 6) 即時交易日誌

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # 建立日誌項目
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # 如果有結果資訊則加入
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # 加入帳戶餘額
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # 顯示項目
            print(f"\n{'=' * 70}")
            print(f"日誌項目 #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"時間:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"品種:       {entry['symbol']}")
            print(f"類型:       {entry['type']}")
            print(f"訂單:       #{entry['order_ticket']}")
            print(f"成交:       #{entry['deal_ticket']}")
            print(f"部位:       #{entry['position_ticket']}")
            print(f"價格:       {entry['price']}")
            print(f"成交量:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"狀態:       {entry['order_state']}")

            if 'balance' in entry:
                print(f"餘額:       ${entry['balance']:.2f}")
                print(f"Equity:     ${entry['equity']:.2f}")

            # 定時儲存日誌
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] 已將 {len(journal_entries)} 筆項目存入日誌")

    except KeyboardInterrupt:
        print(f"\n\n停止日誌中。項目總數: {len(journal_entries)}")

        # 匯出日誌
        with open('trade_journal.txt', 'w') as f:
            f.write("交易日誌\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"項目 #{i}\n")
                f.write(f"  時間: {entry['timestamp']}\n")
                f.write(f"  品種: {entry['symbol']}\n")
                f.write(f"  訂單: #{entry['order_ticket']}\n")
                f.write(f"  價格: {entry['price']}\n")
                f.write("\n")

        print(f"日誌已匯出至 trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 仲可以睇

* [OnTrade](./on_trade.md) - 較簡單的交易事件串流（較不詳細）
* [OrderSend](../5.%20Trading_Operations/order_send.md) - 送出交易訂單
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - 送出前驗證訂單
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - 攞歷史訂單
