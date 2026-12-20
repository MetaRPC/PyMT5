## symbol_exist — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `symbol_exist()` 检查**交易品种是否存在于终端中**。

此方法用于基本的输入数据校验，例如在订阅、交易或加载品种参数之前进行检查。

它只回答一个问题：

> *终端是否识别这个名称的交易品种？*

---

## 方法签名

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时必须使用 `await`
* `symbol` — 字符串形式的品种名称（例如 `"EURUSD"`）
* `deadline` 和 `cancellation_event` 用于控制执行时间
* 此方法返回一个包含品种是否存在信息的对象

---

## 🧩 代码示例 — 检查多个交易品种

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'存在' if exists else '未找到'}")

    return results
```

本示例中，`symbol_exist()` 用于依次检查一组交易品种。

---

## 🟢 详细说明

---

### 1️⃣ 遍历交易品种列表

```python
for symbol in symbols:
```

函数会遍历一个字符串列表，每个字符串都是一个交易品种名称。

检查会**依次进行**，每次单独检查一个品种。

---

### 2️⃣ 检查交易品种是否存在

```python
data = await account.symbol_exist(symbol=symbol)
```

此步骤会执行一次异步调用。

* 将品种名称传递给该方法
* 终端检查是否识别该品种
* 结果以 response 对象的形式返回

如果未找到该品种，此方法不会抛出 error；相关信息会通过 response 数据返回。

---

### 3️⃣ 提取检查结果

```python
results[symbol] = data.exists
```

response 对象包含 `exists` 字段。

* `True` — 品种存在
* `False` — 未找到该品种

字典中只保存这一结果，不包含其他品种信息。

---

### 4️⃣ 处理结果

```python
for symbol, exists in results.items():
```

所有检查完成后，再单独处理结果。

这样可以：

* 先收集数据
* 再作出判断或显示信息

---

### 5️⃣ 显示信息

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'存在' if exists else '未找到'}")
```

此处使用常规应用逻辑：

* 生成便于阅读的状态文本
* 显示品种名称和检查结果

这段代码不会影响检查本身，只是为了便于查看。

---

## 总结

本示例使用 `symbol_exist()` 简单验证品种名称是否正确。

该方法会逐个检查品种并返回其是否存在的信息；所有结果处理逻辑都由调用方代码负责。
