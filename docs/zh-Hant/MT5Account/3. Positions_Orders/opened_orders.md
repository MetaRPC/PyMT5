# 取得目前已開啟的訂單與部位

> **請求：** 所有目前已開啟訂單與部位的完整快照，含完整明細。

**API 資訊：**

* **低階 API：** `MT5Account.opened_orders(...)`（定義於 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC service：** `mt5_term_api.AccountHelper`
* **Proto 定義：** `OpenedOrders`（定義於 `mt5-term-api-account-helper.proto`）

### RPC

* **Service：** `mt5_term_api.AccountHelper`
* **Method：** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **低階 client（自動產生）：** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 只講重點

* **它是什麼。** 取得所有掛單與未平倉部位的完整明細。
* **為什麼需要它。** 以完整的訂單/部位明細總覽目前交易狀態。
* **何時使用。** 需要完整明細時使用這個。只需要計數時使用 `positions_total()`，只需要 ticket ID 時使用 `opened_orders_tickets()`。

---

## 🎯 用途

用它來取得目前訂單與部位的詳細資訊：

* 取得所有掛單（Buy Limit、Sell Stop 等）
* 取得所有未平倉部位（附帶 P/L 的 Buy/Sell）
* 監控目前交易狀態
* 實作部位管理邏輯
* 在 UI 中顯示目前訂單/部位
* 計算總曝險

---

## 📚 教學

