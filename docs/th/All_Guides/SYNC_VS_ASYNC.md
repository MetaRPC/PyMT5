# Async ใน PyMT5 (และวิธีสร้าง sync interface เอง)

> **PyMT5 ใช้ async เท่านั้น** ทุกเมธอดของ `MT5Account`, `MT5Service` และ `MT5Sugar` เป็น coroutine ที่ต้องเรียกด้วย `await` — ไม่มีเวอร์ชัน synchronous หน้านี้อธิบายเหตุผล และแสดงวิธีครอบ async API ให้เป็น synchronous interface ด้วยตัวเอง หากโปรเจกต์ของคุณต้องใช้

---

## ทำไมต้องใช้ async?

SDK สื่อสารกับ terminal ผ่าน **gRPC** และงานส่วนใหญ่คือการรอข้อมูลจากเครือข่าย `asyncio` จึงเหมาะกับรูปแบบนี้:

- **Streaming ทำงานต่อเนื่อง** tick, เหตุการณ์การเทรด และการอัปเดตกำไรของ position จะเข้ามาเป็น stream ที่ไม่มีจุดสิ้นสุด async generator (`async for`) ช่วยให้ thread เดียวจัดการ stream ได้และยังตอบสนองระหว่างเหตุการณ์ หากเรียกแบบ blocking ทุกครั้งที่มีการอัปเดต โปรแกรมจะค้าง
- **หลาย call ทำงานซ้อนกันได้** สามารถส่ง request quote, order และข้อมูลบัญชีของหลาย symbol พร้อมกันด้วย `asyncio.gather` แทนการทำทีละรายการ จึงรอผลตอบกลับพร้อมกันได้
- **ไม่ต้องสร้างหนึ่ง thread ต่อหนึ่ง connection** event loop เดียวจัดการ call ที่กำลังทำงานพร้อมกันได้หลายพันรายการโดยไม่ต้องใช้ thread pool ซึ่งเหมาะกับ bot หรือ service
- **ตรงกับ transport ที่ใช้** SDK สร้างบน `grpc.aio` (async gRPC) จึงใช้รูปแบบการทำงานแบบเดียวกันตั้งแต่ต้นจนจบ

ดังนั้น SDK จึงเลือกใช้รูปแบบเดียวคือ async แทนการดูแล API สองชุดที่ทำงานคู่ขนานกัน

```python
summary = await service.get_account_summary()   # ✅ ต้องใช้ await
summary = service.get_account_summary()          # ❌ นี่คือ coroutine object ไม่ใช่ข้อมูล
```

### เรียก async จากสคริปต์ทั่วไป

ไม่จำเป็นต้องใช้ framework แค่ครอบ coroutine หลักด้วย `asyncio.run(...)`:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"ยอดเงิน: {summary.balance}, equity: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

ใน Jupyter มี event loop ทำงานอยู่แล้ว จึงใช้ `await` ได้โดยตรงใน cell

---

## สร้าง synchronous wrapper ด้วยตัวเอง

บางครั้งคุณจำเป็นต้องเรียกจากโค้ด synchronous เช่น codebase รุ่นเก่า, synchronous web framework, สคริปต์ REPL แบบง่าย หรือ library ที่ต้องเปิด API แบบ blocking คุณสามารถสร้าง wrapper ให้ PyMT5 เองได้ โดย SDK ไม่ได้จำกัดวิธีนี้

### ⚠️ ทำไมไม่เรียก `asyncio.run()` แยกทุกครั้ง

`asyncio.run()` จะสร้าง event loop ใหม่ทุกครั้ง แล้วปิดเมื่อทำงานเสร็จ channel ของ gRPC ใน SDK ผูกกับ loop ที่สร้าง channel ขึ้นมา ดังนั้นคุณ **เชื่อมต่อด้วย `asyncio.run()` ครั้งหนึ่งแล้วนำ `account` ไปใช้กับ `asyncio.run()` ครั้งถัดไปไม่ได้** เพราะครั้งที่สองทำงานบน loop คนละตัวและ channel จะใช้ไม่ได้

