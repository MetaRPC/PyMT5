## order_close — 工作原理

---

## 📌 概述

本示例展示如何使用低级方法 `order_close()` **实际平掉现有持仓**。

与计算和校验方法不同，`order_close()` 会启动一项**实际交易操作**，从而：

* 更改账户状态
* 平掉仓位
* 锁定财务结果

当仓位已存在且已知其 `ticket` 时，可以使用此方法。

---

## 方法签名

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

要点：

* 此方法是异步的
* 执行交易操作
* 针对指定 ticket 操作
* 返回执行结果

---

## 🧩 代码示例 — 平掉整个仓位

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = 平掉整个仓位
    slippage=20      # 最大可接受滑点
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] 仓位已平仓")
else:
    print(f"[FAILED] 代码： {result.returned_code}")
    print(f"描述： {result.returned_code_description}")
```

---

## 🟢 详细说明

---

### 1️⃣ 指定仓位 ticket

```python
ticket=123456
```

ticket 可唯一标识一个仓位：

* 此方法不会自动查找仓位
* 不会预先检查仓位是否存在
* ticket 是否正确由用户负责

如果 ticket 不正确，服务器会返回 error。

---

### 2️⃣ 通过 `volume = 0` 平掉整个仓位

```python
volume=0
```

该参数的作用：

* `0` 表示**平掉整个仓位**
* 服务器会自行确定当前仓位的交易量
* 无需预先知道实际交易量

如果指定 `volume > 0`，则会执行**部分平仓**。

---

### 3️⃣ 控制滑点

```python
slippage=20
```

此参数用于设置：

* 可接受的最大价格偏差
* 防止不利的成交结果
* 交易限制，而非 API 逻辑

如果价格变动超出可接受范围，平仓请求可能会被拒绝。

---

### 4️⃣ 执行交易操作

```python
result = await account.order_close(request)
```

在此阶段：

* 向服务器发送交易指令
* 尝试按市价平仓
* 账户状态可能会发生变化

由于此操作会影响交易结果，因此属于**有风险的操作**。

---

### 5️⃣ 检查执行结果

```python
result.returned_code
```

返回码决定操作结果：

* `10009` — 执行成功
* 其他任何值 — 操作被拒绝

此外还会返回描述拒绝原因的文本。

检查结果是正确使用此方法的必要步骤。

---

## 低级方法的职责

职责边界如下：

**`order_close()`**:

* 发送平仓指令
* 尝试在服务器端执行
* 返回技术结果

**用户代码**：

* 选择要平仓的仓位
* 确定平仓交易量
* 设置可接受的滑点
* 分析结果
* 作出后续决策

---

## 总结

`order_close()` 用于**明确且可控地平仓**。

正确的使用流程：

> **构造 request → 发送 → 检查结果 → 采取后续操作**

这是自动交易系统、风险管理和市场退出策略的基础组件。
