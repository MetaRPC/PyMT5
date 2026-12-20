# MT5Account - 账户信息概览

> 账户余额、净值、保证金、杠杆、货币代码及其他账户属性。本页帮助你选择合适的 API 来读取账户状态。

## 📁 本节内容

* **[account_summary](./account_summary.md)** - 一次获取**全部账户信息**（余额、净值、杠杆、信用额、服务器时间等）。**推荐使用**
* **[account_info_double](./account_info_double.md)** - 获取账户中的**单个 double 值**（余额、净值、保证金、盈亏、信用额、保证金水平等）。
* **[account_info_integer](./account_info_integer.md)** - 获取账户中的**单个 integer 值**（登录号、杠杆、交易模式、订单数量上限、是否允许交易等）。
* **[account_info_string](./account_info_string.md)** - 获取账户中的**单个 string 值**（名称、服务器、货币代码、公司名称）。

---

## 📚 分步教程

需要逐行讲解和代码分析？请查看以下教程：

* **[account_summary - 工作原理](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - 工作原理](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - 工作原理](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - 工作原理](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 简单来说

* **account_summary** - 一站式获取**完整账户快照**（余额、净值、杠杆、货币代码等）。
* **account_info_double** - 只需要余额或保证金等数据时，读取**一个数值属性**。
* **account_info_integer** - 只需要登录号或杠杆等数据时，读取**一个 integer 属性**。
* **account_info_string** - 只需要账户名称或货币代码等数据时，读取**一个文本属性**。

> 简单选择：需要**完整快照**时用 `account_summary()`；只需要**某个特定值**时用 `account_info_*`（double/integer/string）。

---

## 快速选择

| 需要获取 | 使用方法 | 返回值 | 主要输入 |
| --- | --- | --- | --- |
| 完整账户快照（所有值） | `account_summary` | AccountSummaryData | *(无)* |
| 单个数值（余额、净值、保证金等） | `account_info_double` | 单个 `float` | 属性 enum（BALANCE、EQUITY 等） |
| 单个整数（登录号、杠杆等） | `account_info_integer` | 单个 `int` | 属性 enum（LOGIN、LEVERAGE 等） |
| 单个文本值（名称、货币代码、服务器等） | `account_info_string` | 单个 `str` | 属性 enum（NAME、CURRENCY 等） |

---

## ℹ️ 相关说明与注意事项

* **保证金水平** - 使用 `account_info_double(ACCOUNT_MARGIN_LEVEL)` 获取百分比值。
* **可用保证金** - 使用 `account_info_double(ACCOUNT_MARGIN_FREE)` 获取可用保证金金额。
* **account_summary** 包含基本信息（余额、净值、杠杆）；保证金数据请使用 `account_info_double`。
* 只需要单个属性时，使用 **account_info_*** 方法开销更小。
* **货币代码**会影响盈亏的计算方式，请务必确认账户货币代码。
* **杠杆**决定保证金需求；杠杆越高，所需保证金通常越少。
* **deadline/timeout** - 记得为 async 调用设置合适的 deadline。

---

## 🟢 简短示例

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# 获取完整账户快照
summary = await account.account_summary()

print(f"余额：${summary.account_balance:.2f}, "
      f"净值：${summary.account_equity:.2f}, "
      f"杠杆：1:{summary.account_leverage}")
```

```python
# 获取单个属性——账户余额
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"余额：${balance:.2f}")
```

```python
# 获取账户杠杆
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"杠杆：1:{leverage}")
```

```python
# 获取账户货币代码
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"货币代码：{currency}")
```

```python
# 检查账户健康状况
summary = await account.account_summary()

# 获取保证金水平（account_summary 不包含保证金，需要单独调用）
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] 保证金水平过低！")
elif margin_level < 200:
    print("[WARNING] 保证金水平偏低")
else:
    print("[OK] 保证金水平正常")
```

```python
# 交易前验证账户
summary = await account.account_summary()

# 检查是否允许交易
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("此账户已禁用交易")

# 检查最低余额
if summary.account_balance < 100:
    raise ValueError(f"余额过低： ${summary.account_balance:.2f}")

print(f"[OK] 账户已准备好交易")
print(f"   余额：${summary.account_balance:.2f} {summary.account_currency}")
print(f"   杠杆：1:{summary.account_leverage}")
```

```python
# 实时监控账户净值
async def monitor_equity(interval: float = 5.0):
    """每隔 N 秒监控账户净值"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"净值：${summary.account_equity:,.2f} | "
              f"浮动 P/L： ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# 获取账户详情并记录日志
async def log_account_details():
    """记录完整的账户信息"""
    summary = await account.account_summary()

    # 获取其他保证金信息
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"账户详情")
    print(f"{'='*60}")
    print(f"登录号：        #{summary.account_login}")
    print(f"名称：          {summary.account_user_name}")
    print(f"经纪商：        {summary.account_company_name}")
    print(f"模式：          {mode}")
    print(f"货币代码：      {summary.account_currency}")
    print(f"杠杆：          1:{summary.account_leverage}")
    print(f"")
    print(f"余额：          ${summary.account_balance:,.2f}")
    print(f"净值：          ${summary.account_equity:,.2f}")
    print(f"信用额：        ${summary.account_credit:,.2f}")
    print(f"可用保证金：    ${free_margin:,.2f}")
    print(f"保证金水平：    {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 另请参阅

* **Symbol 信息：** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - 获取 symbol/市场数据
* **持仓与订单：** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - 管理持仓和订单
* **交易：** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - 下单和管理交易
