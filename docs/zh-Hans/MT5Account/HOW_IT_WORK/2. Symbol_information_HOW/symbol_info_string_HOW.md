## symbol_info_string — 工作原理 (SYMBOL_PATH)

---

## 📌 概述

本示例展示如何使用低级异步方法 `symbol_info_string()` 获取品种的字符串属性，并在应用代码中解析该属性。

本示例使用 `SYMBOL_PATH` 属性，它描述该品种在 MetaTrader 终端 Market Watch 层级中的位置。

---

## 方法签名

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时使用 `await`
* `symbol` — 交易品种名称
* `property` 用于指定要获取的品种字符串属性
* 此方法返回一个包含字符串属性值的对象

---

## 🧩 代码示例 — 获取并解析品种路径

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"品种路径： {path}")
print(f"层级结构： {' > '.join(folders)}")
```

本示例使用 `symbol_info_string()` 获取品种路径，然后将该字符串解析为不同层级。

---

## 🟢 详细说明

---

### 1️⃣ 请求品种字符串属性

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

在此步骤中：

* 执行一次异步调用
* 将品种名称和字符串属性类型传递给终端
* 返回一个 response 对象

此方法本身不会解释该值，只会返回与该品种相关联的字符串。

---

### 2️⃣ 提取值

```python
path = result.value
```

这里：

* `result.value` — 普通 Python 字符串
* 示例值：

```
Forex\\Majors\\EURUSD
```

执行此行后，API 调用已完成，后续只会使用本地值。

---

### 3️⃣ 将字符串解析为层级

```python
folders = path.split("\\")
```

层级分隔符是 `\\` 字符。

结果是一个字符串列表：

```python
["Forex", "Majors", "EURUSD"]
```

字符串解析完全由用户代码完成。

---

### 4️⃣ 便于阅读的表示形式

```python
print(f"层级结构： {' > '.join(folders)}")
```

此步骤与 API 无关。

它仅用于：

* 直观展示层级结构
* 调试
* 界面输出

---

## SYMBOL_PATH 的含义

`SYMBOL_PATH` 是一个字符串，用于描述该品种在 MetaTrader 终端 Market Watch 树形结构中的**位置**。

路径的最后一个元素始终是品种本身；前面的元素则是显示该品种的分组。

例如：

```
Forex\\Majors\\EURUSD
```

表示：

> 品种 `EURUSD` 位于 `Forex` 分组下的 `Majors` 分组中

---

## 重要说明

`SYMBOL_PATH` 的结构：

* 没有统一标准
* 可能因经纪商而异
* 层级深度可能不同

因此，路径应视为**描述性元数据**，而不是固定格式。

---

## 总结

本示例使用 `symbol_info_string()` 获取品种的字符串属性，并在应用代码中对其进行解析。

该方法原样返回字符串，不对其进行解释；分析和使用该值的所有逻辑都由用户代码负责。
