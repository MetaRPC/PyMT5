## symbol_info_session_trade — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `symbol_info_session_trade()` 确定**当前是否允许交易某个品种**。

交易时段与报价时段不同，它回答的是另一个问题：

> *现在可以对这个品种**开仓和平仓**吗？*

这是发送订单前常见的一项安全检查。

---

## 方法签名

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时使用 `await`
* `symbol` — 交易品种名称
* `day_of_week` — 要检查交易时段的星期几
* `session_index` — 当天交易时段的索引（从 `0` 开始编号）
* 此方法返回一个包含交易时段开始和结束时间的对象

---

## 🧩 代码示例 — 检查当前是否允许交易

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # 星期日
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

本示例使用此方法检查当前时刻是否处于**某一个交易时段**。

---

## 🟢 详细说明

---

### 1️⃣ 确定当前是星期几

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

此处准备好调用 API 所需的数据。

* `datetime.weekday()` 返回一个从 `0`（星期一）到 `6`（星期日）的数字
* MT5 中的 `DayOfWeek` 枚举使用以下编号：

  * `0` — Sunday
  * `1` — Monday
  * …

代码会将该值转换为 `symbol_info_session_trade()` 所需的格式。

---

### 2️⃣ 请求交易时段

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

此步骤会执行一次异步调用。

此方法回答的问题是：

> *该品种在这一天是否存在索引为 0 的交易时段？*

如果时段存在：

* 返回包含交易开始和结束时间的对象

如果时段不存在：

* 服务器会返回 error
* 程序会进入 `except` 代码块

---

### 3️⃣ 将当前时间转换为 API 格式

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

交易时段时间以**从当天零点起算的秒数**返回。

为了将当前时间与时段边界正确比较，需要将当前时间也转换为相同格式。

---

### 4️⃣ 检查时间是否处于时段内

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

这是本示例中的关键检查。

* 如果当前时间处于交易时段内
* 则视为允许交易

如果当前时间不在该时段内，则市场处于休市状态。

---

### 5️⃣ 处理没有交易时段的情况

```python
except Exception:
    return False
```

如果出现以下情况：

* 不存在该交易时段
* 当天为非交易日
* 该时段索引不存在

函数返回 `False`。

没有交易时段属于正常情况。

---

## 总结

本示例使用 `symbol_info_session_trade()` 检查当前是否允许交易该品种。

该方法返回一个交易时段的时间边界；确定当前时间、进行比较和解释结果的逻辑均由用户代码负责。
