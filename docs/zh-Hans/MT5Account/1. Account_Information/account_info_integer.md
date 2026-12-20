# 获取账户的 integer 类型属性

> **请求：** 通过属性标识符，从 **MT5** 终端获取指定的 integer 类型账户属性。

**API 信息：**

* **底层 API：** `MT5Account.account_info_integer(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.AccountInformation`
* **Proto 定义：** `AccountInfoInteger`（定义于 `mt5-term-api-account-information.proto`）

### RPC

* **服务：** `mt5_term_api.AccountInformation`
* **方法：** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **底层客户端（自动生成）：** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 根据属性标识符获取指定的 integer 类型账户属性，例如登录号、杠杆和交易模式。
* **用途：** 无需获取全部账户数据，即可读取单项账户设置，适合检查账户配置。
* **适用场景：** 需要查询多个属性时使用 `account_summary()`；只查询单个属性时使用此方法。

---

## 🎯 用途

用于查询指定的 integer 类型账户属性：

* 获取账户登录号
* 检查账户杠杆
* 检查交易权限（是否允许交易、是否允许 Expert Advisor 交易）
* 检查账户交易模式（demo/real/contest）
* 获取 挂单数量上限
* 检查保证金计算模式
* 检查 FIFO 平仓规则和 hedge 设置

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [account_info_integer - 工作原理](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## 方法签名

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**请求消息：**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**响应消息：**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| --- | --- | --- |
| `property_id` | `AccountInfoIntegerPropertyType`（enum） | 指定要获取的账户属性的标识符 |
| `deadline` | `datetime`（可选） | gRPC 调用的截止时间（UTC 时间） |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件 |

**deadline 设置方式：**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. 使用 deadline（推荐）
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. 使用 cancellation_event
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. 不设置 deadline（若已配置则使用默认超时）
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ 输出

| 字段 | 类型 | Python 类型 | 描述 |
| --- | --- | --- | --- |
| `requested_value` | `int64` | `int` | 所查询账户属性的值 |

**返回值：** 方法直接返回 `int`（取自 `AccountInfoIntegerData.requested_value`）。

---

## 🧱 相关 enum（来自 proto）

> **说明：** 为便于阅读，表格中使用了简写的常量名。
> 在 Python 代码中，可以使用完整形式或简写形式：
>
> **完整形式：** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **简写形式：** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> 两种形式在 Python protobuf 中都有效。为简洁起见，建议使用**简写形式**。

### `AccountInfoIntegerPropertyType`

定义于 `mt5-term-api-account-information.proto`。

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `ACCOUNT_LOGIN` | 0 | 账户登录号 |
| `ACCOUNT_TRADE_MODE` | 1 | 账户交易模式（demo/real/contest） |
| `ACCOUNT_LEVERAGE` | 2 | 账户杠杆 |
| `ACCOUNT_LIMIT_ORDERS` | 3 | 允许的活动 挂单最大数量 |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | 强平阈值的计量模式 |
| `ACCOUNT_TRADE_ALLOWED` | 5 | 当前账户是否允许交易 |
| `ACCOUNT_TRADE_EXPERT` | 6 | 是否允许 Expert Advisor 交易 |
| `ACCOUNT_MARGIN_MODE` | 7 | 保证金计算模式 |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | 账户货币的小数位数 |
| `ACCOUNT_FIFO_CLOSE` | 9 | 标记是否只能按 FIFO 规则平仓 |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | 是否允许对冲 |

**在 Python 中的用法：**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 直接访问常量
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# 或使用 enum 完整名称
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 说明与提示

* **自动重新连接：** 所有 `MT5Account` 方法都内置了对临时 gRPC 错误 的保护，并通过 `execute_with_reconnect` 自动重新连接。
* **默认超时：** 如果 `deadline` 为 `None`，方法会一直等待，直到服务器超时或操作完成。
* **优先使用 account_summary：** 查询多个属性时建议改用 `account_summary()`，避免多次往返调用。
* **需要先连接：** 使用此方法前，必须先调用 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **布尔值：** `TRADE_ALLOWED`、`TRADE_EXPERT`、`FIFO_CLOSE` 和 `HEDGE_ALLOWED` 等属性返回 1（true）或 0（false）。
* **线程安全：** 所有 async 方法可由多个 asyncio task 并发调用，且是安全的。
* **UUID 处理：** 如果未提供 terminal instance UUID，服务器会自动生成。
  如需显式控制（例如 streaming 场景），可在构造函数中传入 `id_=uuid4()`。

---

## 🔗 使用示例

### 1）获取账户杠杆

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

        # 获取杠杆
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"账户杠杆： 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2）获取账户登录号

```python
async def get_account_login(account: MT5Account) -> int:
    """获取账户登录号"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# 用法：
login = await get_account_login(account)
print(f"账户登录号： {login}")
```

### 3）检查账户是否允许交易

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    检查此账户是否允许交易。

    返回：
        允许交易时返回 True，否则返回 False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # 返回 1（true）或 0（false）
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] 账户允许交易")
    else:
        print("[ERROR] 账户已禁用交易")

    return is_allowed

