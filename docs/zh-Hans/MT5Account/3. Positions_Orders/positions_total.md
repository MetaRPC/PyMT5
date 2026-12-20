# 获取未平仓持仓总数

> **请求：** 获取交易账户当前未平仓持仓的总数。

**API 信息：**

* **底层 API：** `MT5Account.positions_total(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.TradeFunctions`
* **Proto 定义：** `PositionsTotal` (定义于 `mt5-term-api-trade-functions.proto`)
* **此方法中的枚举：** 0 个枚举（仅返回简单计数）

### RPC

* **Service:** `mt5_term_api.TradeFunctions`
* **方法：** `PositionsTotal(Empty) -> PositionsTotalReply`
* **底层客户端（自动生成）：** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 仅统计未平仓持仓数量，不获取持仓详情。
* **用途。** 快速查看是否有未平仓持仓，可用于风险管理和交易逻辑。
* **适用场景：** 只需要数量时使用此方法；需要持仓完整详情时使用 `opened_orders()`。

---

## 🎯 用途

使用此方法快速统计未平仓持仓数量：

* 检查当前是否有未平仓持仓
* 开立新仓前监控持仓数量
* 实现持仓数量限制（最大并发持仓数）
* 无需加载完整持仓数据即可快速检查状态
* 高效——传输的数据量很少

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## 方法签名

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**请求消息：**

```protobuf
message Empty {
  // 无需参数
}
```

**响应消息：**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 输入参数

| 参数          | 类型                    | 描述                                                  |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime`（可选）   | gRPC 调用的截止时间（UTC）              |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件                    |

**无需其他参数**——此方法只返回总数。

**截止时间设置方式：**

```python
from datetime import datetime, timedelta, timezone

# 1. 设置截止时间（推荐）
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. 设置 cancellation_event
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. 不设置截止时间（使用已配置的默认超时）
result = await account.positions_total()
```

---

## ⬆️ 输出 - `PositionsTotalData`

| 字段              | 类型    | Python 类型   | 描述                                              |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | 当前未平仓持仓总数         |

**返回值：** 方法返回 `PositionsTotalData` 对象，可通过属性读取 `total_positions` 字段。

**读取数量：**

```python
data = await account.positions_total()
count = data.total_positions
print(f"未平仓持仓数量：{count}")
```

---

## 🧩 说明与提示

* **自动重连：** 所有 `MT5Account` 方法都内置了针对临时 gRPC 错误的保护，并通过 `execute_with_reconnect` 自动重连。
* **默认超时：** 如果 `deadline` 为 `None`，方法会一直等待，直到服务器超时或操作完成。
* **轻量级：** 此方法只返回数量；如需获取持仓详情，请使用 `opened_orders()`。
* **需要先连接：** 使用此方法前，必须先调用 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **实时计数：** 返回值反映调用时的当前状态。
* **线程安全：** 所有异步方法都可以由多个 asyncio 任务并发安全调用。
* **UUID 处理：** 如果未提供终端实例 UUID，服务器会自动生成。若要显式控制（例如在流式场景中），可在创建对象时传入 `id_=uuid4()`。

---

## 🔗 使用示例

### 1) 获取未平仓持仓总数

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # 创建账户实例
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # 先连接账户
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 设置截止时间
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # 获取持仓总数
        data = await account.positions_total(deadline=deadline)

        print(f"未平仓持仓总数：{data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 检查是否有未平仓持仓

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    检查当前是否存在未平仓持仓。

    返回值：
        如果存在未平仓持仓，则返回 True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] 当前有 {data.total_positions} 个未平仓持仓")
    else:
        print("[OK] 当前没有未平仓持仓")

    return has_positions

# 用法：
if await has_open_positions(account):
    print("账户存在活动持仓")
else:
    print("账户当前没有持仓")
```

### 3) 持仓数量限制检查

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    检查当前持仓数量是否低于上限。

    参数：
        account：MT5Account 实例
        max_positions：允许的最大未平仓持仓数

    返回值：
        如果还能开立新持仓，则返回 True
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] 已达到持仓数量上限：{current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] 还可以开立 {remaining} 个持仓")
    return True

