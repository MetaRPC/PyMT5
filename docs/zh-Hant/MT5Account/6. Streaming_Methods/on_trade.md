# 串流交易事件

> **請求：** 訂閱所有與交易相關的事件：訂單、成交、部位。

**API 資訊：**

* **Python API：** `MT5Account.on_trade(...)`（定義於 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC service：** `mt5_term_api.SubscriptionService`
* **Proto 定義：** `OnTrade`（定義於 `mt5-term-api-subscriptions.proto`）

### RPC

* **Service：** `mt5_term_api.SubscriptionService`
* **Method：** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **低階 client（自動產生）：** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        訂閱所有與交易相關的事件：訂單、成交、部位。

        Yields:
            OnTradeData: 交易事件資料。
        """
```

**Request message：**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 只講重點

* **它是什麼。** 帳戶上所有交易活動的即時串流。
* **為什麼需要它。** 監控交易、偵測部位異動、追蹤訂單執行。
* **事件驅動。** 交易事件發生時立即觸發更新。

---

## 🎯 用途

用它來：

* 即時監控所有交易活動
* 偵測部位何時開倉或平倉
* 追蹤掛單的生命週期
* 建置交易事件記錄系統
* 實作交易通知
* 將本機狀態與 MT5 同步


---

## 🔽 輸入

| 參數                  | 型別                           | 說明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用來取消串流的事件（選填）                      |

---

## ⬆️ 輸出 - Async Generator

回傳一個 async generator，產生 `OnTradeData` 物件。

**OnTradeData 欄位：**

| 欄位                           | 型別                      | 說明                                 |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | 事件類型                             |
| `event_data`                  | `OnTradeEventData`        | 詳細事件資訊                         |
| `account_info`                | `OnEventAccountInfo`      | 目前帳戶狀態                         |
| `terminal_instance_guid_id`   | `str`                     | 終端機實例識別碼                     |

**OnTradeEventData 欄位（皆為 repeated/清單）：**

| 欄位                           | 型別                              | 說明                                 |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | 新建立的掛單                         |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | 已移除的掛單                         |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| 狀態有變化的訂單                     |
| `new_positions`               | `repeated OnTradePositionInfo`    | 新開的部位                           |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | 已平倉的部位                         |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | 已修改的部位                         |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| 新的歷史訂單                         |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| 已移除的歷史訂單                     |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| 已更新的歷史訂單                   |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | 歷史中的新成交                       |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | 自歷史中移除的成交                   |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| 歷史中已更新的成交                  |

**結構與 ENUM 用法：**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - 事件群組類型
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── 使用: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── 使用: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── 使用: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── 使用: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── 使用: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── 使用: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── 使用: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── 使用: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**事件群組類型列舉 (MT5_SUB_ENUM_EVENT_GROUP_TYPE)：**

用於 `OnTradeData.type` 欄位：

| 名稱           | 值    | 說明                                 |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | 訂單獲利事件                         |
| `OrderUpdate`  | 1     | 訂單更新事件                         |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**巢狀結構中使用的列舉：**

以下列舉由 `OnTradeEventData` 內部的巢狀 message 型別所使用：

| 巢狀結構                       | 使用於欄位                                        | 使用的列舉                                                                                                      |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`、`disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`、`SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`、`disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`、`SUB_ENUM_ORDER_STATE`、`SUB_ENUM_ORDER_TYPE_TIME`、`SUB_ENUM_ORDER_TYPE_FILLING`、`SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`、`disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`、`SUB_ENUM_ORDER_STATE`、`SUB_ENUM_ORDER_TYPE_TIME`、`SUB_ENUM_ORDER_TYPE_FILLING`、`SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`、`disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`、`SUB_ENUM_DEAL_ENTRY`、`SUB_ENUM_DEAL_REASON`                                            |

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
| `SUB_POSITION_REASON_CLIENT`   | 0     | 部位從桌面終端機開倉                 |
| `SUB_POSITION_REASON_MOBILE`   | 1     | 部位從行動裝置 app 開倉             |
| `SUB_POSITION_REASON_WEB`      | 2     | 部位從網頁終端機開倉                 |
| `SUB_POSITION_REASON_EXPERT`   | 3     | 部位由 Expert Advisor 開倉          |
| `SUB_POSITION_REASON_SL`       | 4     | 部位由 Stop Loss 平倉               |
| `SUB_POSITION_REASON_TP`       | 5     | 部位由 Take Profit 平倉             |
| `SUB_POSITION_REASON_SO`       | 6     | 部位由 Stop Out 平倉                |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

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
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**成交類型列舉 (SUB_ENUM_DEAL_TYPE)：**

| 名稱                                  | 值    | 說明                                 |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Buy 成交                             |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Sell 成交                            |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | 餘額操作                             |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | 信用操作                             |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | 額外收費                             |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | 修正                                 |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | 紅利                                 |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | 手續費                               |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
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

**成交進出類型列舉 (SUB_ENUM_DEAL_ENTRY)：**

| 名稱                       | 值    | 說明                                 |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | 進場                                 |
| `SUB_DEAL_ENTRY_OUT`       | 1     | 出場                                 |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | 反向                                 |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | 以反向部位平倉                       |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**成交原因列舉 (SUB_ENUM_DEAL_REASON)：**

| 名稱                                 | 值    | 說明                                 |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | 來自桌面終端機的成交                 |
| `SUB_DEAL_REASON_MOBILE`             | 1     | 來自行動裝置 app 的成交             |
| `SUB_DEAL_REASON_WEB`                | 2     | 來自網頁終端機的成交                 |
| `SUB_DEAL_REASON_EXPERT`             | 3     | 由 Expert Advisor 產生的成交        |
| `SUB_DEAL_REASON_SL`                 | 4     | 由 Stop Loss 產生的成交             |
| `SUB_DEAL_REASON_TP`                 | 5     | 由 Take Profit 產生的成交           |
| `SUB_DEAL_REASON_SO`                 | 6     | 由 Stop Out 產生的成交              |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | 由 rollover 產生的成交              |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | 由變動保證金產生的成交               |
| `SUB_DEAL_REASON_SPLIT`              | 9     | 由 split 產生的成交                 |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | 由公司行動產生的成交                 |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 教學

如需逐行說明與範例，請參閱：
**[OnTrade - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 注意事項與訣竅

* **自動重連：** 所有 `MT5Account` 串流方法皆透過 `execute_stream_with_reconnect` 內建自動重連機制，可防範暫時性的 gRPC error。
* **Async generator：** 本方法回傳 async generator - 使用 `async for` 來消費資料。
* **無參數：** 此串流會自動訂閱所有交易事件。
* **全面涵蓋：** 追蹤訂單、部位與成交（包含現行與歷史）。
* **事件驅動：** 事件發生時更新立即送達（並非定期）。
* **多個清單：** 每次更新可能同時包含多種類型的事件。
* **資源管理：** 用完後務必取消串流以釋放資源。

---

## 🔗 使用範例

### 1) 監控所有交易事件

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # 新部位
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[新部位] #{pos.index}")

            # 已平倉的部位
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[已平倉部位] #{pos.index}")

            # 已更新的部位
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[已更新部位] #{pos.index}")

            # 新掛單
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[新訂單] #{order.index}")

            # 已移除的掛單
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[已移除訂單] #{order.index}")

            # 帳戶資訊
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] 餘額: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("停止交易監控中...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) 交易事件記錄器

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # 記錄新部位
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | 索引: {pos.index}")

            # 記錄已平倉的部位
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | 索引: {pos.index}")

            # 記錄已更新的部位
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | 索引: {pos.index}")

            # 記錄新掛單
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | 索引: {order.index}")

            # 記錄訂單狀態變化
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | 索引: {order.index}")

            # 記錄新成交
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | 索引: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- 已記錄的事件總數: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\n停止記錄器中。事件總數: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) 部位開倉/平倉追蹤器

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # 追蹤新部位
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] 部位 #{pos.index}")
                print(f"   活躍: {len(active_positions)}, "
                      f"總開倉數: {total_opened}")

            # 追蹤已平倉的部位
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] 部位 #{pos.index}")
                print(f"   活躍: {len(active_positions)}, "
                      f"總平倉數: {total_closed}")

            # 顯示目前狀態
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] 目前狀態:")
                print(f"   活躍部位: {len(active_positions)}")
                print(f"   總開倉數: {total_opened}")
                print(f"   總平倉數: {total_closed}")
                print(f"   勝率: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\n停止追蹤器中...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) 即時交易通知

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # 新部位時通知
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] {count} 個新部位已開倉")

                if trade_data.account_info:
                    print(f"   目前餘額: ${trade_data.account_info.balance:.2f}")
                    print(f"   目前 Equity: ${trade_data.account_info.equity:.2f}")

            # 平倉時通知
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] {count} 個部位已平倉")

                if trade_data.account_info:
                    print(f"   目前餘額: ${trade_data.account_info.balance:.2f}")
                    print(f"   總獲利: ${trade_data.account_info.profit:.2f}")

            # 掛單時通知
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] {count} 個掛單已建立")

            # 訂單執行時通知
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} 個掛單已執行/取消")

    except KeyboardInterrupt:
        print("\n停止通知中...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) 交易統計收集器

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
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
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # 印出最終統計資料
        print("\n" + "=" * 60)
        print("交易統計報告")
        print("=" * 60)
        print(f"開倉部位數:           {stats['positions_opened']:>6,}")
        print(f"平倉部位數:           {stats['positions_closed']:>6,}")
        print(f"修改部位數:           {stats['positions_modified']:>6,}")
        print(f"建立訂單數:           {stats['orders_created']:>6,}")
        print(f"移除訂單數:           {stats['orders_removed']:>6,}")
        print(f"執行成交數:           {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# 收集統計資料 5 分鐘
asyncio.run(collect_trade_statistics(300))
```

### 6) 即時交易同步器

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> position data
        self.orders = {}     # index -> order data

    async def sync_trades(self, account):
        """將本機狀態與 MT5 帳戶同步"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # 同步部位
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] 已新增部位 #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] 已移除部位 #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # 更新部位資料
                    print(f"[SYNC] 已更新部位 #{pos.index}")

            # 同步訂單
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] 已新增訂單 #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] 已移除訂單 #{order.index}")

            # 顯示目前狀態
            print(f"\n[STATE] 本機狀態: {len(self.positions)} 個部位, "
                  f"{len(self.orders)} 個訂單\n")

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

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\n停止同步器中...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 另請參閱

* [OnTradeTransaction](./on_trade_transaction.md) - 更詳細的交易事件
* [OnPositionProfit](./on_position_profit.md) - 串流部位獲利更新
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - 取得目前部位快照
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - 取得歷史訂單
