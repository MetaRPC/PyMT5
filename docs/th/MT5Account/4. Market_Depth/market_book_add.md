# สมัครรับข้อมูล Market Depth (DOM)

> **Request:** สมัครรับข้อมูล Depth of Market (สมุดคำสั่ง) ของ Symbol

**ข้อมูล API:**

* **Python API:** `MT5Account.market_book_add(...)` (กำหนดไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.MarketInfo`
* **นิยาม Proto:** `MarketBookAdd` (ระบุไว้ใน `mt5-term-api-market-info.proto`)
* **Enum ที่ใช้ในเมธอดนี้:** 0 enum (ผลลัพธ์เป็น boolean อย่างง่าย)

### RPC

* **บริการ:** `mt5_term_api.MarketInfo`
* **เมธอด:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        เปิด Depth of Market (DOM) ของ Symbol และสมัครรับข้อมูลอัปเดต

        ส่งคืน:
            MarketBookAddData: ผลการสมัครรับข้อมูล
        """
```

**ข้อความ request:**

```protobuf
MarketBookAddRequest {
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

เมธอดจะส่งคืนออบเจ็กต์ `MarketBookAddData`

**ฟิลด์ของ `MarketBookAddData`:**

| ฟิลด์                  | ประเภท   | คำอธิบาย                          |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | เป็น True หากสมัครรับข้อมูลสำเร็จ  |

---

## 💬 สรุปสั้น ๆ

* **คืออะไร:** สมัครรับข้อมูลตลาด Level 2 (สมุดคำสั่ง) ของ Symbol
* **ใช้ทำไม:** ต้องเรียกเมธอดนี้ก่อนใช้ `market_book_get` เพื่อดึงข้อมูล DOM
* **สมัครเพียงครั้งเดียว:** เรียกหนึ่งครั้งต่อ Symbol แล้วใช้ `market_book_get` เพื่อดึงข้อมูล

---

## 🎯 วัตถุประสงค์

ใช้เมธอดนี้เพื่อ:

* สมัครรับข้อมูลอัปเดต Market Depth (DOM)
* เปิดให้เข้าถึงข้อมูล Level 2 ของ Symbol
* เตรียมข้อมูลสำหรับวิเคราะห์สมุดคำสั่ง
* ติดตามระดับสภาพคล่องฝั่ง Bid/Ask
* วิเคราะห์โครงสร้างย่อยของตลาด

---

## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**[market_book_add - วิธีการทำงาน](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 หมายเหตุและคำแนะนำ

* **เชื่อมต่อใหม่อัตโนมัติ:** เมธอดของ `MT5Account` มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว และเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` โดยอัตโนมัติ
* **ต้องสมัครรับข้อมูลก่อน:** ต้องเรียกเมธอดนี้ก่อนใช้ `market_book_get`
* **ต้องเลือก Symbol ก่อน:** ตรวจสอบว่า Symbol อยู่ใน Market Watch ก่อนสมัครรับข้อมูล
* **การรองรับจาก Broker:** Broker บางรายอาจไม่ให้บริการข้อมูล DOM
* **คืน resource:** เรียก `market_book_release` เมื่อใช้งานเสร็จเพื่อยกเลิกการสมัครรับข้อมูล
* **สมัครเพียงครั้งเดียว:** สมัครรับข้อมูลแต่ละครั้งต่อ Symbol ก็เพียงพอ
* **ตรวจสอบผลลัพธ์:** ตรวจสอบ `opened_successfully == True` ทุกครั้ง

---

## 🔗 ตัวอย่างการใช้งาน

### 1) สมัครรับข้อมูล DOM ของ EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_dom():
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
        # สมัครรับข้อมูล DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] สมัครรับข้อมูล DOM ของ EURUSD แล้ว")
        else:
            print(f"[FAILED] สมัครรับข้อมูล DOM ไม่สำเร็จ")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) สมัครรับข้อมูลและตรวจสอบผล

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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

        # ตรวจสอบก่อนว่าเลือก Symbol ใน Market Watch แล้ว
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] เลือก Symbol {symbol} ใน Market Watch แล้ว")

        # จากนั้นสมัครรับข้อมูล DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] สมัครรับข้อมูล DOM ของ {symbol} สำเร็จ")

            # ตรวจสอบโดยดึงข้อมูล DOM
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM มี {len(dom_data.mql_book_infos)} ระดับ")
        else:
            print(f"[2] สมัครรับข้อมูล DOM ไม่สำเร็จ")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) สมัครรับข้อมูลหลาย Symbol

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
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
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - สมัครรับข้อมูล DOM แล้ว")
            else:
                print(f"[FAIL] {symbol} - สมัครรับข้อมูลไม่สำเร็จ")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) สมัครรับข้อมูลพร้อมจัดการ error

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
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

    try:
        # สมัครรับข้อมูล DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] สมัครรับข้อมูล DOM ของ {symbol} แล้ว")
            return True
        else:
            print(f"[WARNING] การสมัครรับข้อมูลส่งค่ากลับเป็น false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] เกิด error ที่ไม่คาดคิด: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) ตรวจสอบว่า Broker รองรับ DOM หรือไม่

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("กำลังตรวจสอบการรองรับ DOM ของ Symbol:\n")
        print(f"{'Symbol':<10} {'รองรับ DOM':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # ลองดึงข้อมูล DOM
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'YES ('+str(len(dom_data.mql_book_infos))+' levels)':<15}")
                    else:
                        print(f"{symbol:<10} {'ไม่มีข้อมูล':<15}")

                    # คืน resource
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'ไม่รองรับ':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) สมัครรับข้อมูลและติดตาม DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """สมัครรับข้อมูลและติดตาม DOM ตามระยะเวลาที่กำหนด"""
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
        # สมัครรับข้อมูล DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] สมัครรับข้อมูล DOM ของ {symbol} ไม่สำเร็จ")
            return

        print(f"[SUBSCRIBED] กำลังติดตาม DOM ของ {symbol} เป็นเวลา {duration} วินาที\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # ดึงสถานะ DOM ปัจจุบัน
            dom_data = await account.market_book_get(symbol)

            # ล้างหน้าจอ
            print("\033[2J\033[H")

            print(f"=== ความลึกของตลาดของ {symbol} ===")
            print(f"จำนวนระดับทั้งหมด: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'ราคา':<15} {'ปริมาณ':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # แสดง 10 ระดับแรก
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # อัปเดตทุกวินาที

        # ยกเลิกการสมัครรับข้อมูลเมื่อใช้งานเสร็จ
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] หยุดติดตาม DOM ของ {symbol} แล้ว")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 ดูเพิ่มเติม

* [MarketBookGet](./market_book_get.md) - ดึงข้อมูล DOM ปัจจุบัน
* [MarketBookRelease](./market_book_release.md) - ยกเลิกการสมัครรับข้อมูล DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - เพิ่ม Symbol ใน Market Watch
