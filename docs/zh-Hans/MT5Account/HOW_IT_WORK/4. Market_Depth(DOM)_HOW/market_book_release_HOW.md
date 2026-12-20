## market_book_release — 工作原理

---

## 📌 概述

`market_book_release()` 用于**显式结束对某个品种的市场深度（DOM）的使用**。

它不用于获取数据或分析市场，而是用于**正确管理 DOM 这一资源的生命周期**。

订单簿使用完毕后，**必须始终调用**此方法。

---

## 为什么需要 market_book_release

DOM **不是一次性 request**，而是一项活动资源：

* 通过调用 `market_book_add()` 打开
* 由服务器和终端共同维护
* 会占用资源
* 会持续存在一段时间

需要调用 `market_book_release()`，**明确告知系统**：

> “不再需要此订单簿，可以释放相关资源。”

如果不调用此方法，DOM 会一直被视为活动状态。

---

## 方法签名

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步的
* 在已建立的连接中运行
* 不返回市场数据
* 不会关闭与服务器的连接

---

## 🧩 代码示例 — 通过 上下文管理器 确保取消订阅

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")

        print(f"[SUBSCRIBED] 已订阅 {symbol} 的 DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] 已释放 {symbol} 的 DOM")
```

本示例展示 `market_book_release()` 的正确用法。

---

## 🟢 详细说明

---

### 1️⃣ 打开 DOM

```python
await account.market_book_add(symbol)
```

DOM 会进入活动状态：

* 终端开始维护订单簿
* 之后可通过 `market_book_get()` 获取数据

---

### 2️⃣ 在 上下文管理器 中使用订单簿

```python
yield
```

在此代码块中：

* 可以确保 DOM 已打开
* 可以安全地请求其状态
* 用户代码可以通过任何方式结束

---

### 3️⃣ 自动取消订阅

```python
await account.market_book_release(symbol)
```

以下代码**始终会执行**：

* 正常退出时
* 执行 `return` 时
* 发生异常时

这是确保正确释放资源的一项关键保证。

---

## market_book_release 的功能与非功能

**会执行：**

* 关闭该品种的 DOM
* 释放终端和服务器资源
* 终止订单簿订阅

**不会执行：**

* 不会关闭连接
* 不会结束交易会话
* 不会影响其他品种
* 不会返回数据

---

## 低级方法的职责

职责边界如下：

**`market_book_release()`**:

* 管理 DOM 生命周期
* 结束资源的使用

**用户代码**：

* 决定何时不再需要 DOM
* 确保调用资源释放方法
* 定义代码结构（try/finally、上下文管理器 等）

---

## 总结

`market_book_release()` 的用途只有一个：

> **显式且安全地结束对订单簿的使用**

这不是可选步骤；任何使用 DOM 的流程都应将其视为**必需步骤**。

正确的使用流程：

> **打开 DOM → 使用 → 始终释放资源**
