# 获取未平仓订单和持仓的 ticket ID

> **请求：** 获取当前所有未平仓订单和持仓的 ticket ID（轻量替代方案，无需获取完整详情）。

**API 信息：**

* **底层 API：** `MT5Account.opened_orders_tickets(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.AccountHelper`
* **Proto 定义：** `OpenedOrdersTickets`（定义于 `mt5-term-api-account-helper.proto`）

### RPC

* **服务：** `mt5_term_api.AccountHelper`
* **方法：** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **底层客户端（自动生成）：** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 仅获取未平仓订单和持仓的 ticket ID，不返回完整详情。
* **用途。** 以较低开销检查当前存在哪些订单和持仓。比 `opened_orders()` 更高效。
* **适用场景：** 只需要 ticket ID 时使用此方法；需要完整详情时使用 `opened_orders()`。

---

## 🎯 用途

使用此方法仅获取 ticket ID：

* 检查当前有哪些订单和持仓处于未平仓状态
* 保存 ticket ID，以便后续查询
* 高效监控新订单和已平仓订单
* 与获取完整的 `opened_orders()` 数据相比，返回的数据量更小
* 获取完整详情前快速检查订单或持仓是否存在

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [opened_orders_tickets - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## 方法签名

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**请求消息：**

```protobuf
message OpenedOrdersTicketsRequest {
  // 无需参数
}
```

**响应消息：**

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

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline` | `datetime`（可选） | gRPC 调用截止时间（UTC 时间） |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件 |

**无需其他参数**——此方法只返回 ticket ID。

**截止时间设置方式：**

```python
from datetime import datetime, timedelta, timezone

# 设置截止时间
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# 不设置截止时间
data = await account.opened_orders_tickets()
```

---

## ⬆️ 输出 - `OpenedOrdersTicketsData`

| 字段 | 类型 | Python 类型 | 描述 |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets` | `repeated int64` | `list[int]` | 挂单 ticket ID 列表 |
| `opened_position_tickets` | `repeated int64` | `list[int]` | 未平仓持仓 ticket ID 列表 |

**返回值：** 方法返回 `OpenedOrdersTicketsData` 对象，可通过对应属性访问这两个列表。

---

## 🧱 相关枚举（来自 proto）

此方法不使用枚举。

---

## 🧩 说明与提示

* **自动重连：** 所有 `MT5Account` 方法都内置了针对临时 gRPC 错误的保护机制。
* **轻量：** 只返回 ticket ID，数据量远小于 `opened_orders()`。
* **两个独立列表：** 订单 ticket 和持仓 ticket 分别存放在两个列表中。
* **需要先连接：** 请先调用 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **线程安全：** 可在多个 asyncio 任务中并发调用。
* **UUID 处理：** 如果未提供终端实例 UUID，服务器会自动生成。需要显式指定时（例如在流式场景中），可在构造函数中传入 `id_=uuid4()`。

---

## 🔗 使用示例

### 1）获取全部 ticket ID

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

        print(f"订单 ticket：{data.opened_orders_tickets}")
        print(f"持仓 ticket：{data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2）检查 ticket 是否存在

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """检查未平仓订单或持仓中是否存在该 ticket ID"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] 找到 ticket #{ticket}")
    else:
        print(f"[INFO] 未找到 ticket #{ticket}")

    return exists

# 用法：
if await ticket_exists(account, 123456):
    print("订单/持仓仍处于未平仓状态")
```

### 3）监控 ticket 变化

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """监控 ticket ID 的变化"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] 新 ticket：#{ticket}")
                for ticket in closed:
                    print(f"[-] 已关闭 ticket：#{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 用法：
# await monitor_tickets(account, interval=5.0)
```

### 4）合并获取全部 ticket

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """合并获取所有订单和持仓的 ticket"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Ticket 总数：{len(all_tickets)}")
    return all_tickets

# 用法：
tickets = await get_all_tickets(account)
print(f"全部 ticket：{tickets}")
```

### 5）与上一次快照进行比较

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """将当前 ticket 与上一次快照进行比较"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] 新订单：{result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] 已关闭订单：{result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] 新持仓：{result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] 已平仓持仓：{result['closed_positions']}")

    return result

# 用法：
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## 常见用法

### 快速统计

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """统计订单和持仓数量"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### 获取 ticket 集合

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """获取 ticket ID 集合，便于比较"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 另请参阅

* [opened_orders](./opened_orders.md) - 获取订单和持仓的完整详情
* [positions_total](./positions_total.md) - 仅统计数量（返回数据更少）
* [positions_history](./positions_history.md) - 获取已平仓持仓的历史记录
