# ยกเลิกการสมัครรับข้อมูล Market Depth

> **Request:** ยกเลิกการสมัครรับข้อมูล Depth of Market (สมุดคำสั่ง) ของ Symbol

**ข้อมูล API:**

* **Python API:** `MT5Account.market_book_release(...)` (กำหนดไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.MarketInfo`
* **นิยาม Proto:** `MarketBookRelease` (ระบุไว้ใน `mt5-term-api-market-info.proto`)
* **Enum ที่ใช้ในเมธอดนี้:** 0 enum (ผลลัพธ์เป็น boolean อย่างง่าย)

### RPC

* **บริการ:** `mt5_term_api.MarketInfo`
* **เมธอด:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        ปิด Depth of Market (DOM) ของ Symbol และยกเลิกการสมัครรับข้อมูลอัปเดต

        ส่งคืน:
            MarketBookReleaseData: ผลการยกเลิกการสมัครรับข้อมูล
        """
```

**ข้อความ request:**

```protobuf
MarketBookReleaseRequest {
  string symbol = 1;  // ชื่อ Symbol
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์            | ประเภท                           | คำอธิบาย                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | ชื่อ Symbol (เช่น "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | กำหนดเวลาสิ้นสุดของการทำงาน (ไม่บังคับ)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event สำหรับยกเลิก request (ไม่บังคับ)        |

---

## ⬆️ ข้อมูลขาออก

เมธอดจะส่งคืนออบเจ็กต์ `MarketBookReleaseData`

**ฟิลด์ของ `MarketBookReleaseData`:**

| ฟิลด์                  | ประเภท   | คำอธิบาย                          |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | เป็น True หากยกเลิกการสมัครรับข้อมูลสำเร็จ|

---

## 💬 สรุปสั้น ๆ

* **คืออะไร:** ยกเลิกการสมัครรับข้อมูลตลาด Level 2 (สมุดคำสั่ง) ของ Symbol
* **ใช้ทำไม:** คืน resource และหยุดรับข้อมูล DOM เมื่อไม่ต้องการใช้งานแล้ว
* **แนวทางที่แนะนำ:** เรียกเมธอดนี้ทุกครั้งเมื่อดู DOM เสร็จแล้ว เพื่อคืน resource

---

## 🎯 วัตถุประสงค์

ใช้เมธอดนี้เพื่อ:

* ยกเลิกการรับข้อมูลอัปเดต DOM
* คืน resource ของระบบ
* คืน resource หลังวิเคราะห์ DOM
* หยุดติดตาม Market Depth
* จัดการวงจรการสมัครรับข้อมูล
* ลดการใช้แบนด์วิดท์

---

## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**[MarketBookRelease - วิธีการทำงาน](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 หมายเหตุและคำแนะนำ

* **เชื่อมต่อใหม่อัตโนมัติ:** เมธอดของ `MT5Account` มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว และเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` โดยอัตโนมัติ
* **คืน resource:** เรียกเมธอดนี้ทุกครั้งเมื่อเลิกติดตาม DOM
* **เรียกได้แม้ยังไม่ได้สมัคร:** เรียกได้อย่างปลอดภัยแม้ยังไม่ได้สมัครรับข้อมูล
* **แยกตาม Symbol:** ต้องยกเลิกการสมัครรับข้อมูลของแต่ละ Symbol แยกกัน
* **ใช้คู่กับการสมัคร:** ทุกครั้งที่เรียก `market_book_add` ควรเรียก `market_book_release` คู่กัน
* **การคืน resource ของ session:** การสมัครรับข้อมูลจะคงอยู่จนกว่าจะยกเลิกเองหรือ session สิ้นสุด
* **ตรวจสอบผลลัพธ์:** ตรวจสอบ `closed_successfully == True` ทุกครั้ง

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ยกเลิกการสมัครรับข้อมูลแบบพื้นฐาน

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def unsubscribe_dom():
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

        # สมัครรับข้อมูล DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] สมัครรับข้อมูล DOM ของ {symbol} แล้ว")

        # ทำการวิเคราะห์...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] มีระดับ DOM ทั้งหมด {len(dom_data.mql_book_infos)} ระดับ")

        # ยกเลิกการสมัครรับข้อมูลเมื่อใช้งานเสร็จ
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] ยกเลิกการสมัคร DOM ของ {symbol} แล้ว")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) รูปแบบ Context manager

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """ตัวจัดการบริบทสำหรับยกเลิกการสมัคร DOM โดยอัตโนมัติ"""
    try:
        # สมัครรับข้อมูล
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")

        print(f"[SUBSCRIBED] สมัครรับข้อมูล DOM ของ {symbol} แล้ว")
        yield
    finally:
        # ยกเลิกการสมัครรับข้อมูลเมื่อออกจากบริบท เสมอ
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")

