# PyMT5 中的 Async（以及如何自行封装同步接口）

> **PyMT5 仅支持 async。** `MT5Account`、`MT5Service` 和 `MT5Sugar` 中的每个方法都是需要通过 `await` 调用的 coroutine，没有同步版本。本页会说明这样设计的原因，并介绍如何按需将 async API 封装成同步接口。

---

## 为什么使用 async？

SDK 通过 **gRPC** 与终端通信，绝大部分工作都在等待网络响应。`asyncio` 正适合这种场景：

- **streaming 会持续进行。** Tick、交易事件和持仓盈亏更新会不断到达。使用 async generator（`async for`），单个线程就能处理 stream，并在事件之间保持响应；如果每次更新都使用阻塞调用，程序就会卡住。
- **多个调用可以并行等待。** 使用 `asyncio.gather`，可以同时查询多个 symbol 的报价、发送订单和读取账户信息，让这些网络往返时间重叠，而不是一个接一个地等待。
- **无需为每个连接创建线程。** 一个 event loop 可以复用处理成千上万个进行中的调用，无需线程池；这正适合交易 bot 或服务。
- **与传输层一致。** SDK 基于 `grpc.aio`（async gRPC）构建，因此从底层到上层都使用同一种执行模式。

因此，SDK 统一采用 async 模式，而不是同时维护两套 API。

```python
summary = await service.get_account_summary()   # ✅ 使用 await 调用
summary = service.get_account_summary()          # ❌ 这会得到 coroutine 对象，而不是数据
```

### 在普通脚本中运行 async

无需使用框架，只要用 `asyncio.run(...)` 包装入口 coroutine：

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"余额：{summary.balance}，净值：{summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

在 Jupyter 中，event loop 已经运行，因此可直接在单元格中使用 `await`。

---

## 自行构建同步封装

有时你必须从同步代码中调用 API，例如在旧代码库、同步 Web 框架、简单的 REPL 脚本中，或在必须提供阻塞式 API 的库中。你可以自行封装 PyMT5，SDK 不会限制这种用法。

### ⚠️ 为什么不能每次调用都使用 `asyncio.run()`

每次调用 `asyncio.run()` 都会新建一个 **event loop**，并在运行结束后将其关闭。SDK 的 gRPC channel 绑定到创建它的 loop，因此你**不能先通过一次 `asyncio.run()` 建立连接，再在后续的 `asyncio.run()` 中复用同一个 `account`**：第二次调用会运行在另一个 loop 上，channel 也会失效。

所以，`asyncio.run()` 只适合运行一个**自包含**的 coroutine，在同一次调用中完成连接、操作和断开连接：

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

def get_balance_once() -> float:
    async def _run():
        account = await create_and_connect_mt5(load_settings())
        try:
            return (await MT5Service(account).get_account_summary()).balance
        finally:
            await account.disconnect()
    return asyncio.run(_run())   # 一次性完成连接、读取和断开

balance = get_balance_once()
```

### ✅ 可复用的方案：在后台线程中运行持久的 loop

如果需要连接一次并进行**多次**同步调用，可以在 daemon thread 中运行一个 event loop，再使用 `run_coroutine_threadsafe` 将 coroutine 提交给它。所有操作（包括连接）都在同一个 loop 上执行，因此 channel 始终有效：

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """通过一个后台 loop，在同步代码中调用 async PyMT5 API。"""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """将 coroutine 提交到后台 loop，并等待其结果。"""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- 用法：调用形式像同步代码，SDK 内部仍使用 async ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # 在后台 loop 上建立连接
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # 阻塞式调用
print(f"余额：{summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # 再执行一次阻塞式调用
print(f"已开仓 #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

每次调用 `mt5.run(...)` 都会阻塞，直到 coroutine 执行完毕，然后返回结果（或重新抛出异常）。因此其余代码可以按普通同步代码编写。

### 什么时候适合使用，什么时候不适合

- **适合：** 一次性脚本、同步应用中的衔接代码，或需要向不使用 `asyncio` 的同事提供少量阻塞式辅助方法时。
- **不适合 streaming。** Stream 使用 `async for` generator。强行通过同步 facade 处理时，调用方必须在每个事件上阻塞等待，这就失去了 streaming 的意义。应在 async 代码中消费 streams。
- **不适合对并发性能要求高的场景。** async 的优势在于让多个调用的等待时间重叠；同步封装会重新将它们串行化。需要高吞吐量时，请直接使用 async。

---

## 总结

- SDK **仅支持 async** — 所有方法都要使用 `await`；没有可直接调用的同步方法。
- 在普通脚本中通过 **`asyncio.run(main())`** 运行；在 async 应用或 Jupyter 中直接使用 `await`。
- 需要阻塞式接口？可以自行构建：单次自包含调用使用 `asyncio.run()`；需要只连接一次并执行多次同步调用，则使用**持久的后台 loop 封装**（`run_coroutine_threadsafe`）。
- **streaming 和高并发工作应保留在 async 中** — 这正是这种模式的优势所在。

## 另请参阅

- [快速入门](GETTING_STARTED.md) — 安装并建立首次连接。
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — 订阅、取消和重新连接。
- [你的第一个项目](Your_First_Project.md) — 完整的可运行脚本。
