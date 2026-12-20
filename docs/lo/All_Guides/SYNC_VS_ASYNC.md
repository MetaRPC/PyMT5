# Async ໃນ PyMT5 ແລະ ວິທີສ້າງ sync interface

> **PyMT5 ໃຊ້ແບບ async.** Methods ຂອງ `MT5Account`, `MT5Service` ແລະ `MT5Sugar` ເປັນ coroutine ທີ່ເອີ້ນດ້ວຍ `await` ໂດຍບໍ່ມີ sync ແຍກຕ່າງຫາກ. ໜ້ານີ້ອະທິບາຍວ່າເປັນຫຍັງ ແລະ ສະແດງວິທີຫໍ່ async API ໃຫ້ເປັນ synchronous interface ຫາກໂປຣເຈັກຂອງທ່ານຕ້ອງການ.

---

## ເປັນຫຍັງຈຶ່ງໃຊ້ async?

SDK ສື່ສານກັບ terminal ຜ່ານ **gRPC** ແລະ ເວລາສ່ວນໃຫຍ່ແມ່ນໃຊ້ລໍຖ້າ network. `asyncio` ຈຶ່ງເໝາະກັບວຽກນີ້.

- **Streaming ດຳເນີນຕໍ່ເນື່ອງ.** Ticks, trade events ແລະ ການອັບເດດ profit ຂອງ position ມາເປັນ stream ຕໍ່ເນື່ອງ. Async generator (`async for`) ຊ່ວຍໃຫ້ thread ດຽວຈັດການ stream ແລະ ຍັງຕອບສະໜອງໄດ້ລະຫວ່າງ events. ຖ້າໃຊ້ blocking call ທຸກຄັ້ງ ໂປຣແກຣມຈະຄ້າງ.
- **ຫຼາຍ calls ເຮັດວຽກພ້ອມກັນໄດ້.** ໃຊ້ `asyncio.gather` ເພື່ອຂໍ quotes, ສົ່ງ orders ແລະ ອ່ານຂໍ້ມູນບັນຊີສຳລັບຫຼາຍ symbols ພ້ອມກັນ ຈຶ່ງຫຼຸດເວລາລໍຖ້າແຕ່ລະ round-trip.
- **ບໍ່ຕ້ອງໃຊ້ thread ຕໍ່ connection.** Event loop ດຽວຈັດການ calls ທີ່ກຳລັງລໍຖ້າໄດ້ຫຼາຍພັນລາຍການໂດຍບໍ່ຕ້ອງໃຊ້ thread pool. ວິທີນີ້ເໝາະກັບ bot ຫຼື service.
- **ກົງກັບ transport.** SDK ສ້າງເທິງ `grpc.aio` (async gRPC) ຈຶ່ງໃຊ້ຮູບແບບການປະມວນຜົນດຽວກັນທຸກຊັ້ນ.

SDK ຈຶ່ງໃຊ້ຮູບແບບ async ດຽວ ແລະ ບໍ່ແຍກ API ສອງແບບ.

```python
summary = await service.get_account_summary()   # ✅ ໃຊ້ await
summary = service.get_account_summary()          # ❌ ນີ້ແມ່ນ coroutine object ທີ່ຍັງບໍ່ໄດ້ຜົນຂໍ້ມູນ
```

### ໃຊ້ async ໃນ script ທົ່ວໄປ

ບໍ່ຕ້ອງໃຊ້ framework. ໃຫ້ເອີ້ນ coroutine ຫຼັກຜ່ານ `asyncio.run(...)`.

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"ຍອດເງິນ: {summary.balance}, ມູນຄ່າບັນຊີ: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

ໃນ Jupyter, loop ເຮັດວຽກຢູ່ແລ້ວ ຈຶ່ງໃຊ້ `await` ໃນ cell ໄດ້ໂດຍກົງ.

---

## ສ້າງ synchronous wrapper ດ້ວຍຕົນເອງ

ບາງຄັ້ງຕ້ອງເອີ້ນຈາກ synchronous code ເຊັ່ນ codebase ເກົ່າ, sync web framework, REPL script ຫຼື library ທີ່ຕ້ອງສະແດງ blocking API. ທ່ານສາມາດຫໍ່ PyMT5 ເອງໄດ້.

### ⚠️ ເປັນຫຍັງບໍ່ໃຊ້ `asyncio.run()` ທຸກຄັ້ງ

`asyncio.run()` ສ້າງ **event loop ໃໝ່** ທຸກຄັ້ງ ແລະ ປິດມັນເມື່ອຈົບ. gRPC channel ຂອງ SDK ຜູກກັບ loop ທີ່ສ້າງມັນ. ຈຶ່ງ **ບໍ່ສາມາດ** ເຊື່ອມຕໍ່ໃນ `asyncio.run()` ຄັ້ງໜຶ່ງ ແລ້ວນຳ `account` ໄປໃຊ້ໃນ `asyncio.run()` ຄັ້ງຕໍ່ມາໄດ້. ຄັ້ງທີສອງໃຊ້ loop ຄົນລະອັນ ແລະ channel ຈະໃຊ້ງານບໍ່ໄດ້.