如需逐行說明與範例，請參閱：
**-> [opened_orders - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Method Signature

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Request message：**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Reply message：**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 輸入

| 參數          | 型別                              | 說明                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | 訂單的排序模式（依時間或 ticket ID）        |
| `deadline`    | `datetime`（選填）                | gRPC 呼叫的截止時間（UTC datetime）                    |
| `cancellation_event` | `asyncio.Event`（選填）    | 用來取消操作的事件                               |

**Deadline 選項：**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 搭配排序模式與截止時間
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# 預設排序（依開倉時間遞增）
data = await account.opened_orders()
```

---

## ⬆️ 輸出 - `OpenedOrdersData`

| 欄位              | 型別                        | Python 型別               | 說明                                     |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | 掛單清單                                 |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | 未平倉部位清單                           |

**回傳值：** 本方法回傳 `OpenedOrdersData` 物件，兩個清單皆可作為屬性存取。

### `OpenedOrderInfo`（`opened_orders` 的項目）— 掛單

| 欄位                   | 型別                          | 說明                                                   |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | 結果清單中以零為起始的索引                             |
| `ticket`               | `uint64`                      | 訂單 ticket（唯一 id）                                 |
| `price_current`        | `double`                      | 目前市場價格                                           |
| `price_open`           | `double`                      | 訂單的請求/開啟價格                                    |
| `stop_limit`           | `double`                      | Stop-limit 觸發價格                                    |
| `stop_loss`            | `double`                      | Stop Loss 價格                                         |
| `take_profit`          | `double`                      | Take Profit 價格                                       |
| `volume_current`       | `double`                      | 剩餘（未成交）成交量（lots）                           |
| `volume_initial`       | `double`                      | 初始成交量（lots）                                     |
| `magic_number`         | `int64`                       | Expert Advisor magic number                            |
| `reason`               | `int32`                       | 訂單建立原因碼                                         |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | 訂單類型（buy/sell/limit/stop/…）                      |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | 訂單狀態（placed/filled/…）                            |
| `time_expiration`      | `Timestamp`                   | 到期時間（伺服器時間）                                 |
| `time_setup`           | `Timestamp`                   | 下單時間（伺服器時間）                                 |
| `time_done`            | `Timestamp`                   | 執行/取消時間（伺服器時間）                            |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| 成交方式                                               |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | 到期方式                                               |
| `position_id`          | `int64`                       | 此訂單所屬的部位 id                                    |
| `position_by_id`       | `int64`                       | 反向部位 id（用於 close-by）                           |
| `symbol`               | `string`                      | 交易商品                                               |
| `external_id`          | `string`                      | 經紀商端的 external id                                 |
| `comment`              | `string`                      | 訂單備註                                               |
| `account_login`        | `int64`                       | 帳戶 login（擁有者）                                   |
| `time_expiration_utc`  | `Timestamp`                   | 到期時間（UTC）                                        |
| `time_setup_utc`       | `Timestamp`                   | 下單時間（UTC）                                        |
| `time_done_utc`        | `Timestamp`                   | 執行/取消時間（UTC）                                   |

### `PositionInfo`（`position_infos` 的項目）— 未平倉部位

| 欄位                    | 型別                        | 說明                                        |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | 結果清單中以零為起始的索引                  |
| `ticket`                | `uint64`                    | 部位 ticket（唯一 id）                      |
| `open_time`             | `Timestamp`                 | 部位開倉時間（伺服器時間）                  |
| `volume`                | `double`                    | 部位成交量（lots）                          |
| `price_open`            | `double`                    | 開倉價格                                    |
| `stop_loss`             | `double`                    | Stop Loss 價格                              |
| `take_profit`           | `double`                    | Take Profit 價格                            |
| `price_current`         | `double`                    | 目前市場價格                                |
| `swap`                  | `double`                    | 累計 swap                                   |
| `profit`                | `double`                    | 目前浮動獲利/虧損                           |
| `last_update_time`      | `Timestamp`                 | 最後更新時間（伺服器時間）                  |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | 部位類型（buy/sell）                        |
| `magic_number`          | `int64`                     | Expert Advisor magic number                 |
| `identifier`            | `int64`                     | 部位識別碼                                  |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | 部位開倉的原因                              |
| `symbol`                | `string`                    | 交易商品                                    |
| `comment`               | `string`                    | 部位備註                                    |
| `external_id`           | `string`                    | 經紀商端的 external id                      |
| `position_commission`   | `double`                    | 部位的手續費                                |
| `account_login`         | `int64`                     | 帳戶 login（擁有者）                        |
| `open_time_utc`         | `Timestamp`                 | 部位開倉時間（UTC）                         |
| `last_update_time_utc`  | `Timestamp`                 | 最後更新時間（UTC）                         |

---

## 🧱 相關列舉（來自 proto）

> **注意：** 在 Python 程式碼中，你可以使用 account_helper_pb2 模組中的列舉。本方法使用 **7 個列舉**，共 **40 個常數**。

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

定義於 `mt5-term-api-account-helper.proto`。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | 依開倉時間排序（最舊優先） |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | 依開倉時間排序（最新優先） |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | 依 ticket ID 排序（遞增） |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | 依 ticket ID 排序（遞減） |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE`（用於欄位 `OpenedOrderInfo.type`）

定義於 `mt5-term-api-account-helper.proto`。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | 市價 Buy 訂單（多單部位） |
| `BMT5_ORDER_TYPE_SELL` | 1 | 市價 Sell 訂單（空單部位） |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit 掛單 |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit 掛單 |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop 掛單 |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop 掛單 |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit 訂單 |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit 訂單 |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | 以反向部位平倉的訂單 |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 檢查訂單類型
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Buy Limit 訂單: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE`（用於欄位 `OpenedOrderInfo.state`）

定義於 `mt5-term-api-account-helper.proto`。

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
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | 訂單修改中（變更參數） |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | 訂單刪除中（自交易系統刪除） |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 檢查訂單狀態
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"訂單 {order.ticket} 為活躍中")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`（用於欄位 `OpenedOrderInfo.type_filling`）

定義於 `mt5-term-api-account-helper.proto`。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - 完全成交或取消 |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - 成交可用的量 |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return 執行模式 |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - 將訂單掛入訂單簿 |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 檢查成交方式
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"訂單 {order.ticket} 使用 Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`（用於欄位 `OpenedOrderInfo.type_time`）

定義於 `mt5-term-api-account-helper.proto`。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day（直到當日結束） |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day（直到指定日結束） |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 檢查時效類型
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"訂單 {order.ticket} 為 GTC")
```

### `BMT5_ENUM_POSITION_TYPE`（用於欄位 `PositionInfo.type`）

定義於 `mt5-term-api-account-helper.proto`。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Buy 部位（多單） |
| `BMT5_POSITION_TYPE_SELL` | 1 | Sell 部位（空單） |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 檢查部位類型
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"多單部位: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON`（用於欄位 `PositionInfo.reason`）

