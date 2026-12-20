# PyMT5 中的非同步（以及如何自行轉為同步）

> **PyMT5 僅支援非同步。** `MT5Account`、`MT5Service` 與 `MT5Sugar` 上的每個方法都是你以 `await` 等待的 coroutine——沒有任何同步版本。本頁說明*為什麼*，並示範若你的專案需要同步介面時，如何自行將非同步 API 包裝起來。

---

## 為什麼採用非同步？

SDK 透過 **gRPC** 與終端機通訊，而其工作負載幾乎全是在等待網路。`asyncio` 正符合這種形態：

- **串流是持續不斷的。** tick、交易事件與部位獲利更新會以永不結束的串流形式抵達。非同步產生器（`async for`）讓單一執行緒就能處理該串流，並在事件之間保持回應——若每次更新都用阻塞式呼叫，程式就會凍結。
- **許多呼叫會重疊。** 跨多個商品的報價、訂單與帳戶讀取可用 `asyncio.gather` 並行發出，而非一個接一個，如此它們的往返便能重疊。
- **沒有每連線一執行緒的負擔。** 單一事件迴圈即可多工處理數千個進行中的呼叫，無需執行緒池，這正是機器人或服務所需要的。
- **它與傳輸層相符。** SDK 建立在 `grpc.aio`（非同步 gRPC）之上，因此從上到下只有單一、一致的執行模型。

因此 SDK 選擇一種模型——非同步——而不是提供兩套平行的 API。

```python
summary = await service.get_account_summary()   # ✅ 等待它
summary = service.get_account_summary()          # ❌ 這是一個 coroutine 物件，不是資料
```

### 從一般指令稿執行非同步程式

你不需要任何框架——把進入點 coroutine 包在 `asyncio.run(...)` 中即可：

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"餘額: {summary.balance}, Equity: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

在 Jupyter 中事件迴圈已經在執行，所以你可以直接在儲存格裡 `await`。

---

## 自行建構同步包裝器

有時你*必須*從同步程式呼叫——例如舊有的程式碼、同步的 Web 框架、簡單的 REPL 指令稿，或一個必須對外提供阻塞式 API 的函式庫。你可以自行包裝 PyMT5；SDK 不會阻止你。

### ⚠️ 為什麼不要每次呼叫都用 `asyncio.run()`

`asyncio.run()` 每次都會建立一個**全新的事件迴圈**並在之後關閉它。SDK 的 gRPC channel 綁定於建立它時所在的迴圈，因此你**無法**在某個 `asyncio.run()` 下連線後，再於稍後另一個 `asyncio.run()` 下重用那個 `account`——第二個呼叫會跑在不同的迴圈上，channel 會因而中斷。

所以 `asyncio.run()` 只適合用於**單一、自我完整**的 coroutine，它一次就完成連線、工作與斷線：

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
    return asyncio.run(_run())   # 連線 + 讀取 + 斷線，一次完成

balance = get_balance_once()
```

### ✅ 可重用的模式：在背景執行緒中維持一個持久的迴圈

若要只連線一次，然後進行**許多**次同步呼叫，請在 daemon 執行緒中執行單一事件迴圈，並用 `run_coroutine_threadsafe` 把 coroutine 提交給它。所有事情——包括連線——都跑在那一個迴圈上，因此 channel 會保持有效：

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """透過單一背景迴圈，從同步程式驅動非同步的 PyMT5 API。"""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """把 coroutine 提交給背景迴圈，並阻塞直到取得其結果。"""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- 用法：看起來是同步的，底下的 SDK 仍維持非同步 ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # 在背景迴圈「上」連線
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # 阻塞式呼叫
print(f"餘額: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # 另一個阻塞式呼叫
print(f"已開倉 #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

每個 `mt5.run(...)` 都會阻塞到 coroutine 完成並回傳其值（或重新拋出其例外），因此你其餘的程式碼可以是單純的同步程式。

### 何時值得——何時不值得

- **值得：** 一次性的指令稿、同步應用程式內部的黏合程式碼，或是對不使用 `asyncio` 的同事提供一個小型的阻塞式輔助工具。
- **串流時請略過。** 串流是 `async for` 產生器；硬要把它們塞進同步 facade，代表每個事件都要阻塞呼叫端，這就失去了意義。請在非同步程式中消費串流。
- **對效能敏感的並行處理請略過。** 非同步的優勢在於讓呼叫重疊；同步包裝器又會把它們序列化。若你需要吞吐量，請撰寫非同步程式。

---

## 總結

- SDK **僅支援非同步**——每件事都要 `await`；沒有同步方法可供呼叫。
- 用 **`asyncio.run(main())`** 從指令稿執行；在非同步應用程式或 Jupyter 中則直接 `await`。
- 需要阻塞式介面？自行建構：單一自我完整的呼叫用 `asyncio.run()`，或用**持久的背景迴圈包裝器**（`run_coroutine_threadsafe`）只連線一次並進行多次同步呼叫。
- 讓**串流與高並行的工作留在非同步中**——這正是此模型的用途所在。

## 另請參閱

- [入門](GETTING_STARTED.md) — 安裝與首次連線。
- [gRPC 串流](GRPC_STREAM_MANAGEMENT.md) — 訂閱、取消與重連。
- [你的第一個專案](Your_First_Project.md) — 一份完整可執行的指令稿。