ด้วยเหตุนี้ `asyncio.run()` จึงเหมาะเฉพาะกับ coroutine แบบ **จบในตัวครั้งเดียว** ที่เชื่อมต่อ ทำงาน และ disconnect ให้เสร็จในรอบเดียว:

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
    return asyncio.run(_run())   # เชื่อมต่อ + อ่านข้อมูล + disconnect ในครั้งเดียว

balance = get_balance_once()
```

### ✅ รูปแบบที่ใช้ซ้ำได้: loop ถาวรใน background thread

หากต้องการเชื่อมต่อครั้งเดียวแล้วเรียกแบบ synchronous **หลายครั้ง** ให้รัน event loop เดียวใน daemon thread แล้วส่ง coroutine ไปทำงานด้วย `run_coroutine_threadsafe` ทุกอย่างรวมถึงการเชื่อมต่อจะทำงานบน loop เดียวกัน ทำให้ channel ยังใช้งานได้:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """เรียก async API ของ PyMT5 จากโค้ด synchronous ผ่าน loop เบื้องหลังตัวเดียว"""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """ส่ง coroutine ไปยัง loop เบื้องหลังและรอผลลัพธ์"""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- วิธีใช้: โค้ดดูเหมือน synchronous แต่ SDK ยังคงทำงานแบบ async ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # เชื่อมต่อบน background loop
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # call แบบ blocking
print(f"ยอดเงิน: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # call แบบ blocking อีกครั้ง
print(f"เปิดรายการ #{ticket} แล้ว")

mt5.run(account.disconnect())
mt5.close()
```

แต่ละ `mt5.run(...)` จะรอจน coroutine ทำงานเสร็จ แล้วคืนค่าหรือส่ง exception กลับมา โค้ดส่วนที่เหลือจึงเขียนเป็น synchronous ได้ตามปกติ

### กรณีที่เหมาะใช้และไม่เหมาะใช้

- **เหมาะใช้:** สคริปต์เฉพาะกิจ, โค้ดเชื่อมต่อระหว่างระบบภายในแอป synchronous หรือ helper แบบ blocking ขนาดเล็กสำหรับเพื่อนร่วมงานที่ไม่ได้ใช้ `asyncio`
- **ไม่ควรใช้กับ streaming** stream เป็น generator แบบ `async for`; หากบังคับผ่าน sync facade ผู้เรียกจะต้องรอแบบ blocking ทุก event ซึ่งทำให้ข้อดีของ stream หายไป ให้รับ stream ในโค้ด async
- **ไม่ควรใช้เมื่อต้องการ concurrency ที่มีประสิทธิภาพสูง** จุดเด่นของ async คือการซ้อน call ที่ทำงานพร้อมกัน แต่ sync wrapper จะทำให้กลับมาเรียงทำทีละรายการ หากต้องการ throughput ให้เขียนเป็น async

---

## สรุป

- SDK ใช้ **async เท่านั้น** — ใช้ `await` กับทุก call และไม่มีเมธอด sync ให้เรียก
- เรียกจากสคริปต์ด้วย **`asyncio.run(main())`**; ในแอป async หรือ Jupyter ให้ใช้ `await` โดยตรง
- หากต้องการ interface แบบ blocking ให้สร้างเอง: ใช้ `asyncio.run()` สำหรับ call เดียวที่จบในตัว หรือใช้ **wrapper ที่มี background loop ถาวร** (`run_coroutine_threadsafe`) เพื่อเชื่อมต่อครั้งเดียวและเรียก sync ได้หลายครั้ง
- ให้ทำงาน **streaming และ concurrency จำนวนมากใน async** เพราะเป็นงานที่รูปแบบนี้ออกแบบมาเพื่อรองรับ

## ดูเพิ่มเติม

- [เริ่มต้นใช้งาน](GETTING_STARTED.md) — ติดตั้งและเชื่อมต่อครั้งแรก
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — subscriptions, cancellation และ reconnection
- [โปรเจกต์แรกของคุณ](Your_First_Project.md) — สคริปต์ที่รันได้ครบชุด