async def main():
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
        async with dom_subscription(account, "EURUSD"):
            # DOM จะพร้อมใช้งานในส่วนนี้
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] มีระดับ DOM ทั้งหมด {len(dom_data.mql_book_infos)} ระดับ")
        # ระบบจะยกเลิกการสมัคร DOM ให้อัตโนมัติเมื่อออกจากส่วนนี้

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) ยกเลิกการสมัครรับข้อมูลหลาย Symbol

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # สมัครรับข้อมูลหลาย Symbol
        print("[SUBSCRIBING] กำลังสมัครรับข้อมูลหลาย Symbol...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] สมัครรับข้อมูล {symbol} แล้ว")

        # ทำการวิเคราะห์...
        await asyncio.sleep(5)

        # ยกเลิกการสมัครรับข้อมูลทุก Symbol
        print("\n[RELEASING] กำลังยกเลิกการสมัครรับข้อมูลทั้งหมด...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] ยกเลิกการสมัครรับข้อมูล {symbol} แล้ว")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) จัดการ error และคืน resource

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"
    subscribed = False

    try:
        # สมัครรับข้อมูล
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] สมัครรับข้อมูล {symbol} ไม่สำเร็จ")
            return

        subscribed = True
        print(f"[SUBSCRIBED] สมัครรับข้อมูล DOM ของ {symbol} แล้ว")

        # ดำเนินการวิเคราะห์
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] มี {len(dom_data.mql_book_infos)} ระดับ")

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")

    except Exception as e:
        print(f"[ERROR] เกิด error ที่ไม่คาดคิด: {e}")

    finally:
        # คืน resource เสมอหากสมัครรับข้อมูลไว้
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] ยกเลิกการสมัคร DOM ของ {symbol} สำเร็จ")
                else:
                    print(f"[WARNING] ยกเลิกการสมัคร DOM ของ {symbol} ไม่สำเร็จ")
            except Exception as e:
                print(f"[CLEANUP ERROR] เกิด error ขณะคืน resource: {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) คลาสจัดการการสมัครรับข้อมูล

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """สมัครรับข้อมูล DOM พร้อมติดตามสถานะ"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] สมัครรับข้อมูล {symbol} แล้ว (ทั้งหมด: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] สมัครรับข้อมูล {symbol} ไม่สำเร็จ")
            return False

    async def unsubscribe(self, symbol: str):
        """ยกเลิกการสมัครรับข้อมูล DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} ไม่อยู่ในรายการสมัครรับข้อมูลที่ทำงานอยู่")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] ยกเลิกการสมัครรับข้อมูล {symbol} แล้ว (เหลือ: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] ยกเลิกการสมัครรับข้อมูล {symbol} ไม่สำเร็จ")
            return False

    async def release_all(self):
        """ยกเลิกการสมัครรับข้อมูลทั้งหมดที่ยังทำงานอยู่"""
        print(f"[RELEASING] กำลังยกเลิกการสมัครรับข้อมูลทั้งหมด {len(self.active_subscriptions)} รายการ...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] ยกเลิกการสมัครรับข้อมูลทั้งหมดแล้ว")

    def list_active(self):
        """แสดงรายการการสมัครรับข้อมูลที่ยังทำงานอยู่"""
        return list(self.active_subscriptions)

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    manager = DOMSubscriptionManager(account)

    try:
        # สมัครรับข้อมูลหลาย Symbol
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] การสมัครรับข้อมูล: {manager.list_active()}")

        # ทำการวิเคราะห์...
        await asyncio.sleep(5)

        # ยกเลิกการสมัครรับข้อมูล Symbol ที่ระบุ
        await manager.unsubscribe("GBPUSD")

        # ยกเลิกการสมัครรับข้อมูล Symbol ที่เหลือทั้งหมด
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) ฟังก์ชันช่วยดึง snapshot DOM ชั่วคราว

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    ฟังก์ชันช่วยดึง snapshot DOM อย่างรวดเร็วและคืน resource ให้อัตโนมัติ
    สมัครรับข้อมูล -> ดึงข้อมูล -> ยกเลิกการสมัคร
    """
    try:
        # สมัครรับข้อมูล
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] สมัครรับข้อมูล {symbol} ไม่สำเร็จ")
            return None

        # ดึงข้อมูล DOM
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # ยกเลิกการสมัครรับข้อมูลเสมอ
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] เกิด error ขณะคืน resource: {e}")

async def main():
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
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] กำลังดึงข้อมูล DOM ของ {symbol}...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  จำนวนระดับ: {len(dom_data.mql_book_infos)}")
                print(f"  ปริมาณ BUY: {buy_volume:.2f} lot")
                print(f"  ปริมาณ SELL: {sell_volume:.2f} lot")

            await asyncio.sleep(1)  # เว้นช่วงสั้น ๆ ระหว่าง snapshot

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 ดูเพิ่มเติม

* [MarketBookAdd](./market_book_add.md) - สมัครรับข้อมูลอัปเดต DOM
* [MarketBookGet](./market_book_get.md) - ดูข้อมูล DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - จัดการ Symbol ใน Market Watch
