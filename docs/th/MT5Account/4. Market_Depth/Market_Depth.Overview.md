# MT5Account - Market Depth - ภาพรวม

> สมัครรับข้อมูล ดึง และจัดการข้อมูล Depth of Market (DOM) เพื่อติดตามสมุดคำสั่ง วิเคราะห์สภาพคล่อง และดูระดับ Bid/Ask

## 📁 เนื้อหาในหน้านี้

### เมธอดสำหรับ DOM

* **[market_book_add](./market_book_add.md)** - สมัครรับข้อมูลอัปเดต DOM ของ Symbol
* **[market_book_get](./market_book_get.md)** - ดึงข้อมูล DOM ปัจจุบัน
* **[market_book_release](./market_book_release.md)** - ยกเลิกการสมัครรับข้อมูล DOM

---

## 📚 บทแนะนำทีละขั้นตอน

**หมายเหตุ:** เมธอด DOM ทั้งหมดเป็น async โปรดดูหน้าของแต่ละเมธอดเพื่อดูตัวอย่างโดยละเอียด

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - ตัวอย่างการสมัครรับข้อมูล
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - รูปแบบการวิเคราะห์ DOM
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - ตัวอย่างการคืน resource

---

## 🧭 สรุปวิธีใช้

* **market_book_add** -> **สมัครรับข้อมูล** ตลาด Level 2 (สมุดคำสั่ง)
* **market_book_get** -> **ดึง** snapshot DOM ปัจจุบันพร้อมระดับ Bid/Ask
* **market_book_release** -> **ยกเลิกการสมัครรับข้อมูล** และคืน resource เมื่อใช้งานเสร็จ

> จำง่าย ๆ: **สมัครครั้งเดียว**ด้วย `market_book_add` แล้ว**ดึงข้อมูลซ้ำตามต้องการ**ด้วย `market_book_get` และ**คืน resource**ด้วย `market_book_release`

---

## เลือกเมธอดอย่างรวดเร็ว

| สิ่งที่ต้องการ                                   | เมธอดที่ใช้                  | ค่าที่ส่งกลับ                    | ข้อมูลหลักที่ต้องระบุ                          |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| สมัครรับข้อมูลอัปเดต DOM                         | `market_book_add`     | MarketBookAddData          | symbol                              |
| ดึง snapshot สมุดคำสั่งปัจจุบัน                  | `market_book_get`     | MarketBookGetData          | symbol                              |
| ยกเลิกการสมัครรับข้อมูล DOM                             | `market_book_release` | MarketBookReleaseData      | symbol                              |
| วิเคราะห์สภาพคล่องฝั่ง Bid/Ask                        | `market_book_get`     | MarketBookGetData          | symbol                              |
| ติดตามกระแสคำสั่งซื้อขาย                               | `market_book_get`     | MarketBookGetData          | symbol (ในลูป)                    |
| หาแนวรับและแนวต้าน                   | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ ลิงก์อ้างอิงและข้อควรระวัง

* **การรองรับจาก Broker:** Broker บางรายอาจไม่ให้บริการข้อมูล DOM โปรดตรวจสอบกับ Broker ของคุณ
* **ต้องสมัครรับข้อมูลก่อน:** ต้องเรียก `market_book_add` ก่อนใช้ `market_book_get`
* **ต้องเลือก Symbol ก่อน:** ตรวจสอบว่า Symbol อยู่ใน Market Watch ก่อนสมัครรับข้อมูล
* **ยกเลิกเมื่อใช้เสร็จ:** เรียก `market_book_release` เมื่อทำงานเสร็จเพื่อคืน resource
* **ไม่มีข้อมูล:** เมธอดจะคืนรายการว่างหากไม่มีข้อมูล DOM หรือยังไม่ได้สมัครรับข้อมูล
* **เมธอด Async:** เมธอด DOM ทั้งหมดเป็น async ให้เรียกด้วย `await`
* **เชื่อมต่อใหม่อัตโนมัติ:** ทุกเมธอดมีระบบเชื่อมต่อใหม่ผ่าน `execute_with_reconnect`
* **แยกตาม Symbol:** สมัครและยกเลิกการสมัครรับข้อมูลแต่ละ Symbol แยกกัน
* **Enum ของประเภท:** ใน `MrpcMqlBookInfo` ค่า 0 และ 2 คือคำสั่ง SELL ส่วนค่า 1 และ 3 คือคำสั่ง BUY
* **ฟิลด์ปริมาณ:** ใช้ `volume_real` (double) แทน `volume` (int64)
* **ข้อมูลเรียลไทม์:** DOM อัปเดตแบบเรียลไทม์ ให้เรียก `market_book_get` ซ้ำเพื่อติดตามข้อมูล

