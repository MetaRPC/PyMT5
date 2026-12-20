## symbol_info_double — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `symbol_info_double()` 获取**交易品种的数值型属性**。

此方法用于读取 MetaTrader 中以浮点数表示的品种参数，例如 swap、Spread、价格步长、最小距离及其他交易特征。

每次调用只请求**一个交易品种的一个指定数值属性**。

---

## 方法签名

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时必须使用 `await`
* `symbol` — 交易品种名称（例如 `"GBPUSD"`）
* `property` 用于指定要获取的**品种数值属性**
* `deadline` 和 `cancellation_event` 用于控制执行时间
* 此方法返回一个包含数值属性的对象

---

## 🧩 代码示例 — 获取交易品种的 swap rate

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # 获取做多方向的 swap
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # 获取做空方向的 swap
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"{symbol} 的 swap：")
    print(f"  做多： {long_swap_data.value:.2f}")
    print(f"  做空： {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

本示例使用 `symbol_info_double()` 获取某个品种做多和做空仓位的 swap 值。

---

## 🟢 详细说明

---

### 1️⃣ 请求品种的数值属性

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

此步骤会执行一次异步调用。

* 将品种名称传递给该方法
* 第二个参数指定数值属性的类型
* 向终端发送 request

返回结果是一个包含该属性值的 response 对象。

---

### 2️⃣ 再次调用以获取另一个属性

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

此方法再次调用，但使用了不同的 `property` 值。

注意：

* 每次调用只请求**一个属性**
* 数值不会缓存
* 每个参数都通过单独的 request 获取

---

### 3️⃣ 提取数值

```python
long_swap_data.value
short_swap_data.value
```

返回的对象包含 `value` 字段。

* 此字段保存数值型属性值
* 值的类型为 `float`

提取 `.value` 后，就可以像处理普通 Python 数值一样使用它。

---

### 4️⃣ 使用获取到的数据

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

获取到的值会合并到一个字典中。

这样做只是为了方便调用方代码；`symbol_info_double()` 方法本身：

* 不会合并属性
* 不会解释数值
* 也不知道这些值将如何使用

---

## 总结

本示例将 `symbol_info_double()` 用作获取交易品种数值参数的数据来源。

需要获取多少个属性，就调用多少次该方法；所有数据处理和合并逻辑都由用户代码完成。