# 用法：
if await is_trading_allowed(account):
    # 下单
    pass
else:
    print("此账户无法进行交易")
```

### 4）检查 Expert Advisor 权限

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """检查是否允许 Expert Advisor 交易"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# 用法：
if await is_ea_allowed(account):
    print("[OK] Expert Advisor 可以交易")
else:
    print("[ERROR] Expert Advisor 已被禁用")
```

### 5）获取 挂单数量上限

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """获取允许的 挂单最大数量"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# 用法：
max_orders = await get_max_pending_orders(account)
print(f"挂单最大数量：{max_orders}")

if max_orders == 0:
    print("[WARNING] pending order 数量不受限制（或上限为无限）")
```

### 6）检查账户类型（demo/real/contest）

```python
async def get_account_type(account: MT5Account) -> str:
    """
    获取账户交易模式。

    返回：
        "DEMO"、"CONTEST" 或 "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # 映射为易读的名称
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"账户类型：{mode_name}")

    return mode_name

# 用法：
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] 当前使用 demo 账户")
elif account_type == "REAL":
    print("[CRITICAL] 当前使用 real 账户，请谨慎操作！")
```

### 7）检查对冲设置

```python
async def check_hedging_settings(account: MT5Account):
    """检查是否启用了 hedge 和 FIFO 平仓规则"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # 检查是否允许对冲
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # 检查 FIFO 平仓规则
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"对冲设置：")
    print(f"  允许对冲：{'是' if hedge_allowed else '否'}")
    print(f"  FIFO 平仓： {'已启用' if fifo_close else '已禁用'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# 用法：
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] 可以在同一 symbol 上开立方向相反的头寸")
else:
    print("[INFO] 不允许对冲——当前为净额模式")
```

---

## 常见用法

### 交易前检查

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    检查账户是否已准备好进行交易。

    返回：
        账户已准备好交易时返回 True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # 检查是否允许交易
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] 此账户已禁用交易")
        return False

    # 检查杠杆设置是否合理
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] 杠杆设置无效")
        return False

    print(f"[OK] 账户已准备好交易（杠杆：1:{leverage}）")
    return True
```

### 账户类型检查

```python
async def require_demo_account(account: MT5Account):
    """确保当前运行在 demo 账户上（安全检查）"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] 此脚本要求使用 DEMO 账户！当前模式： {trade_mode}"
        )

    print("[OK] 已确认：当前运行在 DEMO 账户上")
```

---

## 📚 另请参阅

* [account_summary](./account_summary.md) - 一次调用获取全部账户属性（推荐）
* [account_info_double](./account_info_double.md) - 获取指定的 double 类型账户属性
* [account_info_string](./account_info_string.md) - 获取指定的 string 类型账户属性
