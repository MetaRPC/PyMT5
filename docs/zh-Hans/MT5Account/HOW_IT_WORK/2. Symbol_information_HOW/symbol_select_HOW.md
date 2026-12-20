## symbol_select — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `symbol_select()` **管理 Market Watch 中的内容**，即添加或移除品种。

本示例实现一个实际任务：从 Market Watch 中移除所有不在预设列表内的品种。

---

## 方法签名

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时使用 `await`
* `symbol` — 交易品种名称
* `select=True` 会将品种添加到 Market Watch
* `select=False` 会将品种从 Market Watch 中移除
* 此方法返回操作结果

---

## 🧩 代码示例 — 清理 Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"已移除：{symbol}")

    print(f"已从 Market Watch 移除 {len(removed)} 个品种")
    return removed
```

本示例演示如何实际使用 `symbol_select()` 管理显示的品种列表。

---

## 🟢 详细说明

---

### 1️⃣ 获取已选品种数量

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

在此步骤中：

* 请求获取 Market Watch 中的品种数量
* 该值用作遍历边界

---

### 2️⃣ 按索引遍历品种

```python
for i in range(total):
```

代码依次遍历当前已添加到 Market Watch 的所有品种。

---

### 3️⃣ 获取品种名称

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

在此步骤中：

* 按索引获取品种名称
* 根据名称决定是否移除该品种

---

### 4️⃣ 从 Market Watch 中移除品种

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

如果品种不在 `keep_symbols` 列表中：

* 调用 `symbol_select()` 并将 `select` 设为 `False`
* 向终端发送命令，将该品种从 Market Watch 中移除

---

### 5️⃣ 检查操作结果

```python
if data.success:
```

此方法返回一个包含 `success` 标志的对象：

* `True` — 操作成功完成
* `False` — 操作未完成

如何解释结果由用户代码决定。

---

## 低级方法的职责

职责边界如下：

**`symbol_select()`**:

* 将品种添加到 Market Watch，或从中移除
* 执行一项指定操作
* 返回操作结果

**`cleanup_market_watch()`**:

* 确定要保留哪些品种
* 管理列表遍历
* 决定是否移除品种
* 汇总结果

---

## 总结

本示例说明了通过低级 API 管理状态的流程：

> **获取当前状态 → 作出判断 → 更改状态 → 检查结果**

`symbol_select()` 会原子性地添加或移除品种；所有 Market Watch 管理逻辑均由用户代码实现。
