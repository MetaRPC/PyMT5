# 取得歷史訂單

> **請求：** 指定時間範圍內的歷史訂單資料，支援分頁。

**API 資訊：**

* **低階 API：** `MT5Account.order_history(...)`（定義於 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC service：** `mt5_term_api.AccountHelper`
* **Proto 定義：** `OrderHistory`（定義於 `mt5-term-api-account-helper.proto`）
* **此方法中的列舉：** 8 個列舉，共 66 個常數（1 個輸入，7 個輸出）

### RPC

* **Service：** `mt5_term_api.AccountHelper`
* **Method：** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **低階 client（自動產生）：** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 只講重點

* **它是什麼。** 取得時間範圍內的歷史訂單與成交，支援排序與分頁。
* **為什麼需要它。** 分析交易歷史、計算統計資料、稽核訂單。
* **何時使用。** 需要訂單歷史時使用這個。需要已平倉部位時使用 `positions_history()`。

---

## 🎯 用途

用它來擷取歷史交易資料：

* 取得日期範圍內的過往訂單與成交
* 分析交易績效
* 計算獲利/虧損統計
* 稽核交易活動
* 匯出交易歷史
* 支援分頁以處理大型資料集

---

## 📚 教學

如需逐行說明與範例，請參閱：
**-> [order_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Method Signature

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**Request message：**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Reply message：**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 輸入

| 參數            | 型別                                 | 說明                                                 |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime`（必填）                   | 歷史查詢的起始時間（伺服器時間）                     |
| `to_dt`         | `datetime`（必填）                   | 歷史查詢的結束時間（伺服器時間）                     |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | 排序模式（依時間或 ticket ID）             |
| `page_number`   | `int`（選填）                        | 分頁的頁數（預設 0）                                 |
| `items_per_page`| `int`（選填）                        | 每頁項目數（預設 0 = 全部）                          |
| `deadline`      | `datetime`（選填）                   | gRPC 呼叫的截止時間（UTC datetime）                  |
| `cancellation_event` | `asyncio.Event`（選填）         | 用來取消操作的事件                                   |

**用法：**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 取得最近 7 天的歷史
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ 輸出 - `OrdersHistoryData`

| 欄位            | 型別                    | Python 型別           | 說明                                     |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | 記錄總數（所有頁面）                     |
| `pageNumber`    | `int32`                 | `int`                 | 目前頁數                                 |
| `itemsPerPage`  | `int32`                 | `int`                 | 每頁項目數                               |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | 歷史訂單/成交記錄清單                    |
| `next_page_token` | `string`              | `str`                 | 下一頁的游標（若為最後一頁則為空）       |

**每個 HistoryData 包含：**

| 欄位            | 型別               | 說明                                                 |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | 結果集中的索引                                       |
| `history_order` | `OrderHistoryData` | 訂單明細（若適用）                                   |
| `history_deal`  | `DealHistoryData`  | 成交明細（若適用）                                   |

**OrderHistoryData 欄位：**

- `ticket` (uint64) - 訂單 ticket 編號
- `setup_time` (Timestamp) - 訂單下單時間
- `done_time` (Timestamp) - 訂單執行時間
- `state` (BMT5_ENUM_ORDER_STATE) - 訂單狀態
- `price_current` (double) - 目前價格
- `price_open` (double) - 訂單開啟價格
- `stop_limit` (double) - Stop limit 價格
- `stop_loss` (double) - Stop loss 水準
- `take_profit` (double) - Take profit 水準
- `volume_current` (double) - 目前成交量
- `volume_initial` (double) - 初始成交量
- `magic_number` (int64) - Expert Advisor ID
- `type` (BMT5_ENUM_ORDER_TYPE) - 訂單類型
- `time_expiration` (Timestamp) - 訂單到期時間
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - 成交方式
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - 訂單存續期
- `position_id` (uint64) - 部位 ticket
- `symbol` (string) - 商品名稱
- `external_id` (string) - External ID
- `comment` (string) - 訂單備註
- `account_login` (int64) - 帳戶 login
- `setup_time_utc` (Timestamp) - 訂單下單時間（UTC）
- `done_time_utc` (Timestamp) - 訂單執行時間（UTC）
- `time_expiration_utc` (Timestamp) - 訂單到期時間（UTC）

**DealHistoryData 欄位：**

- `ticket` (uint64) - 成交 ticket 編號
- `profit` (double) - 成交獲利
- `commission` (double) - 手續費
- `fee` (double) - 額外費用
- `price` (double) - 成交價格
- `stop_loss` (double) - 成交當下的 stop loss 水準
- `take_profit` (double) - 成交當下的 take profit 水準
- `swap` (double) - Swap
- `volume` (double) - 成交量
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - 進出類型
- `time` (Timestamp) - 成交時間
- `type` (BMT5_ENUM_DEAL_TYPE) - 成交類型
- `reason` (BMT5_ENUM_DEAL_REASON) - 成交原因
- `position_id` (uint64) - 部位 ID
- `comment` (string) - 成交備註
- `symbol` (string) - 商品名稱
- `external_id` (string) - External ID
- `account_login` (int64) - 帳戶 login
- `time_utc` (Timestamp) - 成交時間（UTC）
- `order` (uint64) - 產生此成交的訂單 ticket
- `magic` (int64) - Expert Advisor magic number

---

## 🧱 相關列舉（來自 proto）

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

定義於 `mt5-term-api-account-helper.proto`。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | 依開倉時間遞增排序 |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | 依開倉時間遞減排序 |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | 依平倉時間遞增排序 |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | 依平倉時間遞減排序 |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | 依 ticket ID 遞增排序 |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | 依 ticket ID 遞減排序 |

**用法：**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

定義於 `mt5-term-api-account-helper.proto`。用於 `OrderHistoryData` 以表示訂單狀態。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | 訂單已檢查，但尚未被經紀商接受 |
| `BMT5_ORDER_STATE_PLACED` | 1 | 訂單已接受 |
| `BMT5_ORDER_STATE_CANCELED` | 2 | 訂單由 client 取消 |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | 訂單部分執行 |
| `BMT5_ORDER_STATE_FILLED` | 4 | 訂單完全執行 |
| `BMT5_ORDER_STATE_REJECTED` | 5 | 訂單被拒絕 |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | 訂單已到期 |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | 訂單註冊中（下單至交易系統） |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | 訂單修改中（變更其參數） |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | 訂單刪除中（自交易系統刪除） |

**用法：**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 檢查歷史中的訂單狀態
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"訂單 {item.history_order.ticket} 已成交")
```

### `BMT5_ENUM_ORDER_TYPE`

定義於 `mt5-term-api-account-helper.proto`。用於 `OrderHistoryData` 以表示訂單類型。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | 市價 Buy 訂單 |
| `BMT5_ORDER_TYPE_SELL` | 1 | 市價 Sell 訂單 |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit 掛單 |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit 掛單 |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop 掛單 |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop 掛單 |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit 掛單 |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit 掛單 |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | 以反向部位平倉 |

**用法：**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 篩選 buy 訂單
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Buy 訂單: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

定義於 `mt5-term-api-account-helper.proto`。用於 `OrderHistoryData` 以表示訂單成交方式。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**用法：**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 檢查成交方式
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK 訂單: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

定義於 `mt5-term-api-account-helper.proto`。用於 `OrderHistoryData` 以表示訂單存續期。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good till cancel |
| `BMT5_ORDER_TIME_DAY` | 1 | Good till current trade day |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good till specified date |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good till specified day |

**用法：**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 檢查時效類型
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC 訂單: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

定義於 `mt5-term-api-account-helper.proto`。用於 `DealHistoryData` 以表示成交進出類型。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | 進場 |
| `BMT5_DEAL_ENTRY_OUT` | 1 | 出場 |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | 反向 |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | 以反向部位平倉 |

**用法：**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 檢查成交進出類型
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"進場成交: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

定義於 `mt5-term-api-account-helper.proto`。用於 `DealHistoryData` 以表示成交類型。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | 餘額 |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | 信用 |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | 額外收費 |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | 修正 |
| `BMT5_DEAL_TYPE_BONUS` | 6 | 紅利 |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | 額外手續費 |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | 每日手續費 |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | 每月手續費 |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | 每日代理手續費 |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | 每月代理手續費 |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | 利率 |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | 已取消的 buy 成交 |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | 已取消的 sell 成交 |
| `BMT5_DEAL_DIVIDEND` | 15 | 股利 |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | 含稅額抵免的股利 |
| `BMT5_DEAL_TAX` | 17 | 稅金 |

**用法：**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 篩選 buy/sell 成交
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Buy 成交: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"餘額操作: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

定義於 `mt5-term-api-account-helper.proto`。用於 `DealHistoryData` 以表示成交原因。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | 成交由手動下單 |
| `BMT5_DEAL_REASON_MOBILE` | 1 | 成交從行動裝置下單 |
| `BMT5_DEAL_REASON_WEB` | 2 | 成交從網頁下單 |
| `BMT5_DEAL_REASON_EXPERT` | 3 | 成交由 expert 下單 |
| `BMT5_DEAL_REASON_SL` | 4 | 成交因 Stop Loss 產生 |
| `BMT5_DEAL_REASON_TP` | 5 | 成交因 Take Profit 產生 |
| `BMT5_DEAL_REASON_SO` | 6 | 成交因 Stop Out 產生 |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | 成交因 rollover 產生 |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | 成交因變動保證金產生 |
| `BMT5_DEAL_REASON_SPLIT` | 9 | 成交因 split 產生 |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | 成交因公司行動產生 |

**用法：**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 檢查成交原因
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Stop Loss 成交: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA 成交: {item.history_deal.ticket}")
```

---

## 🧩 注意事項與訣竅

* **伺服器時間：** `from_dt` 與 `to_dt` 參數使用伺服器時間，而非 UTC。
* **分頁：** 針對大型資料集使用 `page_number` 與 `items_per_page`。設定 `items_per_page=0` 可取得所有結果。
* **總計數：** `arrayTotal` 欄位顯示所有頁面的記錄總數。
* **自動重連：** 內建保護機制，可防範暫時性的 gRPC error。
* **需要連線：** 請先呼叫 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **執行緒安全：** 可安全地從多個 asyncio task 並行呼叫。
* **UUID 處理：** 若未提供，終端機實例 UUID 會由伺服器自動產生。
  若要明確控制（例如在串流情境中），請於建構子傳入 `id_=uuid4()`。
  
---

## 🔗 使用範例

### 1) 取得最近 7 天的歷史

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 最近 7 天
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"記錄總數: {data.arrayTotal}")
        print(f"已回傳: {len(data.history_data)} 筆記錄")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"成交 #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 以分頁取得歷史

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """使用分頁取得所有歷史記錄"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] 第 {page + 1} 頁: {len(data.history_data)} 筆記錄")

        all_records.extend(data.history_data)

        # 檢查是否已取得所有記錄
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] 已擷取的記錄總數: {len(all_records)}")
    return all_records

# 用法：
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) 計算期間內的總獲利

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """計算時間期間內的總獲利"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # 取得全部
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"總獲利（{from_dt.date()} 至 {to_dt.date()}）: ${total_profit:+.2f}")
    return total_profit

# 用法：
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) 取得今天的交易歷史

```python
async def get_today_history(account: MT5Account):
    """取得今天的所有交易"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\n今天的交易活動:")
    print(f"記錄總數: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# 用法：
await get_today_history(account)
```

### 5) 將歷史匯出為 CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """將訂單歷史匯出為 CSV 檔"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Time', 'Symbol', 'Type', 'Volume',
            'Price', 'Profit', 'Commission', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] 已將 {data.arrayTotal} 筆記錄匯出至 {filename}")

# 用法：
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) 取得獲利 vs 虧損交易

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """分析獲利 vs 虧損的交易"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\n交易統計:")
    print(f"  總交易數: {total_trades}")
    print(f"  勝: {wins} ({win_rate:.1f}%)")
    print(f"  負: {losses}")
    print(f"  獲利交易的獲利: ${total_win_profit:.2f}")
    print(f"  虧損交易的獲利: ${total_loss_profit:.2f}")
    print(f"  淨獲利: ${result['net_profit']:+.2f}")

    return result

# 用法：
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## 常見模式

### 取得特定商品的歷史

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """依商品篩選歷史"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### 計算每日獲利

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """計算每日獲利"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 另請參閱

* [positions_history](./positions_history.md) - 取得歷史已平倉部位
* [opened_orders](./opened_orders.md) - 取得目前未平倉的訂單
* [positions_total](./positions_total.md) - 取得未平倉部位的計數
