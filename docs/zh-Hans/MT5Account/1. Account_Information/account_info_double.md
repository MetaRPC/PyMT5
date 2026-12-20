# 获取账户的 double 类型属性

> **请求：** 通过属性标识符，从 **MT5** 终端获取指定的 double 类型账户属性。

**API 信息：**

* **底层 API：** `MT5Account.account_info_double(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC service：** `mt5_term_api.AccountInformation`
* **Proto 定义：** `AccountInfoDouble`（定义于 `mt5-term-api-account-information.proto`）

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **方法：** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **底层客户端（自动生成）：** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 核心要点

* **功能。** 根据 ID 获取指定的 double 类型账户属性，例如余额、净值和保证金。
* **用途。** 无需获取全部账户数据，即可读取单项账户指标，适合进行针对性检查。
* **适用场景。** 需要查询多个属性时使用 `account_summary()`；只查询单个属性时使用此方法。

---

## 🎯 用途

用于查询指定的数值型账户属性：

* 交易前检查账户余额
* 监控已用保证金和保证金水平
* 检查可用保证金是否充足
* 跟踪浮动盈亏
* 监控追加保证金（margin call）和强制平仓（stop out）水平

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [account_info_double - 工作原理](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## 方法签名

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**请求消息：**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**响应消息：**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| --- | --- | --- |
| `property_id` | `AccountInfoDoublePropertyType`（enum） | 指定要获取的账户属性的标识符 |
| `deadline` | `datetime`（可选） | gRPC 调用的截止时间（UTC 时间） |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件 |

**deadline 设置方式：**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. 使用 deadline（推荐）
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. 使用 cancellation_event
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# 稍后：cancel_event.set()

# 3. 不设置 deadline（若已配置则使用默认超时）
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ 输出

| 字段 | 类型 | Python 类型 | 描述 |
| --- | --- | --- | --- |
| `requested_value` | `double` | `float` | 所请求账户属性的值 |

**返回值：** 方法直接返回 `float`（取自 `AccountInfoDoubleData.requested_value`）。

---

## 🧱 相关 enum（来自 proto）

> **💡 说明：** 为便于阅读，表格中使用了简写的常量名。
> 在 Python 代码中，可以使用完整形式或简写形式：
>
> **完整形式：** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **简写形式：** `account_info_pb2.ACCOUNT_BALANCE`
>
> 两种形式在 Python protobuf 中都有效。为简洁起见，建议使用**简写形式**。

### `AccountInfoDoublePropertyType`

定义于 `mt5-term-api-account-information.proto`。

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `ACCOUNT_BALANCE` | 0 | 以账户货币计价的余额 |
| `ACCOUNT_CREDIT` | 1 | 以账户货币计价的信用额 |
| `ACCOUNT_PROFIT` | 2 | 以账户货币计价的当前盈亏 |
| `ACCOUNT_EQUITY` | 3 | 以账户货币计价的净值 |
| `ACCOUNT_MARGIN` | 4 | 以账户货币计价的已用保证金 |
| `ACCOUNT_MARGIN_FREE` | 5 | 以账户货币计价的可用保证金 |
| `ACCOUNT_MARGIN_LEVEL` | 6 | 账户保证金水平（百分比） |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | margin call（追加保证金）阈值（按百分比或账户货币金额表示） |
| `ACCOUNT_MARGIN_SO_SO` | 8 | stop out（强制平仓）阈值（按百分比或账户货币金额表示） |
| `ACCOUNT_MARGIN_INITIAL` | 9 | 挂单预留的初始保证金 |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | 维持保证金（维持头寸所需的最低净值） |
| `ACCOUNT_ASSETS` | 11 | 账户当前资产 |
| `ACCOUNT_LIABILITIES` | 12 | 账户当前负债 |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | 当前被冻结的佣金金额 |

**在 Python 中的用法：**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 直接访问常量
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# 或使用 enum 完整名称
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 说明与提示

* **自动重新连接：** 所有 `MT5Account` 方法都内置了对临时 gRPC 错误 的保护，并通过 `execute_with_reconnect` 自动重新连接。
* **默认超时：** 如果 `deadline` 为 `None`，方法会一直等待，直到服务器超时或操作完成。
* **属性取值类型：** 根据账户设置，margin call（追加保证金）和 stop out（强制平仓）阈值可能以百分比或账户货币金额表示。
* **线程安全：** 所有 async 方法都可以由多个 asyncio task 并发安全调用。

---

## 🔗 使用示例

### 1）获取账户余额

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 创建账户实例
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # 先连接服务器
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # 设置 deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # 获取余额
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"账户余额：${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2）获取当前净值

```python
async def get_equity(account: MT5Account) -> float:
    """获取当前账户净值"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# 用法：
equity = await get_equity(account)
print(f"当前净值：${equity:.2f}")
```

### 3）交易前检查保证金水平

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    检查保证金水平是否高于最低阈值。

    参数：
        account：MT5Account 实例
        min_level：要求的最低保证金水平（%）

    返回：
        如果保证金水平充足则返回 True

    异常：
        ValueError：当保证金水平低于最低值时抛出
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"保证金水平：{margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"保证金水平 {margin_level:.2f}% 低于最低值 {min_level:.2f}%"
        )

    return True

# 用法：
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] 可以安全交易")
except ValueError as e:
    print(f"[ERROR] 无法交易：{e}")
```

### 4）获取可用保证金

```python
async def get_free_margin(account: MT5Account) -> float:
    """获取可用保证金"""
    # 不设置 deadline，使用默认超时
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# 用法：
free_margin = await get_free_margin(account)
print(f"可用保证金：${free_margin:.2f}")
```

### 5）监控浮动盈亏

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """每隔 N 秒监控浮动 P/L"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] 浮动 P/L：{sign}${profit:.2f}")

        except Exception as e:
            print(f"错误：{e}")

        await asyncio.sleep(interval)

