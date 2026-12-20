## symbols_total — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `symbols_total()` 获取**交易品种数量**，并据此计算 Market Watch 的使用情况。

`symbols_total()` 只返回一个数值，即品种总数。所有分析和解释都在用户代码中完成。

---

## 方法签名

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时使用 `await`
* `selected_only=True` — 只统计 Market Watch 中的品种
* `selected_only=False` — 统计服务器上所有可用品种
* 此方法返回一个包含数值 `total` 的对象

---

## 🧩 代码示例 — 计算 Market Watch 使用情况

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Market Watch 使用情况：")
    print(f"  已使用 {total} 个品种中的 {used} 个（{usage_pct:.1f}%）")

    return result
```

本示例使用不同参数调用该方法两次，以比较品种总数和已添加到 Market Watch 的品种数。

---

## 🟢 详细说明

---

### 1️⃣ 获取品种总数

```python
all_data = await account.symbols_total(selected_only=False)
```

在此步骤中：

* 执行一次异步调用
* 服务器返回平台上所有可用品种的数量
* 该值位于 `all_data.total` 字段中

---

### 2️⃣ 获取 Market Watch 中的品种数量

```python
mw_data = await account.symbols_total(selected_only=True)
```

此处再次调用该方法，但获取的是另一部分数据：

* 只统计已添加到 Market Watch 的品种
* 结果也位于 `mw_data.total` 字段中

---

### 3️⃣ 提取数值s

```python
total = all_data.total
used = mw_data.total
```

在此阶段：

* 不再调用 API
* 接下来在 Python 中进行常规数值处理

---

### 4️⃣ 计算使用百分比

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

用户代码：

* 避免除以零
* 计算已添加到 Market Watch 的品种所占百分比

---

### 5️⃣ 生成结果

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

`symbols_total()` 只返回一个数值；结果结构完全由用户代码构建。

---

## 低级方法的职责

职责边界如下：

**`symbols_total()`**:

* 返回品种数量
* 不比较数值
* 不计算百分比
* 不作出结论

**`calculate_mw_usage()`**:

* 使用不同参数调用该方法
* 比较结果
* 执行计算
* 生成统计数据

---

## 总结

本示例展示了使用低级 API 时一个简单但重要的流程：

> **获取数值 → 执行计算 → 解释结果**

`symbols_total()` 提供基础数据；所有分析和结论都由用户代码负责。
