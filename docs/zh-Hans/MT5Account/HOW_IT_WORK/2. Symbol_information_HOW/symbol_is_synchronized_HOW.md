## symbol_is_synchronized — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `symbol_is_synchronized()` 判断**品种是否已准备就绪**，并据此实现等待品种与服务器完成同步的逻辑。

品种同步表示：

* 终端已加载该交易品种的数据
* 该品种已可用于获取报价、时段和 tick 数据

同步完成前，许多市场数据方法可能返回空数据或不正确的数据。

---

## 方法签名

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时使用 `await`
* `symbol` — 交易品种名称
* 此方法返回一个包含同步标志的对象
* 此方法不会启动同步，只会报告当前状态

---

## 🧩 代码示例 — 等待品种同步

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} 已完成同步")
        return True

    print(f"正在选择 {symbol}……")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} 在尝试 {attempt + 1} 次后完成同步")
            return True

        print(f"第 {attempt + 1}/{max_retries} 次尝试：仍在等待……")

    print(f"尝试 {max_retries} 次后仍未能同步 {symbol}")
    return False
```

本示例展示一种常见流程：**检查 → 启动 → 等待 → 再次检查**。

---

## 🟢 详细说明

---

### 1️⃣ 检查当前同步状态

```python
result = await account.symbol_is_synchronized(symbol)
```

在此步骤中：

* 执行一次异步调用
* 服务器会报告品种是否已同步
* 结果位于 `result.synchronized` 字段中

如果值为 `True`，则无需其他操作。

---

### 2️⃣ 在终端中选择品种

```python
await account.symbol_select(symbol, True)
```

如果品种尚未同步：

* 强制选择该品种（将其添加到 Market Watch）
* 这会开始加载该品种的数据

注意：同步不会立即完成。

---

### 3️⃣ 等待期间反复检查

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

此处采用逐步增加等待时间的方式：

* 第一次重试前等待 0.5 秒
* 之后逐步延长等待时间

这样可以让服务器有时间完成数据加载。

---

### 4️⃣ 等待后检查结果

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

每次等待后：

* 重新检查一次
* 如果同步已完成，函数就返回 `True`

---

### 5️⃣ 处理同步失败

```python
print(f"尝试 {max_retries} 次后仍未能同步 {symbol}")
return False
```

如果尝试多次后品种仍未同步：

* 将该品种视为不可用
* 不再对其执行后续操作

---

## 低级方法的职责

职责边界如下：

**`symbol_is_synchronized()`**:

* 报告品种当前的同步状态
* 不会启动数据加载
* 不会等待同步完成

**`ensure_symbol_synchronized()`**:

* 决定未同步时应采取什么操作
* 启动品种选择流程
* 执行等待和重试
* 作出最终判断

---

## 总结

本示例展示了使用低级 API 处理状态的常见模式：

> **检查状态 → 启动操作 → 再次检查 → 作出判断**

`symbol_is_synchronized()` 只提供当前状态信息；等待和管理同步流程的所有逻辑都由用户代码实现。
