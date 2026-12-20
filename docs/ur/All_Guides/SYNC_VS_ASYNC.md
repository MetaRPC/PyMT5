# PyMT5 میں Async (اور خود sync کیسے بنائیں)

> **PyMT5 صرف async ہے۔** `MT5Account`، `MT5Service` اور `MT5Sugar` پر ہر method coroutine ہے جسے آپ `await` کرتے ہیں — synchronous variants نہیں۔ یہ صفحہ *کیوں* بتاتا ہے، اور اگر پروجیکٹ کو sync interface چاہیے تو async API کو خود کیسے wrap کریں۔

---

## async کیوں؟

SDK ٹرمینل سے **gRPC** پر بات کرتا ہے، کام بڑی حد تک network wait ہے۔ `asyncio` اس shape کے لیے:

- **Streaming مسلسل ہے۔** Ticks، trade events اور position-profit updates never-ending stream۔ async generator (`async for`) ایک thread stream سنبھالے اور events کے درمیان responsive رہے — ہر update پر blocking call پروگرام freeze۔
- **بہت سی calls overlap۔** کئی symbols پر quotes، orders اور account reads `asyncio.gather` سے ساتھ، round-trips overlap۔
- **Thread-per-connection نہیں۔** ایک event loop ہزاروں in-flight calls بغیر thread pool — bot یا service کے لیے مناسب۔
- **Transport سے match۔** SDK `grpc.aio` پر ہے، اوپر سے نیچے ایک execution model۔

SDK ایک model commit کرتا ہے — async — دو parallel APIs نہیں۔

```python
summary = await service.get_account_summary()   # ✅ await
summary = service.get_account_summary()          # ❌ coroutine object، data نہیں
```

### عام script سے async چلانا

framework ضروری نہیں — entry coroutine `asyncio.run(...)` میں:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Balance: {summary.balance}, Equity: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

Jupyter میں loop پہلے سے چل رہا ہو تو cell میں براہِ راست `await`۔

---

## خود synchronous wrapper بنانا

کبھی synchronous کوڈ سے call ضروری — legacy codebase، sync web framework، سادہ REPL، یا library blocking API expose کرے۔ PyMT5 خود wrap کر سکتے ہیں؛ SDK روکتا نہیں۔

### ⚠️ ہر call پر صرف `asyncio.run()` کیوں نہیں

`asyncio.run()` ہر بار **نیا event loop** بناتا اور بند کرتا ہے۔ SDK کا gRPC channel اس loop پر bind ہے، اس لیے ایک `asyncio.run()` میں connect کر کے بعد والے `asyncio.run()` میں وہی `account` **نہیں** — دوسرا loop، channel ٹوٹ جاتا ہے۔

`asyncio.run()` صرف **ایک self-contained** coroutine کے لیے ٹھیک — ایک ہی میں connect، کام، disconnect:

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
    return asyncio.run(_run())   # connect + read + disconnect، ایک shot

balance = get_balance_once()
```

### ✅ دوبارہ استعمال: background thread میں persistent loop

ایک بار connect کر کے **بہت سی** sync calls — daemon thread میں ایک event loop اور `run_coroutine_threadsafe` سے coroutines بھیجیں۔ سب — connect سمیت — ایک loop پر، channel valid:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """background loop سے async PyMT5 API synchronous کوڈ میں چلائیں۔"""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """coroutine background loop پر بھیجیں اور result کے لیے block۔"""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- usage: synchronous نظر، SDK نیچے async ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # background loop پر connect
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # blocking
print(f"Balance: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # blocking
print(f"Opened #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

ہر `mt5.run(...)` coroutine ختم ہونے تک block، value یا exception واپس۔

### کب کریں — کب نہیں

- **کریں:** one-off script، sync app میں glue، ساتھیوں کو چھوٹا blocking helper۔
- **streaming کے لیے نہ کریں۔** Streams `async for` generators؛ sync facade پر caller ہر event block — مقصد ختم۔ Streams async کوڈ میں۔
- **performance concurrency کے لیے نہ کریں۔** async کی جیت overlap؛ sync wrapper دوبارہ serialize۔ throughput چاہیے تو async لکھیں۔

---

## خلاصہ

- SDK **صرف async** — سب `await`؛ sync methods نہیں۔
- script: **`asyncio.run(main())`**؛ async app یا Jupyter میں براہِ راست `await`۔
- blocking interface؟ خود بنائیں: ایک call کے لیے `asyncio.run()`، یا **persistent background-loop wrapper** (`run_coroutine_threadsafe`) ایک connect، بہت سی sync calls۔
- **streaming اور high-concurrency async میں** — اسی model کے لیے۔

## مزید دیکھیں

- [شروعات](GETTING_STARTED.md) — install اور پہلا connection۔
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — subscriptions، cancellation، reconnection۔
- [آپ کا پہلا پروجیکٹ](Your_First_Project.md) — مکمل runnable script۔