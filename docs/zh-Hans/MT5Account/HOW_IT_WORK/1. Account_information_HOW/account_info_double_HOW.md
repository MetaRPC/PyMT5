## account_info_double — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `account_info_double()` 获取**指定的数值型账户属性**。

此方法用于请求**一个且仅一个**以浮点数表示的账户值（例如余额、净值或保证金水平）。

该方法只执行**一次 request**，并返回**一个 `float` 类型的值**。

此方法不执行数据汇总、校验或交易逻辑。

简单来说：

> 该方法只是请求*“返回这个数值型账户属性”*
> 并将结果作为普通 Python `float` 返回。

---

## 方法签名

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**要点：**

* 此方法是**异步方法**，调用时必须使用 `await`。
* `property_id` 用于指定要请求的**账户属性**。
* `deadline` 和 `cancellation_event` 用于控制**调用执行时间**。
* 返回值是一个**普通 Python `float`**。

---

## 🧩 代码示例 — 交易前检查保证金水平

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"保证金水平： {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"保证金水平 {margin_level:.2f}% 低于最低要求 {min_level:.2f}%"
        )

    return True
```

本示例将 `account_info_double()` 作为一个**基础组件**，用于开仓前进行简单的安全检查。

---

## 🟢 详细说明

---

### 1️⃣ 方法调用

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

此行通过**一次 request** 获取一个数值型账户属性。

* `ACCOUNT_MARGIN_LEVEL` 用于指定**要获取的值**
* 此方法会异步等待终端的 response
* 执行成功后会返回一个 `float`

在此阶段：

* 不会执行校验
* 不会对值进行解释
* 终端返回什么数值，此方法就原样返回什么数值

---

### 2️⃣ 使用返回值

```python
print(f"保证金水平： {margin_level:.2f}%")
```

返回值是一个**普通 Python 数值**。

* 不涉及 protobuf 对象
* 不涉及嵌套结构
* 无需额外解析数据

该值可直接用于计算、日志记录或条件判断。

---

### 3️⃣ 应用业务逻辑

```python
if margin_level < min_level:
    raise ValueError(...)
```

获取数值后，便进入**常规的用户应用逻辑**。

本示例中：

* `margin_level` 是 `account_info_double()` 返回的值
* `min_level` 是由策略逻辑或风险管理设定的阈值

代码只需比较这两个数值并作出判断：

* 如果保证金水平低于可接受值，则中断执行
* 如果满足条件，则函数成功结束

需要明确此方法的职责范围：

* `account_info_double()` **只负责返回数值**
* 数值比较、解释及后续处理**不属于 API 的职责**

低级方法正是这样使用的：它提供数据，供你在此基础上构建自己的策略逻辑。

---

## 此方法的功能

* 请求**一个数值型账户属性**
* 执行**一次异步调用**
* 返回**一个 `float` 类型的值**

常见用途：

* 检查余额
* 监控净值
* 监控保证金和可用保证金
* 风险管理条件


---

## 总结

* `account_info_double()` 是用于获取数值型账户属性的**低级 getter**。
* 每次调用只获取**一个属性**。
* 此方法返回一个**可直接使用的 Python `float`**。
* 所有决策逻辑都由调用方代码负责。