# 用法：
# await monitor_profit(account, interval=5.0)  # 每 5 秒更新一次
```

### 6）依次查询多个属性

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """获取完整的保证金信息"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # 获取已用保证金
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # 获取可用保证金
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # 获取保证金水平
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# 用法：
info = await get_margin_info(account)
print(f"保证金信息：")
print(f"  已用：${info.used_margin:.2f}")
print(f"  可用：${info.free_margin:.2f}")
print(f"  保证金水平：{info.margin_level:.2f}%")

# 注意：为获得更好的性能，建议改用 account_summary()
# 一次调用即可获取全部属性
```

### 7）使用 cancellation event

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """获取余额并支持取消操作"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("操作已取消")
        raise

# 用法：
cancel_event = asyncio.Event()

# 启动操作
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# 1 秒后取消
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("已由用户取消")
```

---

## 🔧 常见用法

### 安全交易检查

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    检查账户的可用保证金是否足以进行交易。

    参数：
        account：MT5Account 实例
        required_margin：本次交易所需的保证金

    返回：
        如果可用保证金充足则返回 True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] 保证金不足：需要 ${required_margin:.2f}，当前为 ${free_margin:.2f}")
        return False

    print(f"[OK] 可用保证金充足：${free_margin:.2f}")
    return True
```

### 保证金水平警告机制

```python
async def check_margin_warning(account: MT5Account):
    """检查保证金水平，过低时发出警告"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] 保证金水平为 {level:.2f}%——即将触发强制平仓（stop out）！")
    elif level < 200:
        print(f"[WARNING] 保证金水平为 {level:.2f}%——已进入追加保证金（margin call）区间")
    elif level < 500:
        print(f"[CAUTION] 保证金水平为 {level:.2f}%——请密切关注")
    else:
        print(f"[OK] 保证金水平为 {level:.2f}%")
```

### 账户健康状况检查

```python
async def check_account_health(account: MT5Account):
    """全面检查账户健康状况"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # 获取所有关键指标
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"账户健康状况报告：")
    print(f"  余额：${balance:.2f}")
    print(f"  净值：${equity:.2f}")
    print(f"  浮动 P/L：${profit:+.2f}")
    print(f"  保证金水平：{margin_level:.2f}%")

    # 健康状况评分
    if margin_level > 500 and equity >= balance:
        print("  状态：[HEALTHY]")
    elif margin_level > 200:
        print("  状态：[MODERATE]")
    else:
        print("  状态：[RISKY]")
```

---

## 📚 另请参阅

* [account_summary](./account_summary.md) - 一次调用获取全部账户属性（推荐）
* [account_info_integer](./account_info_integer.md) - 获取指定的 integer 类型账户属性
* [account_info_string](./account_info_string.md) - 获取指定的 string 类型账户属性
