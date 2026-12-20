# 获取完整账户摘要

> **请求：** 通过一次调用获取包含**所有关键属性**的完整账户快照（余额、净值、杠杆、货币代码、服务器时间等）。

**API 信息：**

* **底层 API：** `MT5Account.account_summary(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.AccountHelper`
* **Proto 定义：** `AccountSummary`（定义于 `mt5-term-api-account-helper.proto`）

### RPC

* **服务：** `mt5_term_api.AccountHelper`
* **方法：** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **底层客户端（自动生成）：** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 通过一次调用获取包含所有关键属性的完整账户快照。
* **用途：** 这是获取多项账户属性（余额、净值、杠杆等）最高效的方式。
* **适用场景：** 查询常规账户信息时使用此方法；只需要某个属性时再使用 `account_info_*` 方法。

---

## 🎯 用途

用于获取完整的账户信息：

* 获取账户概览的**推荐方法**
* 一次调用获取余额、净值和信用额
* 查看账户登录号、名称、服务器和公司名称
* 获取杠杆和交易模式（demo/real）
* 获取账户货币代码
* 获取服务器时间及 UTC 时差
* 效率更高——一次往返即可完成，无需多次调用

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [account_summary - 工作原理](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## 方法签名

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**请求消息：**

```protobuf
message AccountSummaryRequest {
  // 无需参数
}
```

**响应消息：**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| --- | --- | --- |
| `deadline` | `datetime`（可选） | gRPC 调用的截止时间（UTC 时间） |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件 |

**无需提供 property_id**——此方法会返回所有可用属性。

**deadline 设置方式：**

```python
from datetime import datetime, timedelta, timezone

# 1. 使用 deadline（推荐）
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. 使用 cancellation_event
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. 不设置 deadline（若已配置则使用默认超时）
summary = await account.account_summary()
```

---

## ⬆️ 输出 - `AccountSummaryData`

| 字段 | 类型 | Python 类型 | 描述 |
| --- | --- | --- | --- |
| `account_login` | `int64` | `int` | 账户登录号 |
| `account_balance` | `double` | `float` | 以账户货币计价的余额 |
| `account_equity` | `double` | `float` | 账户净值（余额 + 浮动盈亏） |
| `account_user_name` | `string` | `str` | 账户持有人姓名 |
| `account_leverage` | `int64` | `int` | 账户杠杆（例如 100 表示 1:100） |
| `account_trade_mode` | `MrpcEnumAccountTradeMode` | `int` | 交易模式：0=DEMO，1=CONTEST，2=REAL |
| `account_company_name` | `string` | `str` | 经纪商名称 |
| `account_currency` | `string` | `str` | 账户货币代码（USD、EUR 等） |
| `server_time` | `google.protobuf.Timestamp` | `Timestamp` | 当前服务器时间 |
| `utc_timezone_server_time_shift_minutes` | `int64` | `int` | 服务器时区相对 UTC 的偏移（分钟） |
| `account_credit` | `double` | `float` | 以账户货币计价的账户信用额 |
| `account_margin` | `double` | `float` | 当前已用保证金（以账户货币计价） |
| `server_utc_offset_seconds` | `int32` | `int` | 服务器时区相对 UTC 的偏移（秒） |
| `server_time_utc` | `google.protobuf.Timestamp` | `Timestamp` | 当前 UTC 服务器时间 |
| `account_margin_free` | `double` | `float` | 可用保证金（以账户货币计价） |
| `account_margin_level` | `double` | `float` | 保证金水平（百分比） |
| `account_margin_mode` | `MrpcEnumAccountMarginMode` | `int` | 保证金计算模式 |
| `account_trade_allowed` | `bool` | `bool` | 账户是否允许交易 |
| `account_trade_expert` | `bool` | `bool` | 是否允许 Expert Advisor 交易 |
| `terminal_connected` | `bool` | `bool` | 交易终端是否已连接到服务器 |
| `terminal_trade_allowed` | `bool` | `bool` | 交易终端是否允许交易 |

**返回值：** 方法返回 `AccountSummaryData` 对象，可通过属性访问其中的所有字段。

---

## 🧱 相关 enum（来自 proto）

> **说明：** 为便于阅读，表格中使用了简写的常量名。
> 在 Python 代码中，请使用 account_helper 模块中的完整 enum 路径。

### `MrpcEnumAccountTradeMode`

定义于 `mt5-term-api-account-helper.proto`。

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | demo 账户 |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | contest 账户 |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | real 账户 |

**在 Python 中的用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 访问常量
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# 检查账户模式
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("real 账户，请谨慎操作！")
```

---

## 🧩 说明与提示

* **推荐方法：** 这是获取账户信息最高效的方式，建议用它代替多次调用 `account_info_*`。
* **自动重新连接：** 所有 `MT5Account` 方法都内置了对临时 gRPC 错误 的保护，并通过 `execute_with_reconnect` 自动重新连接。
* **默认超时：** 如果 `deadline` 为 `None`，方法会一直等待，直到服务器超时或操作完成。
* **需要先连接：** 使用此方法前，必须先调用 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **包含保证金信息：** 此方法会直接返回 `account_margin`、`account_margin_free`、`account_margin_level`（以及 `account_margin_mode`），无需再单独调用 `account_info_double()` 获取这些值。
* **服务器时间：** `server_time` 字段是 protobuf Timestamp，可使用 `.ToDatetime()` 或 `.seconds` 转换。

---

## 🔗 使用示例

### 1）获取完整账户摘要

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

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

        # 获取摘要
        summary = await account.account_summary(deadline=deadline)

        # 访问字段
        print(f"账户摘要：")
        print(f"  登录号：{summary.account_login}")
        print(f"  名称：{summary.account_user_name}")
        print(f"  余额：${summary.account_balance:.2f}")
        print(f"  净值：${summary.account_equity:.2f}")
        print(f"  信用额：${summary.account_credit:.2f}")
        print(f"  货币代码：{summary.account_currency}")
        print(f"  杠杆：1:{summary.account_leverage}")
        print(f"  经纪商：{summary.account_company_name}")

        # 交易模式
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  模式：{mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2）打印格式化后的账户信息

```python
async def print_account_info(account: MT5Account):
    """打印格式清晰的账户信息"""
    summary = await account.account_summary()

    # 判断账户类型
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # 计算浮动 P/L
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"账户信息")
    print(f"{'='*60}")
    print(f"账户：     #{summary.account_login} ({summary.account_user_name})")
    print(f"类型：     {mode}")
    print(f"经纪商：   {summary.account_company_name}")
    print(f"货币代码： {summary.account_currency}")
    print(f"杠杆：     1:{summary.account_leverage}")
    print(f"")
    print(f"余额：     ${summary.account_balance:,.2f}")
    print(f"信用额：   ${summary.account_credit:,.2f}")
    print(f"净值：     ${summary.account_equity:,.2f}")
    print(f"浮动盈亏： ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# 用法：
await print_account_info(account)
```

### 3）检查账户健康状况

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    全面检查账户健康状况。

    返回：
        包含健康指标和状态的字典
    """
    summary = await account.account_summary()

    # 计算各项指标
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # 判断健康状态
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # 健康状况评估
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"账户健康状况：{status}")
    print(f"  余额：${balance:,.2f}")
    print(f"  净值：${equity:,.2f}")
    print(f"  P/L：${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# 用法：
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] 账户需要关注！")
```

### 4）获取服务器时间

```python
async def get_server_time(account: MT5Account):
    """获取服务器时间和时区信息"""
    summary = await account.account_summary()

    # 服务器当前的 UTC 时间（明确且包含时区信息）
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # 服务器时区相对 UTC 的偏移
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # 服务器本地时间 = 服务器 UTC 时间 + 时差
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"服务器时间（UTC）：{server_utc}")
    print(f"UTC 时差：{tz_offset_hours:+.1f} 小时")
    print(f"服务器本地时间：{server_local}")

    return server_utc

# 用法：
server_time = await get_server_time(account)
```

### 5）交易前验证账户

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    检查账户是否已准备好进行交易。

    返回：
        所有检查均通过时返回 True
    """
    summary = await account.account_summary()

    # 检查 1：最低余额
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] 余额过低：${summary.account_balance:.2f} < ${min_balance}")
        return False

    # 检查 2：净值 > 余额（没有严重亏损）
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] 亏损严重：${pnl:.2f}")
        return False

    # 检查 3：杠杆是否合理
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] 杠杆异常：1:{summary.account_leverage}")

    # 检查 4：货币代码是否受支持
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] 货币代码不受支持：{summary.account_currency}")

    print(f"[OK] 账户验证通过：")
    print(f"   余额：${summary.account_balance:.2f}")
    print(f"   净值：${summary.account_equity:.2f}")
    print(f"   杠杆：1:{summary.account_leverage}")

    return True

# 用法：
if await validate_for_trading(account):
    # 开始交易
    pass
else:
    print("此账户无法进行交易")
```

### 6）记录会话开始信息

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """记录会话开始信息和完整账户详情"""
    summary = await account.account_summary()

    # 配置日志
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # 获取模式名称
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # 记录会话信息
    logging.info("=" * 60)
    logging.info("交易会话已开始")
    logging.info(f"账户：#{summary.account_login} ({summary.account_user_name})")
    logging.info(f"经纪商：{summary.account_company_name}")
    logging.info(f"模式：{mode}")
    logging.info(f"余额：{summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"杠杆：1:{summary.account_leverage}")

    # 服务器时间
    server_time = summary.server_time.ToDatetime()
    logging.info(f"服务器时间：{server_time}")
    logging.info("=" * 60)

# 用法：
await log_session_start(account)
```

### 7）监控账户净值

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    监控账户净值变化。

    参数：
        account：MT5Account 实例
        interval：更新间隔，单位为秒
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # 计算变化量
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"净值：${equity:,.2f} | "
                      f"浮动盈亏：${floating:+,.2f} | "
                      f"变化：${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"净值：${equity:,.2f} | "
                      f"浮动盈亏：${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"错误：{e}")

        await asyncio.sleep(interval)

# 用法：
# await monitor_equity(account, interval=10.0)  # 每 10 秒更新一次
```

### 8）比较多个账户

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    获取多个账户的摘要信息。

    参数：
        accounts：MT5Account 实例列表

    返回：
        AccountSummary 对象列表
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # 打印比较结果
    print("\n账户比较：")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# 用法：
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## 常见用法

### 账户初始化检查

```python
async def initialize_account(account: MT5Account):
    """初始化并验证账户连接"""
    # 连接服务器
    await account.connect_by_server_name("MetaQuotes-Demo")

    # 获取摘要以验证连接
    summary = await account.account_summary()

    print(f"[OK] 已连接到账户 #{summary.account_login}")
    print(f"   余额：${summary.account_balance:.2f} {summary.account_currency}")

    # 返回摘要供后续使用
    return summary
```

### 风险评估

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """评估交易风险等级"""
    summary = await account.account_summary()

    # 计算风险因素
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # 风险评分
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # 检查当前亏损
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"风险评估：{risk}")
    print(f"  杠杆：1:{leverage}")
    print(f"  余额：${balance:.2f}")
    print(f"  净值：${equity:.2f}")

    return risk
```

---

## 📚 另请参阅

* [account_info_double](./account_info_double.md) - 获取指定的 double 类型账户属性（保证金等）
* [account_info_integer](./account_info_integer.md) - 获取指定的 integer 类型账户属性
* [account_info_string](./account_info_string.md) - 获取指定的 string 类型账户属性