定義於 `mt5-term-api-account-helper.proto`。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | 部位由 client 手動開倉 |
| `BMT5_POSITION_REASON_MOBILE` | 1 | 部位透過行動裝置應用程式開倉 |
| `BMT5_POSITION_REASON_WEB` | 2 | 部位透過網頁平台開倉 |
| `BMT5_POSITION_REASON_EXPERT` | 3 | 部位由 Expert Advisor 開倉 |
| `ORDER_REASON_SL` | 4 | 部位由 Stop Loss 平倉 |
| `ORDER_REASON_TP` | 5 | 部位由 Take Profit 平倉 |
| `ORDER_REASON_SO` | 6 | 部位由 Stop Out 平倉 |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 檢查部位原因
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"部位 {pos.ticket} 由 EA 開倉")
```

---

## 🧩 注意事項與訣竅

* **自動重連：** 所有 `MT5Account` 方法皆透過 `execute_with_reconnect` 內建自動重連機制，可防範暫時性的 gRPC error。
* **預設逾時：** 若 `deadline` 為 `None`，本方法會無限期等待（或直到伺服器逾時）。
* **兩個獨立清單：** 訂單與部位回傳於各自的清單 - 兩者都要檢查。
* **需要連線：** 使用本方法前必須先呼叫 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **完整明細：** 本方法回傳完整的訂單/部位資訊 - 若要較輕量的 payload，請使用 `opened_orders_tickets()`。
* **執行緒安全：** 所有 async 方法皆可安全地從多個 asyncio task 並行呼叫。
* **UUID 處理：** 若未提供，終端機實例 UUID 會由伺服器自動產生。若要明確控制（例如在串流情境中），請於建構子傳入 `id_=uuid4()`。

---

## 🔗 使用範例

### 1) 取得所有已開啟的訂單與部位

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"掛單: {len(data.opened_orders)}")
        print(f"未平倉部位: {len(data.position_infos)}")

        # 顯示部位
        for pos in data.position_infos:
            print(f"部位 #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # 顯示訂單
        for order in data.opened_orders:
            print(f"訂單 #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 分別計算訂單與部位數量

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """取得已開啟訂單與部位的摘要"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] 掛單: {summary['orders_count']}")
    print(f"[OK] 未平倉部位: {summary['positions_count']}")
    print(f"[OK] 總計: {summary['total_count']}")

    return summary

# 用法：
summary = await get_opened_summary(account)
```

### 3) 計算總浮動 P/L

```python
async def get_total_profit(account: MT5Account) -> float:
    """計算所有部位的總浮動獲利/虧損"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"總浮動 P/L: ${total_profit:+.2f}")
    return total_profit

# 用法：
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] 帳戶虧損中: ${profit:.2f}")
```

### 4) 依商品尋找部位

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """取得特定商品的所有未平倉部位"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] 找到 {len(positions)} 個 {symbol} 的部位")
    return positions

# 用法：
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) 顯示部位明細

```python
async def display_positions(account: MT5Account):
    """以格式化輸出顯示所有部位"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] 沒有未平倉部位")
        return

    print(f"\n{'='*80}")
    print(f"未平倉部位 ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symbol':<10} {'Volume':<8} {'Price':<10} {'Current':<10} {'Profit':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'總計:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# 用法：
await display_positions(account)
```

### 6) 監控新的訂單/部位

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """監控訂單/部位的異動"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # 收集所有目前的 ticket
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # 偵測新項目
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] 新 {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] 已平倉 {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 用法：
# await monitor_opened(account, interval=5.0)
```

### 7) 取得依獲利排序的部位

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """取得績效最差的部位"""
    data = await account.opened_orders()

    # 依獲利排序（最差優先）
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\n最差的 {limit} 個部位:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# 用法：
worst = await get_worst_positions(account, limit=5)
```

### 8) 檢查商品是否有未平倉部位

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """檢查商品是否有未平倉部位"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] 找到 {symbol} 的部位")
    else:
        print(f"[INFO] 沒有 {symbol} 的部位")

    return has_pos

# 用法：
if not await has_position_for_symbol(account, "EURUSD"):
    print("可開新的 EURUSD 部位")
```

---

## 常見模式

### 快速查詢部位

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """依 ticket 尋找特定部位"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### 依商品計算曝險

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """計算每個商品的總成交量"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 另請參閱

* [positions_total](./positions_total.md) - 只取得計數（較快）
* [opened_orders_tickets](./opened_orders_tickets.md) - 只取得 ticket ID
* [positions_history](./positions_history.md) - 取得歷史已平倉部位
* [order_history](./order_history.md) - 取得歷史訂單
