## symbol_info_session_quote — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `symbol_info_session_quote()` 获取交易品种的**报价时段**。

此方法用于确定终端在一周中的某一天**于什么时段发布指定交易品种的报价**。

注意：

* 这里查询的是*报价*时段，不是是否允许交易
* 各星期的时段可能不同
* 一天内可能有多个时段

---

## 方法签名

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时必须使用 `await`
* `symbol` — 交易品种名称（例如 `"EURUSD"`）
* `day_of_week` — 指定星期几
* `session_index` — 当天时段的索引（从 `0` 开始编号）
* 此方法返回一个包含时段开始和结束时间的对象

---

## 🧩 代码示例 — 获取一周内所有报价时段

```python
days = {
    market_info_pb2.SUNDAY: "星期日",
    market_info_pb2.MONDAY: "星期一",
    market_info_pb2.TUESDAY: "星期二",
    market_info_pb2.WEDNESDAY: "星期三",
    market_info_pb2.THURSDAY: "星期四",
    market_info_pb2.FRIDAY: "星期五",
    market_info_pb2.SATURDAY: "星期六"
}

print("EURUSD 报价时段：")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} 无可用时段")
```

本示例会分别请求一周每天的**第一个报价时段（`session_index = 0`）**。

---

## 🟢 详细说明

---

### 1️⃣ 遍历一周中的每一天

```python
for day_enum, day_name in days.items():
```

代码依次遍历一周中的所有日期。

* 调用 API 时使用 `day_enum`
* `day_name` 仅用于格式化输出

每天分别处理。

---

### 2️⃣ 请求报价时段

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

此步骤会执行一次异步调用。

此方法回答的问题是：

> *该品种在这一天是否存在索引为 0 的报价时段？*

如果时段存在：

* 返回包含开始和结束时间的对象

如果时段不存在：

* 服务器会返回 error
* 程序会进入 `except`

---

### 3️⃣ 时段时间格式

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

时段的开始和结束时间以**从当天零点起算的秒数**返回。

转换为 `HH:MM` 格式完全由用户代码完成。

API 只返回原始时间值。

---

### 4️⃣ 显示时段信息

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

如果时段存在：

* 显示星期几
* 显示报价时段

这一步只是对数据进行可视化展示。

---

### 5️⃣ 处理时段缺失的情况

```python
except Exception:
    print(f"  {day_name:10s} 无可用时段")
```

如果指定日期不存在索引为 `0` 的报价时段：

* 捕获该异常
* 显示 `无可用时段` 提示

没有可用时段属于正常情况。

---

## 总结

本示例使用 `symbol_info_session_quote()` 获取交易品种的报价时段信息。

该方法返回指定星期和索引对应时段的开始与结束时间；遍历日期、格式化时间以及处理时段缺失的逻辑均由用户代码负责。
