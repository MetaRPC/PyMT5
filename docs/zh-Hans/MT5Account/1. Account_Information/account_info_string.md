# 获取账户的 string 类型属性

> **请求：** 通过属性标识符，从 **MT5** 终端获取指定的 string 类型账户属性。

**API 信息：**

* **底层 API：** `MT5Account.account_info_string(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.AccountInformation`
* **Proto 定义：** `AccountInfoString`（定义于 `mt5-term-api-account-information.proto`）

### RPC

* **服务：** `mt5_term_api.AccountInformation`
* **方法：** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **底层客户端（自动生成）：** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 根据属性标识符获取指定的 string 类型账户属性，例如名称、服务器、货币和公司名称。
* **用途：** 无需获取全部账户数据，即可读取单项文本属性，适合记录日志和检查配置。
* **适用场景：** 需要查询多个属性时使用 `account_summary()`；只查询单个属性时使用此方法。

---

## 🎯 用途

用于查询指定的 string 类型账户属性：

* 获取账户持有人姓名
* 获取交易服务器名称
* 获取账户货币代码（USD、EUR 等）
* 获取经纪商名称
* 核对当前连接的服务器信息
* 记录账户详情

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [account_info_string - 工作原理](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 方法签名

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**请求消息：**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**响应消息：**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| --- | --- | --- |
| `property_id` | `AccountInfoStringPropertyType`（enum） | 指定要获取的账户属性的标识符 |
| `deadline` | `datetime`（可选） | gRPC 调用的截止时间（UTC 时间） |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件 |

**deadline 设置方式：**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. 使用 deadline（推荐）
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. 使用 cancellation_event
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. 不设置 deadline（若已配置则使用默认超时）
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ 输出

| 字段 | 类型 | Python 类型 | 描述 |
| --- | --- | --- | --- |
| `requested_value` | `string` | `str` | 所查询账户属性的值 |

**返回值：** 方法直接返回 `str`（取自 `AccountInfoStringData.requested_value`）。

---

## 🧱 相关 enum（来自 proto）

> **说明：** 为确保类型安全并让代码含义更清楚，建议在 Python 代码中使用完整的 enum 类路径：
>
> **推荐：** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **也可以使用：** `account_info_pb2.ACCOUNT_CURRENCY`（直接访问）
>
> 推荐使用**完整形式**，这样 IDE 支持更好，也能避免不同属性类型之间发生混淆。

### `AccountInfoStringPropertyType`

定义于 `mt5-term-api-account-information.proto`。

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `ACCOUNT_NAME` | 0 | 客户姓名 |
| `ACCOUNT_SERVER` | 1 | 交易服务器名称 |
| `ACCOUNT_CURRENCY` | 2 | 账户货币代码（USD、EUR 等） |
| `ACCOUNT_COMPANY` | 3 | 账户所属公司的名称 |

**在 Python 中的用法：**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 推荐使用完整的 enum 类路径
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# 也可以直接访问（但含义不够清楚）
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 说明与提示

* **优先使用 account_summary：** 查询多个属性时建议改用 `account_summary()`，避免多次往返调用。
* **需要先连接：** 使用此方法前，必须先调用 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **货币格式：** 返回值为 3 个字母组成的货币代码，例如 USD、EUR、GBP。

---

## 🔗 使用示例

### 1）获取账户货币代码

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

        # 获取货币代码
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"账户货币代码：{currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2）获取账户持有人姓名

```python
async def get_account_name(account: MT5Account) -> str:
    """获取账户持有人姓名"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# 用法：
name = await get_account_name(account)
print(f"账户名称： {name}")
```

### 3）获取交易服务器名称

```python
async def get_server_name(account: MT5Account) -> str:
    """获取交易服务器名称"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# 用法：
server = await get_server_name(account)
print(f"交易服务器： {server}")
```

### 4）获取经纪商名称

```python
async def get_broker_name(account: MT5Account) -> str:
    """获取经纪商名称"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# 用法：
broker = await get_broker_name(account)
print(f"经纪商：{broker}")
```

### 5）记录账户详情

```python
async def log_account_details(account: MT5Account):
    """记录所有 string 类型账户属性"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # 获取所有 string 类型属性
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # 记录详情
    print(f"=" * 50)
    print(f"账户详情：")
    print(f"  持有人： {name}")
    print(f"  服务器： {server}")
    print(f"  货币代码：{currency}")
    print(f"  经纪商：{company}")
    print(f"=" * 50)

# 用法：
await log_account_details(account)
```

### 6）验证服务器连接

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    验证当前连接的服务器是否符合预期。

    参数：
        account：MT5Account 实例
        expected_server：预期的服务器名称

    返回：
        连接到正确的服务器时返回 True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] 当前连接到 {server}，预期服务器为 {expected_server}")
        return False

    print(f"[OK] 已确认：当前连接到 {server}")
    return True

# 用法：
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("服务器不匹配！")
```

### 7）按货币代码格式化金额

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    使用账户货币符号格式化余额。

    参数：
        account：MT5Account 实例
        balance：余额金额

    返回：
        格式化后的余额字符串
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # 将货币代码映射为货币符号
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # 根据货币代码格式化金额
    if currency == "JPY":
        # JPY 不使用小数位
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# 用法：
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"余额：{formatted}")  # Output: Balance: $10000.50
```

### 8）生成会话信息

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """获取完整的会话信息并用于日志记录"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # 获取所有 string 类型属性
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# 用法：
session = await get_session_info(account)
print(f"会话开始时间： {session.timestamp}")
print(f"账户：{session.account_name}")
print(f"经纪商：{session.broker} ({session.server})")
print(f"货币代码：{session.currency}")
```

---

## 常见用法

### 账户识别

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    生成用于日志记录的唯一账户标识符。

    返回：
        标识符字符串："name@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# 用法：
account_id = await get_account_identifier(account)
print(f"当前交易账户：{account_id}")
# 输出：当前账户： John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### 货币代码校验

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    检查账户货币代码是否在允许列表中。

    参数：
        account：MT5Account 实例
        allowed_currencies：允许的货币代码列表（例如 ["USD", "EUR"]）

    返回：
        货币代码在允许列表中时返回 True
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] 货币代码 {currency} 不在允许列表中。允许的货币代码：{allowed_currencies}")
        return False

    print(f"[OK] 货币代码 {currency} 有效")
    return True

# 用法：
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("不支持此账户货币")
```

### 服务器环境检查

```python
async def get_environment(account: MT5Account) -> str:
    """
    根据服务器名称判断环境（production/demo）。

    返回：
        "PRODUCTION"、"DEMO" 或 "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# 用法：
env = await get_environment(account)
print(f"运行环境：{env}")

if env == "PRODUCTION":
    print("[WARNING] 当前连接的是 PRODUCTION 服务器！")
```

---

## 📚 另请参阅

* [account_summary](./account_summary.md) - 一次调用获取全部账户属性（推荐）
* [account_info_double](./account_info_double.md) - 获取指定的 double 类型账户属性
* [account_info_integer](./account_info_integer.md) - 获取指定的 integer 类型账户属性