---

## 🟢 ตัวอย่างโค้ดแบบย่อ

```python
import asyncio
from MetaRpcMT5 import MT5Account

# สมัครรับข้อมูล DOM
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
        # สมัครรับข้อมูล DOM ของ EURUSD
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] สมัครรับข้อมูล DOM ของ EURUSD แล้ว")
        else:
            print(f"[FAILED] สมัครรับข้อมูลไม่สำเร็จ")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# ดึงข้อมูล DOM
async def get_dom():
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
        # สมัครรับข้อมูลก่อน
        await account.market_book_add("EURUSD")

        # ดึง snapshot DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD มี {len(dom_data.mql_book_infos)} ระดับ")

        for entry in dom_data.mql_book_infos[:5]:  # แสดง 5 รายการแรก
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} ปริมาณ: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# ยกเลิกการสมัครรับข้อมูล DOM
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
        # สมัครรับข้อมูล
        await account.market_book_add("EURUSD")

        # ทำการวิเคราะห์...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] มี {len(dom_data.mql_book_infos)} ระดับ")

        # ยกเลิกการสมัครรับข้อมูลเมื่อใช้งานเสร็จ
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] ยกเลิกการสมัคร DOM แล้ว")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# ขั้นตอนการทำงาน DOM แบบครบวงจร
async def dom_workflow():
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
        # 1. สมัครรับข้อมูล DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] สมัครรับข้อมูล DOM ของ {symbol} ไม่สำเร็จ")
            return

        print(f"[1] สมัครรับข้อมูล DOM ของ {symbol} แล้ว")

        # 2. ติดตาม DOM เป็นเวลา 10 วินาที
        print(f"[2] กำลังติดตาม DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # คำนวณสภาพคล่อง
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] จำนวนระดับ: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. ยกเลิกการสมัครรับข้อมูล
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] ยกเลิกการสมัคร DOM สำเร็จ")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# วิเคราะห์ Spread ระหว่าง Bid/Ask
async def analyze_spread():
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

        # สมัครรับข้อมูลแล้วดึง DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # แยกคำสั่งซื้อและขาย
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Bid ที่ดีที่สุด: {best_bid.price:.5f}")
            print(f"  Ask ที่ดีที่สุด: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # คืน resource
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# ติดตามหลาย Symbol
async def monitor_multiple_symbols():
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
        # สมัครรับข้อมูลทุก Symbol
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # ติดตามทุก Symbol
        print("\n[MONITORING] กำลังติดตาม DOM ของทุก Symbol:")

        for _ in range(5):  # ติดตาม 5 รอบ
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} จำนวนระดับ: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # ยกเลิกการสมัครรับข้อมูลทุก Symbol
        print("\n[RELEASING] กำลังยกเลิกการสมัครรับข้อมูลทั้งหมด...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# ตัวจัดการบริบทสำหรับคืน resource อัตโนมัติ
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """ตัวจัดการบริบทสำหรับยกเลิกการสมัคร DOM โดยอัตโนมัติ"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)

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
        # ระบบจะยกเลิกการสมัคร DOM ให้อัตโนมัติเมื่อออกจากบริบท
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] มี {len(dom_data.mql_book_infos)} ระดับ")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# หาระดับสภาพคล่องที่สำคัญ
async def find_key_levels():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # หาระดับที่มีปริมาณสูงสุด 5 อันดับ
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[ระดับสำคัญ] {symbol} - 5 ระดับที่มีปริมาณสูงสุด:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # คืน resource
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 ดูเพิ่มเติม

* **Symbol:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - เพิ่ม Symbol ใน Market Watch ก่อนสมัครรับข้อมูล
* **ราคา:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - ดึงราคา tick ปัจจุบัน
* **Streaming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - สตรีม tick แบบเรียลไทม์
