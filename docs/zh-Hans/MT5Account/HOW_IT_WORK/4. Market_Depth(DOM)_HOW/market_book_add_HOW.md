## market_book_add / market_book_get / market_book_release — 工作原理

---

## 📌 概述

本示例展示了使用市场深度（DOM）的**完整生命周期**：

1. 订阅某个品种的 DOM
2. 定期获取当前订单簿状态
3. 显示订单簿档位
4. 正确关闭订阅

这里将 DOM 作为**实时市场状态**使用，它会随时间更新；低级方法则用于提供数据和执行控制操作。

---

## 使用的方法

本示例使用三个低级方法：

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

它们各自的作用：

* `market_book_add` — 打开 DOM 并注册订阅
* `market_book_get` — 返回当前订单簿快照
* `market_book_release` — 关闭 DOM 并释放资源

---

## 🧩 代码示例 — 订阅并监控 DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """在指定时长内订阅并监控 DOM"""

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
        # 1. 订阅 DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] 无法订阅 {symbol} 的 DOM")
            return

        print(f"[SUBSCRIBED] 正在监控 {symbol} 的 DOM，持续 {duration} 秒\n")

        start_time = asyncio.get_event_loop().time()

        # 2. 定期读取 DOM 快照
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # 清屏

            print(f"=== {symbol} 市场深度 ===")
            print(f"档位总数： {len(dom_data.mql_book_infos)}\n")

            print(f"{'类型':<10} {'价格':<15} {'交易量':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. 取消 DOM 订阅
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] 已停止监控 {symbol} 的 DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 详细说明

---

### 1️⃣ 订阅 DOM

```python
result = await account.market_book_add(symbol)
```

在此步骤中：

* 终端为该品种打开订单簿
* 服务器开始维护 DOM 状态
* 返回操作是否成功的标志

如果没有这一步，`market_book_get` 将无法工作。

---

### 2️⃣ 监控循环

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

循环会：

* 在指定时长内运行
* 定期请求当前 DOM 状态
* 不保存历史记录，只保留当前快照

---

### 3️⃣ 获取当前订单簿状态

```python
dom_data = await account.market_book_get(symbol)
```

此方法返回：

* 订单簿档位列表
* 每个档位都包含价格、交易量和类型

这是**当前时刻的市场状态快照**。

---

### 4️⃣ 显示档位

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

用户代码：

* 决定显示多少个档位
* 解释订单类型（BUY / SELL）
* 格式化输出

API 不负责可视化。

---

### 5️⃣ 关闭订阅

```python
await account.market_book_release(symbol)
```

注意：

* 必须显式关闭 DOM
* 这样会释放服务器和终端上的资源
* 否则订阅会一直保持活动状态

---

## 低级方法的职责

职责边界如下：

**`market_book_add`**:

* 打开 DOM
* 注册订阅

**`market_book_get`**:

* 返回当前订单簿快照
* 不会以 stream 方式推送数据

**`market_book_release`**:

* 关闭 DOM
* 释放资源

**用户代码**：

* 确定轮询频率
* 格式化数据
* 决定监控市场的时长

---

## 总结

本示例说明了 DOM 的标准使用流程：

> **订阅 → 定期获取状态 → 处理数据 → 正确取消订阅**

低级方法负责控制 DOM 访问；所有监控和数据使用逻辑都由用户代码负责。
