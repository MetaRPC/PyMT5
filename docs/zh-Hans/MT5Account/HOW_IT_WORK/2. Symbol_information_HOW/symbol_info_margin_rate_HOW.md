## symbol_info_margin_rate — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `symbol_info_margin_rate()` 根据交易方向获取**交易品种的保证金要求**。

小数位数、Spread、swap 等品种参数不受交易方向影响；而保证金要求可能会因 **BUY 和 SELL** 而**有所不同**。

当你需要了解以下情况时，可以使用此方法：

* 开立仓位需要多少保证金
* 买入和卖出的条件是否相同
* 账户类型或交易品种会如何影响保证金计算

---

## 方法签名

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时必须使用 `await`
* `symbol` — 交易品种名称（例如 `"XAUUSD"`）
* `order_type` 指定交易方向（`BUY`、`SELL` 等）
* `deadline` 和 `cancellation_event` 用于控制执行时间
* 此方法返回一个包含保证金系数的对象

---

## 🧩 代码示例 — 比较 BUY 和 SELL 的保证金

```python
# 获取 BUY 方向的保证金系数
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# 获取 SELL 方向的保证金系数
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD 保证金系数：")
print(f"  BUY — 初始保证金系数： {buy_rates.initial_margin_rate}, 维持保证金系数： {buy_rates.maintenance_margin_rate}")
print(f"  SELL — 初始保证金系数： {sell_rates.initial_margin_rate}, 维持保证金系数： {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  两个方向的保证金系数相同（hedge 账户）")
else:
    print("  两个方向的保证金系数不同（请检查账户类型）")
```

本示例对同一品种调用该方法两次，但使用不同的交易方向。

---

## 🟢 详细说明

---

### 1️⃣ 请求 BUY 方向的保证金参数

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

在此步骤中：

* 执行一次异步调用
* 将品种名称和 BUY 订单类型传递给终端
* 返回包含买入保证金参数的对象

返回的对象包含终端计算 BUY 仓位保证金时使用的系数。

---

### 2️⃣ 请求 SELL 方向的保证金参数

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

再次调用该方法：

* 相同品种
* 相同方法
* 不同交易方向

此时会返回第二个保证金参数对象，对应 SELL 仓位。

每次调用都：

* 彼此独立
* 通过单独的 request 执行
* 只返回指定交易方向的数据

---

### 3️⃣ 处理获取到的数据

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

两个对象（`buy_rates` 和 `sell_rates`）包含相同字段：

* `initial_margin_rate` — 初始保证金系数
* `maintenance_margin_rate` — 维持保证金系数

这些数值可以：

* 进行比较
* 写入日志
* 用于自己的计算

---

### 4️⃣ 比较保证金要求

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

从这里开始执行应用逻辑。

本示例会比较 BUY 和 SELL 的**初始保证金**：

* 如果数值相同，说明两个方向的保证金条件对称
* 如果数值不同，说明保证金要求取决于交易方向

此比较不属于 API 功能，而是由用户代码决定。

---

### 5️⃣ 解释结果

```python
print("两个方向的保证金系数相同（hedge 账户）")
```

如果数值相同，通常可以判断：

* 账户采用 hedge 模式
* BUY 和 SELL 的保证金要求相同

---

```python
print("两个方向的保证金系数不同（请检查账户类型）")
```

如果数值不同：

* 保证金取决于仓位方向
* 这可能与账户类型或交易品种有关

代码不会自行作出假设，只记录数值不同这一事实。

---

## 总结

本示例使用 `symbol_info_margin_rate()` 获取并比较同一品种在不同交易方向下的保证金要求。

该方法返回指定品种和订单类型对应的保证金系数；所有分析和解释逻辑都由调用方代码负责。
