## symbol_info_integer — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `symbol_info_integer()` 获取**交易品种的整型属性**。

此方法用于读取 MetaTrader 中以整数表示的品种参数，例如小数位数、Spread、交易模式及其他数值特征。

每次调用只请求**一个交易品种的一个指定整型属性**。

---

## 方法签名

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时必须使用 `await`
* `symbol` — 交易品种名称（例如 `"EURUSD"`）
* `property` 用于指定要获取的**品种整型属性**
* `deadline` 和 `cancellation_event` 用于控制执行时间
* 此方法返回一个包含整型属性的对象

---

## 🧩 代码示例 — 获取小数位数和 Spread

```python
# 获取小数位数
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"小数位数： {result.value}")

# 获取以点表示的 Spread
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread： {spread_result.value} 点")
```

本示例使用 `symbol_info_integer()` 获取会直接影响价格计算和品种交易条件的参数。

---

## 🟢 详细说明

---

### 1️⃣ 请求小数位数

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

此步骤会执行一次异步调用。

* 将品种名称传递给该方法
* 第二个参数指定整型属性类型（`SYMBOL_DIGITS`）
* 终端返回包含结果的 response 对象

数值本身位于 `result.value` 字段中。

---

### 2️⃣ 使用获取到的值

```python
print(f"小数位数： {result.value}")
```

* `result.value` — 小数位数
* 值类型 — `int`
* 该值可直接用于价格计算

此阶段不会再调用 API。

---

### 3️⃣ 请求 Spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

此方法再次用于同一品种，但请求的属性不同。

注意：

* 每次调用只获取**一个属性**
* 数值不会自动缓存
* 每个属性都通过单独的调用请求

---

### 4️⃣ 使用 Spread 值

```python
print(f"Spread： {spread_result.value} 点")
```

* `spread_result.value` — 以 points 表示的 Spread
* 该值是整数
* 可直接使用，无需转换

---

## 总结

本示例将 `symbol_info_integer()` 用作获取交易品种整型参数的数据来源。

每个所需属性都需要单独调用该方法；获取值后的使用逻辑由调用方代码负责。
