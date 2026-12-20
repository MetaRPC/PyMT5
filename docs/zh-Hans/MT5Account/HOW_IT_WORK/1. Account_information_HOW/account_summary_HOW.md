## account_summary — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `account_summary()` 获取**交易账户摘要**。

`account_info_*` 方法一次只返回一个指定值；需要**同时获取多个相关账户参数**时，可使用 `account_summary()`。

该方法只执行**一次 request**，并返回一个包含已汇总账户状态数据的对象。

---

## 方法签名

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时必须使用 `await`
* 参数 `deadline` 和 `cancellation_event` 用于控制执行时间
* 此方法不接收 `property_id`，因为它返回**一组值**，而不是单个字段

---

## 🧩 代码示例 — 评估交易风险

```python
async def assess_trading_risk(account: MT5Account) -> str:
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

    print(f"风险评估： {risk}")
    print(f"  杠杆： 1:{leverage}")
    print(f"  余额： ${balance:.2f}")
    print(f"  净值： ${equity:.2f}")

    return risk
```

本示例使用 `account_summary()` 获取当前账户状态，并据此评估交易风险等级。

---

## 🟢 详细说明

---

### 1️⃣ 获取账户摘要数据

```python
summary = await account.account_summary()
```

此步骤会执行一次异步调用。

* 此方法会请求完整的账户状态
* 返回结果是一个 `summary` 对象
* 读取各个字段时无需反复调用 API

执行此行后，所需数据都已在本地可用。

---

### 2️⃣ 从摘要中提取数值

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

此处不会与服务器通信。

* `summary` 是普通 Python 对象
* 各项值可通过属性访问
* 读取字段是在本地完成的操作

每一行都只是从已获取的账户状态快照中提取所需参数。

---

### 3️⃣ 根据杠杆进行初步风险评估

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

开始执行风险评估的应用逻辑。

* 这里只使用杠杆值
* 设定阈值
* 据此确定基础风险等级

这些阈值属于用户逻辑，与 API 的运行方式无关。

---

### 4️⃣ 进一步检查当前亏损

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

第二项检查用于补充初始评估。

* 将当前净值与余额进行比较
* 如果亏损超过指定阈值，则提高风险等级

这里使用普通的算术比较，没有特殊规则。

---

### 5️⃣ 输出并返回结果

```python
print(f"风险评估： {risk}")
...
return risk
```

函数结束前：

* 输出最终风险评估结果
* 返回表示风险等级的字符串值

后续如何处理该结果由调用方代码决定。

---

## 总结

本示例将 `account_summary()` 用作获取**账户状态快照**的数据来源。

一次 API 调用会返回一组相关参数；之后所有分析和决策逻辑都在本地执行，无需再次向服务器发送 request。
