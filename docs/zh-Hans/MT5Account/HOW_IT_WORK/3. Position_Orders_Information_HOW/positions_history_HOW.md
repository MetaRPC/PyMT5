## positions_history — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `positions_history()` 获取**指定时间范围内已平仓持仓的历史记录**，并将其**导出为外部格式（CSV）**。

本例中，此方法提供历史数据；所有格式化、计算和保存结果的逻辑均由用户代码实现。

---

## 方法签名

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时使用 `await`
* `open_from` / `open_to` 用于定义持仓开仓时间范围
* `size=0` 表示在一个 response 中返回所有记录
* 此方法只返回历史数据，不进行汇总

---

## 🧩 代码示例 — 将持仓历史记录导出为 CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """将已平仓持仓记录导出为 CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] 已将 {len(data.history_positions)} 笔持仓记录导出到 {filename}")
```

本示例演示如何基于低级方法完成一套用户侧数据导出流程。

---

## 🟢 详细说明

---

### 1️⃣ 调用 positions_history 方法

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

在此步骤中：

* 向服务器发送一次异步 request
* 服务器按开仓时间筛选历史持仓
* 数据以 `history_positions` 列表的形式返回

此方法不会执行计算或修改数据。

---

### 2️⃣ 准备 CSV 文件

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

这些操作完全属于用户逻辑：

* 选择格式（CSV）
* 编码
* 数据写入方式

API 不参与此过程。

---

### 3️⃣ 写入表头

```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    'Volume', 'Open Price', 'Close Price',
    'Profit', 'Commission', 'Swap', 'Total'
])
```

列标题：

* 由用户定义
* 反映所选字段

---

### 4️⃣ 遍历历史持仓

```python
for pos in data.history_positions:
```

每个 `pos` 元素代表一条已平仓持仓记录，并包含：

* 标识符
* 开仓和平仓价格
* 财务指标

---

### 5️⃣ 时间转换

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

时间值：

* 以 protobuf 格式返回
* 转换为 `datetime`，以便格式化

---

### 6️⃣ 用户侧计算

```python
total = pos.profit - pos.commission + pos.swap
```

计算每笔持仓的最终结果：

* 在客户端执行
* API 不会计算汇总值

---

### 7️⃣ 向 CSV 写入一行

```python
writer.writerow([...])
```

在此步骤中：

* 选择所需的持仓字段
* 将数据转换为字符串格式
* 生成一行 CSV 数据

---

## 低级方法的职责

职责边界如下：

**`positions_history()`**:

* 根据指定筛选条件返回持仓历史记录
* 执行排序和时间筛选
* 不分析或格式化数据

**用户代码**：

* 定义导出格式
* 执行计算
* 管理数据输出

---

## 总结

本示例说明了处理历史数据的标准流程：

> **获取历史记录 → 转换数据 → 保存为外部格式**

`positions_history()` 提供历史持仓数据；所有数据导出和处理逻辑均由用户代码实现。
