# ดึงข้อมูล Market Depth

> **Request:** ดึงข้อมูล Depth of Market (สมุดคำสั่ง) ปัจจุบันของ Symbol ที่สมัครรับข้อมูลไว้

**ข้อมูล API:**

* **Python API:** `MT5Account.market_book_get(...)` (กำหนดไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.MarketInfo`
* **นิยาม Proto:** `MarketBookGet` (ระบุไว้ใน `mt5-term-api-market-info.proto`)
* **Enum ที่ใช้ในเมธอดนี้:** 1 enum มี 4 constant (ใช้ในข้อมูลขาออก 1 รายการ)

### RPC

* **บริการ:** `mt5_term_api.MarketInfo`
* **เมธอด:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        ดึงข้อมูล Depth of Market (DOM) ปัจจุบันของ Symbol

        ส่งคืน:
            MarketBookGetData: รายการระดับราคาใน DOM ของ Symbol
        """
```

**ข้อความ request:**

```protobuf
MarketBookGetRequest {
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

เมธอดจะส่งคืนออบเจ็กต์ `MarketBookGetData`

**ฟิลด์ของ `MarketBookGetData`:**

| ฟิลด์                  | ประเภท                     | คำอธิบาย                          |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | รายการระดับราคาในสมุดคำสั่ง           |

**ฟิลด์ของ `MrpcMqlBookInfo`:**

| ฟิลด์                  | ประเภท      | คำอธิบาย                          |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | ประเภทคำสั่ง (enum)                   |
| `price`                | `double`  | ระดับราคา                          |
| `volume`               | `int64`   | ปริมาณในหน่วย lot (ฟิลด์เดิม)              |
| `volume_real`          | `double`  | ปริมาณจริงในหน่วย lot                  |

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

### `BookType`

ใช้ใน `MrpcMqlBookInfo` เพื่อระบุประเภทระดับราคาในสมุดคำสั่ง

| ชื่อ Constant           | ค่า | คำอธิบาย                          |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | คำสั่งฝั่งขาย                           |
| `BOOK_TYPE_BUY`         | 1     | คำสั่งฝั่งซื้อ                            |
| `BOOK_TYPE_SELL_MARKET` | 2     | คำสั่งฝั่งขาย ที่ราคาตลาด           |
| `BOOK_TYPE_BUY_MARKET`  | 3     | คำสั่งฝั่งซื้อ ที่ราคาตลาด            |

**ตัวอย่างการใช้งาน:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# เข้าถึงค่า enum
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 สรุปสั้น ๆ

* **คืออะไร:** ดึงข้อมูลตลาด Level 2 (สมุดคำสั่ง) ปัจจุบันของ Symbol
* **ใช้ทำไม:** วิเคราะห์ความลึกของตลาด สภาพคล่องฝั่ง Bid/Ask และกระแสคำสั่งซื้อขาย
* **ต้องสมัครรับข้อมูลก่อน:** ต้องเรียก `market_book_add` ก่อน

---

## 🎯 วัตถุประสงค์

ใช้เมธอดนี้เพื่อ:

* ดึง snapshot DOM ปัจจุบัน
* วิเคราะห์ระดับสภาพคล่องฝั่ง Bid/Ask
* ติดตามความลึกของสมุดคำสั่ง
* ระบุโซนแนวรับและแนวต้าน
* คำนวณปริมาณซื้อขายในแต่ละระดับราคา
* ตรวจจับคำสั่งขนาดใหญ่ (iceberg)
* วิเคราะห์โครงสร้างย่อยของตลาด

---

## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**[MarketBookGet - วิธีการทำงาน](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 หมายเหตุและคำแนะนำ

* **เชื่อมต่อใหม่อัตโนมัติ:** เมธอดของ `MT5Account` มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว และเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` โดยอัตโนมัติ
* **ต้องสมัครรับข้อมูลก่อน:** ต้องเรียก `market_book_add` ก่อนใช้เมธอดนี้
* **ไม่มีข้อมูล:** เมธอดจะคืนรายการว่างเมื่อไม่มีข้อมูล DOM
* **การรองรับจาก Broker:** Broker บางรายอาจไม่ให้บริการข้อมูล DOM
* **Snapshot ปัจจุบัน:** เมธอดจะคืนสถานะ ณ เวลาที่เรียก
* **ฟิลด์ปริมาณ:** ใช้ `volume_real` (double) แทน `volume` (int64)
* **ระดับราคา:** เรียงตามราคา โดย Bid/Ask ที่ดีที่สุดอยู่ก่อน

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดึงข้อมูล DOM ปัจจุบัน

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # สมัครรับข้อมูล DOM ก่อน
        await account.market_book_add("EURUSD")

        # ดึงข้อมูล DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] ข้อมูลความลึกของตลาด EURUSD:")
        print(f"จำนวนระดับทั้งหมด: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Type':<10} {'ราคา':<15} {'ปริมาณ':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # แสดง 10 ระดับแรก
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) วิเคราะห์ Spread ระหว่าง Bid/Ask

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

        if not dom_data.mql_book_infos:
            print(f"[WARNING] ไม่มีข้อมูล DOM ของ {symbol}")
            return

        # แยกคำสั่งซื้อและขาย
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[วิเคราะห์ SPREAD] {symbol}")
            print(f"  Bid ที่ดีที่สุด: {best_bid.price:.5f} (ปริมาณ: {best_bid.volume_real:.2f})")
            print(f"  Ask ที่ดีที่สุด: {best_ask.price:.5f} (ปริมาณ: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pip)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) คำนวณสภาพคล่องรวม

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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

        # คำนวณปริมาณรวมแยกตามฝั่ง
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[สภาพคล่อง] {symbol}")
        print(f"  จำนวนระดับ DOM ทั้งหมด: {len(dom_data.mql_book_infos)}")
        print(f"  ปริมาณฝั่ง BUY: {buy_volume:.2f} lot")
        print(f"  ปริมาณฝั่ง SELL: {sell_volume:.2f} lot")
        print(f"  ปริมาณรวม: {total_volume:.2f} lot")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] สภาพคล่องฝั่ง BUY สูง")
            elif sell_percent > 60:
                print("  [SIGNAL] สภาพคล่องฝั่ง SELL สูง")
            else:
                print("  [SIGNAL] สภาพคล่องสมดุล")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) หาแนวรับและแนวต้าน

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[ระดับสำคัญ] {symbol} - ระดับที่มีปริมาณสูงสุด:\n")
        print(f"{'Rank':<6} {'Type':<10} {'ราคา':<15} {'ปริมาณ':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] กลุ่มปริมาณขนาดใหญ่อาจทำหน้าที่เป็นแนวรับหรือแนวต้าน")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) ติดตามความไม่สมดุลของ DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """ติดตามความไม่สมดุลของ DOM ตามระยะเวลาที่กำหนด"""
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
        print(f"[MONITORING] กำลังติดตามความไม่สมดุลของ DOM {symbol} เป็นเวลา {duration} วินาที\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # คำนวณความไม่สมดุล
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # ล้างหน้าจอ
                print("\033[2J\033[H")

                print(f"=== ความไม่สมดุลของ DOM {symbol} ===\n")
                print(f"ปริมาณ BUY:  {buy_volume:>8.2f} lot")
                print(f"ปริมาณ SELL: {sell_volume:>8.2f} lot")
                print(f"\nความไม่สมดุล: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] แรงซื้อ BUY สูง")
                elif imbalance < -20:
                    print("\n[SIGNAL] แรงขาย SELL สูง")
                else:
                    print("\n[SIGNAL] ตลาดสมดุล")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] สิ้นสุดการติดตามแล้ว")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) วิเคราะห์ Volume at Price (VAP)

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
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

        # จัดกลุ่มปริมาณตามช่วงราคา (เช่น ช่วงละ 5 pip)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # ปัดราคาไปยังช่วงที่ใกล้ที่สุด
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # เรียงตามราคา
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[ปริมาณตามระดับราคา] {symbol} (ช่วงละ {pip_range} pip)\n")
        print(f"{'ช่วงราคา':<20} {'ปริมาณ':<15} {'แท่ง':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # แสดง 15 ช่วงราคาแรก
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 ดูเพิ่มเติม

* [MarketBookAdd](./market_book_add.md) - สมัครรับข้อมูลอัปเดต DOM
* [MarketBookRelease](./market_book_release.md) - ยกเลิกการสมัครรับข้อมูล DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - ดึงราคา tick ปัจจุบัน
