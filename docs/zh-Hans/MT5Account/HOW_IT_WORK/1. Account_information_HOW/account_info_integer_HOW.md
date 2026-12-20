## account_info_integer — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `account_info_integer()` 获取**整型账户属性**。

此方法用于请求在 MetaTrader 中以整数表示的值，例如是否允许交易、杠杆倍数、账户登录号、交易模式以及其他标志或参数。

与 `account_info_double()` 不同，此方法始终返回**整数（`int`）**。

---

## 方法签名

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**要点：**

* 此方法是异步方法，调用时使用 `await`。
* `property_id` 用于指定要请求的**账户整型属性**。
* `deadline` 和 `cancellation_event` 用于控制调用执行时间。
* 结果以普通 Python `int` 返回。

---

## 🧩 代码示例 — 交易前预先检查账户

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # 检查：账户是否允许交易
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] 此账户已禁用交易")
        return False

    # 检查：杠杆设置是否正确
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] 杠杆设置无效")
        return False

    print(f"[OK] 账户已具备交易条件（杠杆：1:{leverage}）")
    return True
```

本示例使用 `account_info_integer()` 获取**标志和参数**，以便对账户是否具备交易条件进行基本校验。

---

## 🟢 详细说明

---

### 1️⃣ 检查交易权限

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

此处会 request 一个账户整型属性，用作指示是否允许交易的标志。

* 此方法会执行异步调用
* 返回值是整数（`int`）

实际使用时，该值可作为布尔标志：

* `0` — 禁止交易
* 非零值 — 允许交易

方法本身**不会解释**该值，只会返回一个数值。

---

### 2️⃣ 在应用逻辑中使用该值

```python
if not trade_allowed:
    print("[ERROR] 此账户已禁用交易")
    return False
```

在此阶段，开始执行常规的用户逻辑：

* 将 `account_info_integer()` 返回的值用于条件判断
* 如果禁止交易，函数就会结束执行

此判断完全**不属于低级 API 的职责范围**。

---

### 3️⃣ 检查杠杆

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

这里再次调用同一方法，但使用了不同的 `property_id`。

注意：

* 每次调用只请求**一个属性**
* 此方法不会缓存值
* 每个值都是独立获取的

---

### 4️⃣ 应用检查

```python
if leverage < 1:
    print("[ERROR] 杠杆设置无效")
    return False
```

直接使用返回值：

* 将其与预期阈值进行比较
* 如果值不符合要求，则中断执行

与前面的情况相同：

* 此方法并不知道什么杠杆倍数才算可接受
* 如何解释该值由调用方代码负责

---

## 总结

本示例将 `account_info_integer()` 用作获取账户整型参数的简单数据源。

此方法使用不同的 `property_id` 多次调用，所有决策逻辑都基于返回值构建。

这种方式可以：

* 将数据获取与数据解释分开
* 在不同策略中复用低级 API
* 明确控制交易逻辑的行为
