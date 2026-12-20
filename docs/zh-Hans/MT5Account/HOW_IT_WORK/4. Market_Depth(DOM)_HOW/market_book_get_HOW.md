## market_book_get — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `market_book_get()` 获取**当前市场深度（DOM）快照**，并按 BUY 和 SELL 方向执行**自定义流动性计算**。

本例将 DOM 用作即时市场状态的数据来源；所有分析和解释均在客户端进行。

---

## 方法签名

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时使用 `await`
* 返回**当前 DOM 快照**，而不是更新 stream
* 不汇总或分析数据
* 要求 DOM 订阅已打开

---

## 🧩 代码示例 — 计算总流动性

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # 1. 打开 DOM
        await account.market_book_add(symbol)

        # 2. 获取当前 DOM 快照
        dom_data = await account.market_book_get(symbol)

        # 3. 按方向计算总交易量
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  DOM 档位总数： {len(dom_data.mql_book_infos)}")
        print(f"  BUY 方向交易量： {buy_volume:.2f} 手")
        print(f"  SELL 方向交易量： {sell_volume:.2f} 手")
        print(f"  总交易量： {total_volume:.2f} 手")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] BUY 方向流动性强")
            elif sell_percent > 60:
                print("  [SIGNAL] SELL 方向流动性强")
            else:
                print("  [SIGNAL] 流动性均衡")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

本示例演示如何在用户侧基于 DOM 数据完成流动性计算。

---

## 🟢 详细说明

---

### 1️⃣ 打开 DOM

```python
await account.market_book_add(symbol)
```

在此步骤中：

* 终端开始维护该品种的订单簿
* 如果不调用此方法，`market_book_get` 可能返回空数据

---

### 2️⃣ 获取 DOM 快照

```python
dom_data = await account.market_book_get(symbol)
```

此方法返回：

* 订单簿档位列表 `mql_book_infos`
* 每个元素代表一个订单簿档位

这是**即时快照**，不是 stream。

---

### 3️⃣ 按方向区分订单

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

订单类型决定其市场方向：

* SELL — 流动性供给
* BUY — 流动性需求

订单类型由用户代码解释。

---

### 4️⃣ 交易量汇总

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

在此步骤中：

* 按方向汇总交易量
* API 不会执行汇总

---

### 5️⃣ 用户侧分析

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

阈值：

* 由用户设定
* API 中没有固定值

---

## 低级方法的职责

职责边界如下：

**`market_book_get()`**:

* 返回当前订单簿状态
* 不保存历史记录
* 不计算流动性
* 不生成信号

**用户代码**：

* 汇总交易量
* 计算百分比
* 分析供需平衡

---

## 总结

本示例说明了 DOM 分析流程：

> **获取订单簿快照 → 汇总档位 → 评估流动性 → 得出结论**

`market_book_get()` 提供原始 DOM 数据；所有分析和信号均由用户代码生成。
