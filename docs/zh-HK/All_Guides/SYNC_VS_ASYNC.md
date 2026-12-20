# PyMT5 入面嘅非同步（同埋點樣自己轉做同步）

> **PyMT5 淨係支援非同步。** `MT5Account`、`MT5Service` 同 `MT5Sugar` 上面每一個方法都係要你 `await` 嘅 coroutine——完全冇同步版本。呢頁講清楚*點解*，同埋如果你嘅專案一定要同步介面，點樣自己將非同步 API 包一層。

---

## 點解要用非同步？

SDK 靠 **gRPC** 同終端機傾偈，工作量幾乎全部係等網路。`asyncio` 啱呢種形態：

- **Streaming 係持續不斷嘅。** tick、交易事件同倉位盈虧更新會以永遠唔停嘅 stream 形式嚟。非同步產生器（`async for`）畀單一執行緒處理呢條 stream，事件之間仲保持回應——如果每次更新都用阻塞式呼叫，程式就會凍住。
- **好多呼叫會重疊。** 跨幾個商品嘅報價、訂單同帳戶讀取，可以用 `asyncio.gather` 一齊發出，唔使一個等完先至下一個，咁往返時間就會重疊。
- **唔使「一條連線一條執行緒」。** 單一事件迴圈就可以多工處理成千個進行中嘅呼叫，唔使開執行緒池——bot 或者服務就係要呢樣。
- **同傳輸層一致。** SDK 建喺 `grpc.aio`（非同步 gRPC）上面，所以由上到下淨係一套一致嘅執行模型。

所以 SDK 揀一種模型——非同步——而唔係同時提供兩套平行 API。

```python
summary = await service.get_account_summary()   # ✅ 等佢
summary = service.get_account_summary()          # ❌ 呢個係 coroutine 物件，唔係資料
```

### 由普通 script 跑非同步程式

你唔使任何框架——將入口 coroutine 包入 `asyncio.run(...)` 就得：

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

喺 Jupyter 入面事件迴圈已經跑緊，所以你可以直接喺 cell 入面 `await`。

---

## 自己砌同步包裝器

有時你*一定*要由同步程式呼叫——例如舊 codebase、同步 Web 框架、簡單 REPL script，或者一個必須對外提供阻塞式 API 嘅函式庫。你可以自己包 PyMT5；SDK 唔會擋你。

### ⚠️ 點解唔好每次呼叫都用 `asyncio.run()`

`asyncio.run()` 每次都會開一個**全新嘅事件迴圈**，完咗又關。SDK 嘅 gRPC channel 綁死喺建立佢嗰個迴圈，所以你**唔可以**喺某個 `asyncio.run()` 下面連線，之後又喺另一個 `asyncio.run()` 重用嗰個 `account`——第二次呼叫會跑喺唔同迴圈，channel 就會斷。

所以 `asyncio.run()` 淨適合用喺**單一、自我完整**嘅 coroutine：一次過完成連線、工作同斷線：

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
    return asyncio.run(_run())   # 連線 + 讀取 + 斷線，一次搞掂

balance = get_balance_once()
```

### ✅ 可重用模式：喺背景執行緒維持一條持久迴圈

如果想連線一次，之後做**好多**次同步呼叫，就喺 daemon 執行緒跑單一事件迴圈，再用 `run_coroutine_threadsafe` 將 coroutine 交俾佢。所有嘢——包括連線——都跑喺嗰一條迴圈，channel 先會一直有效：

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """靠一條背景迴圈，由同步程式驅動非同步嘅 PyMT5 API。"""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """將 coroutine 交俾背景迴圈，阻塞到攞到結果為止。"""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- 用法：表面係同步，底下 SDK 仍然係非同步 ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # 喺背景迴圈「上面」連線
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # 阻塞式呼叫
print(f"餘額: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # 另一個阻塞式呼叫
print(f"已開倉 #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

每個 `mt5.run(...)` 都會阻塞到 coroutine 完成，再回傳佢嘅值（或者重新拋出例外），所以你其餘程式碼可以係純同步。

### 幾時值得——幾時唔值得

- **值得：** 一次性 script、同步應用入面嘅黏合碼，或者畀唔用 `asyncio` 嘅同事一個細嘅阻塞式 helper。
- **Streaming 就略過。** Stream 係 `async for` 產生器；硬塞入同步 facade，等於每個事件都阻塞呼叫端，失去意義。請喺非同步程式入面消費 stream。
- **對效能敏感嘅並行亦略過。** 非同步嘅優勢係讓呼叫重疊；同步包裝又會將佢哋序列化。如果你要吞吐量，就寫非同步。

---

## 總結

- SDK **淨係支援非同步**——每樣嘢都要 `await`；冇同步方法可以叫。
- 由 script 跑就用 **`asyncio.run(main())`**；喺非同步應用或者 Jupyter 入面就直接 `await`。
- 需要阻塞式介面？自己砌：單一自我完整呼叫用 `asyncio.run()`；要連線一次再做多次同步呼叫，就用**持久背景迴圈包裝器**（`run_coroutine_threadsafe`）。
- 將**streaming 同高並行工作留喺非同步**——呢個模型就係為咗呢啲場景。

## 另請參閱

- [入門](GETTING_STARTED.md) — 安裝同首次連線。
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — 訂閱、取消同重連。
- [你嘅第一個專案](Your_First_Project.md) — 一份完整、可以跑嘅 script。