ດັ່ງນັ້ນ `asyncio.run()` ເໝາະກັບ **coroutine ດຽວທີ່ຈົບຄົບໃນຕົວ** ເຊິ່ງເຊື່ອມຕໍ່, ເຮັດວຽກ ແລະ ຕັດການເຊື່ອມຕໍ່ໃນຄັ້ງດຽວ.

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
    return asyncio.run(_run())   # ເຊື່ອມຕໍ່ + ອ່ານ + ຕັດ connection ໃນຄັ້ງດຽວ

balance = get_balance_once()
```

### ✅ ວິທີໃຊ້ຊ້ຳດ້ວຍ loop ທີ່ເຮັດວຽກໃນ background thread

ເພື່ອເຊື່ອມຕໍ່ຄັ້ງດຽວ ແລ້ວເອີ້ນ synchronous calls **ຫຼາຍຄັ້ງ**, ໃຫ້ເປີດ event loop ດຽວໃນ daemon thread ແລະ ສົ່ງ coroutines ໄປຫາມັນດ້ວຍ `run_coroutine_threadsafe`. ທຸກຂັ້ນຕອນລວມທັງການເຊື່ອມຕໍ່ໃຊ້ loop ດຽວກັນ ຈຶ່ງຮັກສາ channel ໄວ້ໄດ້.

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """ເອີ້ນ async API ຂອງ PyMT5 ຈາກ synchronous code ຜ່ານ background loop ດຽວ."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """ສົ່ງ coroutine ໄປຫາ background loop ແລະ ລໍຖ້າຜົນຂອງມັນ."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- ການໃຊ້ງານແບບ synchronous ໂດຍ SDK ຍັງເປັນ async ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # ເຊື່ອມຕໍ່ໃນ background loop
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # call ທີ່ລໍຖ້າຜົນ
print(f"ຍອດເງິນ: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # call ອີກຄັ້ງທີ່ລໍຖ້າຜົນ
print(f"ເປີດແລ້ວ #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

ແຕ່ລະ `mt5.run(...)` ຈະລໍຖ້າຈົນ coroutine ຈົບ ແລ້ວສົ່ງຄ່າກັບ (ຫຼື ສົ່ງ exception ຂຶ້ນມາອີກ). ສ່ວນທີ່ເຫຼືອຂອງ code ຈຶ່ງໃຊ້ແບບ synchronous ໄດ້.

### ເມື່ອໃດຄວນໃຊ້

- **ເໝາະສົມ:** script ທີ່ໃຊ້ຄັ້ງດຽວ, glue code ໃນ synchronous app ຫຼື helper ຂະໜາດນ້ອຍສຳລັບຜູ້ທີ່ບໍ່ໃຊ້ `asyncio`.
- **ສຳລັບ streaming:** Streams ເປັນ generators ທີ່ໃຊ້ `async for`. ຖ້າຜ່ານ sync facade ຜູ້ເອີ້ນຈະຕ້ອງລໍຖ້າທຸກ event. ໃຫ້ຮັບ stream ໃນ async code.
- **ສຳລັບ concurrency ທີ່ເນັ້ນປະສິດທິພາບ:** Async ຊ່ວຍໃຫ້ calls ຊ້ອນກັນໄດ້, ແຕ່ sync wrapper ຈະເຮັດໃຫ້ມັນຕໍ່ຄິວອີກ. ຖ້າຕ້ອງການ throughput ສູງ ໃຫ້ໃຊ້ async.

---

## ສະຫຼຸບ

- SDK ໃຊ້ **async** ໃຫ້ເອີ້ນ methods ດ້ວຍ `await`; ບໍ່ມີ sync methods ແຍກຕ່າງຫາກ.
- ໃນ script ໃຊ້ **`asyncio.run(main())`**. ໃນ async app ຫຼື Jupyter ໃຊ້ `await` ໂດຍກົງ.
- ຖ້າຕ້ອງການ blocking interface, ໃຊ້ `asyncio.run()` ສຳລັບ call ທີ່ຈົບຄົບໃນຕົວ ຫຼື ສ້າງ **wrapper ທີ່ຮັກສາ background loop** (`run_coroutine_threadsafe`) ເພື່ອເຊື່ອມຕໍ່ຄັ້ງດຽວແລ້ວເອີ້ນ sync calls ໄດ້ຫຼາຍຄັ້ງ.
- ໃຫ້ໃຊ້ async ສຳລັບ **streaming ແລະ ວຽກທີ່ຕ້ອງເຮັດພ້ອມກັນຫຼາຍ**.

## ເບິ່ງເພີ່ມເຕີມ

- [ເລີ່ມຕົ້ນ](GETTING_STARTED.md) — ຕິດຕັ້ງ ແລະ ເຊື່ອມຕໍ່ຄັ້ງທຳອິດ.
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — subscriptions, cancellation ແລະ reconnection.
- [ໂປຣເຈັກທຳອິດ](Your_First_Project.md) — script ຄົບຊຸດທີ່ເປີດໃຊ້ໄດ້.
