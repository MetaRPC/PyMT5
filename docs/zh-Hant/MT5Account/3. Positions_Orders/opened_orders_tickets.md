# 取得已開啟訂單與部位的 Ticket ID

> **請求：** 所有目前已開啟訂單與部位的 ticket ID（完整明細的輕量替代方案）。

**API 資訊：**

* **低階 API：** `MT5Account.opened_orders_tickets(...)`（定義於 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC service：** `mt5_term_api.AccountHelper`
* **Proto 定義：** `OpenedOrdersTickets`（定義於 `mt5-term-api-account-helper.proto`）

### RPC

* **Service：** `mt5_term_api.AccountHelper`
* **Method：** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **低階 client（自動產生）：** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 只講重點

* **它是什麼。** 只取得已開啟訂單與部位的 ticket ID，不含完整明細。
* **為什麼需要它。** 輕量地檢查存在哪些訂單/部位。比 `opened_orders()` 更有效率。
* **何時使用。** 當你只需要 ticket ID 時使用這個。需要完整明細時使用 `opened_orders()`。

---

## 🎯 用途

用它來只取得 ticket ID：

* 檢查目前有哪些訂單/部位開啟中
* 追蹤 ticket ID 以供後續查詢
* 有效率地監控新增/平倉的訂單
* 比完整的 `opened_orders()` 更輕量的 payload
* 在取得完整明細前快速檢查存在與否

---

## 📚 教學

如需逐行說明與範例，請參閱：
**-> [opened_orders_tickets - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Method Signature

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Request message：**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Reply message：**

```protobuf
message OpenedOrdersTicketsReply {
  oneof response {
    OpenedOrdersTicketsData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersTicketsData {
  repeated int64 opened_orders_tickets = 1;
  repeated int64 opened_position_tickets = 2;
}
```

---

## 🔽 輸入

| 參數          | 型別                    | 說明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime`（選填）      | gRPC 呼叫的截止時間（UTC datetime）                    |
| `cancellation_event` | `asyncio.Event`（選填） | 用來取消操作的事件                               |

**無額外參數** - 本方法只回傳 ticket ID。

**Deadline 選項：**

```python
from datetime import datetime, timedelta, timezone

# 搭配截止時間
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# 不搭配截止時間
data = await account.opened_orders_tickets()
```

---

## ⬆️ 輸出 - `OpenedOrdersTicketsData`

| 欄位                        | 型別                | Python 型別    | 說明                                             |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | 掛單 ticket ID 清單                              |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | 未平倉部位 ticket ID 清單                        |

**回傳值：** 本方法回傳 `OpenedOrdersTicketsData` 物件，兩個清單皆可作為屬性存取。

---

## 🧱 相關列舉（來自 proto）

本方法未使用列舉。

---

## 🧩 注意事項與訣竅

* **自動重連：** 所有 `MT5Account` 方法皆內建保護機制，可防範暫時性的 gRPC error。
* **輕量：** 只回傳 ticket ID - payload 比 `opened_orders()` 小很多。
* **兩個獨立清單：** 訂單 ticket 與部位 ticket 位於各自的清單。
* **需要連線：** 必須先呼叫 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **執行緒安全：** 可安全地從多個 asyncio task 並行呼叫。
* **UUID 處理：** 若未提供，終端機實例 UUID 會由伺服器自動產生。若要明確控制（例如在串流情境中），請於建構子傳入 `id_=uuid4()`。

---

## 🔗 使用範例

### 1) 取得所有 ticket ID

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
        data = await account.opened_orders_tickets(deadline=deadline)

        print(f"訂單 ticket: {data.opened_orders_tickets}")
        print(f"部位 ticket: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 檢查 ticket 是否存在

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """檢查 ticket ID 是否存在於已開啟的訂單/部位中"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] 找到 ticket #{ticket}")
    else:
        print(f"[INFO] 找不到 ticket #{ticket}")

    return exists

# 用法：
if await ticket_exists(account, 123456):
    print("訂單/部位仍開啟中")
```

### 3) 監控 ticket 異動

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """監控 ticket ID 的異動"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] 新 ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] 已平倉 ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 用法：
# await monitor_tickets(account, interval=5.0)
```

### 4) 取得合併後的所有 ticket

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """取得合併後的所有訂單與部位 ticket"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] ticket 總數: {len(all_tickets)}")
    return all_tickets

# 用法：
tickets = await get_all_tickets(account)
print(f"所有 ticket: {tickets}")
```

### 5) 與前一個快照比較

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """將目前的 ticket 與前一個快照比較"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] 新訂單: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] 已平倉訂單: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] 新部位: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] 已平倉部位: {result['closed_positions']}")

    return result

# 用法：
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## 常見模式

### 快速計數檢查

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """取得訂單與部位的計數"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Ticket 集合運算

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """以集合形式取得 ticket ID 以便比較"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 另請參閱

* [opened_orders](./opened_orders.md) - 取得訂單與部位的完整明細
* [positions_total](./positions_total.md) - 只取得計數（更輕量）
* [positions_history](./positions_history.md) - 取得歷史已平倉部位
