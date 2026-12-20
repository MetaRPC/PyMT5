## opened_orders_tickets — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `opened_orders_tickets()` 根据标识符（ticket ID）跟踪**交易账户状态的变化**。

`opened_orders()` 会返回详细信息，而此方法专为**轻量级变化监控**设计：

* 新订单或新持仓的出现
* 现有订单被删除或持仓被平仓

此方法特别适合后台监控和响应式逻辑。

---

## 方法签名

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时使用 `await`
* 不接受筛选参数
* 只返回标识符（ticket）
* 不包含订单或持仓的详细信息

---

## 🧩 代码示例 — 通过 ticket 监控变化

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] 新增 ticket： #{ticket}")
                for ticket in closed:
                    print(f"[-] 已关闭 ticket： #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

本示例通过简单的轮询循环跟踪交易状态变化。

---

## 🟢 详细说明

---

### 1️⃣ 保存先前状态

```python
previous_tickets = set()
```

* 使用 `set` 进行快速比较
* 其中保存上一轮迭代获取的 ticket

---

### 2️⃣ 获取当前 ticket 列表

```python
data = await account.opened_orders_tickets()
```

在此步骤中：

* 执行一次异步调用
* 服务器返回：

  * `opened_orders_tickets`
  * `opened_position_tickets`

这是两个彼此独立的数字标识符列表。

---

### 3️⃣ 合并订单和持仓

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

这里：

* 合并列表
* 将结果转换为 `set`
* 据此生成账户当前的 ticket 状态

---

### 4️⃣ 比较状态

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

使用标准的 set 运算逻辑：

* `new` — 上次轮询后新增的 ticket
* `closed` — 已消失的 ticket

---

### 5️⃣ 响应变化

```python
for ticket in new:
    print(f"[+] 新增 ticket： #{ticket}")
```

用户代码：

* 自行决定如何响应
* 可以写入日志、更新 UI 或触发逻辑

API 方法不会解释这些变化。

---

### 6️⃣ 更新状态

```python
previous_tickets = current_tickets
```

保存当前状态，供下一轮循环使用。

---

## 低级方法的职责

职责边界如下：

**`opened_orders_tickets()`**:

* 只返回订单和持仓的标识符
* 不包含价格、交易量或盈亏
* 不跟踪一段时间内的变化

**`monitor_tickets()`**:

* 实现轮询循环
* 比较状态
* 判断哪些内容新增或消失
* 作出决策

---

## 总结

本示例展示了**轻量级状态监控**的流程：

> **获取标识符 → 比较状态 → 响应变化**

`opened_orders_tickets()` 提供跟踪变化所需的最少数据；所有监控和解释逻辑均由用户代码实现。