# 用法：
if await check_position_limit(account, max_positions=5):
    # 下新订单
    pass
else:
    print("无法开立新持仓：已达到数量上限")
```

### 4) 监控持仓数量

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    每隔 N 秒监控一次持仓数量。

    参数：
        account：MT5Account 实例
        interval：检查间隔，单位为秒
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] 新开立持仓：当前共 {count} 个")
                else:
                    print(f"[-] 持仓已平仓：当前共 {count} 个")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] 持仓数量：{count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 用法：
# await monitor_positions(account, interval=5.0)  # 每 5 秒更新一次
```

### 5) 交易前检查

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    检查账户是否还能开立新持仓。

    参数：
        account：MT5Account 实例
        max_positions：允许同时持有的最大持仓数

    返回值：
        如果允许交易，则返回 True
    """
    # 获取持仓数量
    data = await account.positions_total()
    count = data.total_positions

    # 检查持仓数量限制
    if count >= max_positions:
        print(f"[ERROR] 超出持仓数量上限：{count}/{max_positions}")
        return False

    print(f"[OK] 当前持仓数：{count}/{max_positions}")
    return True

# 用法：
if await validate_can_trade(account, max_positions=10):
    # 下单
    pass
else:
    print("交易已阻止：持仓数量过多")
```

### 6) 等待持仓全部平仓

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    等待所有持仓平仓。

    参数：
        account：MT5Account 实例
        timeout_seconds：最长等待时间
        check_interval：检查间隔

    异常：
        TimeoutError：如果持仓在规定时间内仍未平仓
    """
    import time
    start_time = time.time()

    print("正在等待所有持仓平仓……")

    while True:
        # 检查是否超时
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"超时：{data.total_positions} 个持仓仍未平仓，等待时间为 {timeout_seconds}s"
            )

        # 获取持仓数量
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] 所有持仓均已平仓")
            return

        print(f"[INFO] 正在等待……仍有 {count} 个持仓未平仓")
        await asyncio.sleep(check_interval)

# 用法：
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) 持仓数量提醒系统

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    持仓数量达到阈值时发出提醒。

    参数：
        account：MT5Account 实例
        warning_threshold：达到此数量时发出警告
        critical_threshold：达到此数量时发出严重警告
        interval：检查间隔，单位为秒
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] 当前有 {count} 个持仓，已达到上限！")
            elif count >= warning_threshold:
                print(f"[WARNING] 当前有 {count} 个持仓，接近上限")
            else:
                print(f"[OK] 当前有 {count} 个持仓")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 用法：
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) 将持仓数量与目标值比较

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    将当前持仓数量与目标值进行比较。

    参数：
        account：MT5Account 实例
        target_positions：目标持仓数

    返回值：
        包含对比结果的字典
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] 正好达到目标：{current} 个持仓")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} 高于目标（{current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} 低于目标（{current}/{target_positions})")

    return result

# 用法：
result = await compare_with_target(account, target_positions=5)
print(f"状态： {result['status']}")
```

---

## 常见用法

### 快速检查持仓

```python
async def is_flat(account: MT5Account) -> bool:
    """检查账户是否没有未平仓持仓"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### 持仓数量限制保护

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """检查是否可以再开立一个持仓"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### 交易前风险检查

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """交易前进行全面风险检查"""
    data = await account.positions_total()

    # 同时持仓不超过 10 个
    if data.total_positions >= 10:
        print("[ERROR] 未平仓持仓过多")
        return False

    print(f"[OK] 风险检查通过（{data.total_positions} 个持仓）")
    return True
```

---

## 📚 另请参阅

* [opened_orders](./opened_orders.md) - 获取全部未平仓订单和持仓的完整详情
* [opened_orders_tickets](./opened_orders_tickets.md) - 仅获取 ticket ID（返回数据少于 opened_orders）
* [positions_history](./positions_history.md) - 获取已平仓持仓的历史记录
