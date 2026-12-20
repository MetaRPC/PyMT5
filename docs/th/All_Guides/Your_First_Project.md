# โปรเจกต์แรกของคุณใน 10 นาที (Python)

> **เริ่มต้นแบบลงมือทำได้ทันที** — สร้างสคริปต์ PyMT5 ขนาดเล็กที่ทำงานครบขั้นตอน: เชื่อมต่อ อ่าน quote ส่งคำสั่งโดยคำนวณขนาดตามความเสี่ยง และสรุปรายงาน

---

## ขั้นที่ 0: ขอ API key

หากต้องการเชื่อมต่อ MetaRPC endpoints (`mt5.mrpc.pro:443`) ให้ขอ API key ก่อน:

1. สมัครใช้งานฟรีที่ [https://mrpc.pro/signup](https://mrpc.pro/signup)
2. สร้าง API token ใน dashboard ที่ [https://mrpc.pro/my](https://mrpc.pro/my)
3. เตรียม token ไว้ แล้วกำหนดผ่าน environment variable `MRPC_API_KEY` (หรือใส่ค่า `TRIAL` เพื่อทดลองใช้งานเบื้องต้นโดยยังไม่มี key)

กำหนดตัวแปรใน shell ก่อนรันสคริปต์:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

คุณต้องมีบัญชี **demo** ของ MT5 ด้วย (login / password / server เช่น `MetaQuotes-Demo`) ดูวิธีสร้างได้ที่ [MT5 สำหรับผู้เริ่มต้น](MT5_For_Beginners.md)

---

## ขั้นที่ 1: ตั้งค่าโปรเจกต์

SDK สามชั้น (`MT5Account` → `MT5Service` → `MT5Sugar`) มาพร้อมกับ repository อยู่แล้ว ให้ clone repository แล้วติดตั้ง low-level client:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

สร้างไฟล์ `main.py` ที่โฟลเดอร์รากของ repository ทุก call เป็น asynchronous ดังนั้นสคริปต์ทั้งหมดจะทำงานภายใน `asyncio.run(...)`

---

## ขั้นที่ 2: เชื่อมต่อ

PyMT5 จัดเป็น **สามชั้น** ที่เลือกใช้ร่วมกันได้อย่างอิสระ ได้แก่ `MT5Account` ระดับ low-level (gRPC ดิบ), `MT5Service` ระดับกลาง (typed objects) และ `MT5Sugar` ระดับ high-level (helper ที่เรียกใช้ได้ในบรรทัดเดียว) ตัวอย่างนี้ใช้ชั้น **Sugar** ที่เรียกใช้ง่าย และครอบอีกสองชั้นไว้:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # สร้าง client ระดับ low-level (ระบบสร้างและกำหนด session id ให้อัตโนมัติ)
    account = MT5Account(
        user=591129415,                  # MT5 login ของคุณ
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # ที่อยู่ gateway ของ MetaRPC
    )

    # ครอบด้วย Service + Sugar พร้อมกำหนด symbol เริ่มต้นให้ helper ทุกตัว
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # เชื่อมต่อโดยใช้ชื่อ broker/cluster (ใช้ credentials ด้านบน)
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("เชื่อมต่อแล้วหรือไม่?", sugar.is_connected())
```

> ไม่ต้องการใส่ secrets ไว้ในโค้ดใช่ไหม? อ่าน `user` / `password` จาก environment variables แล้วกำหนด API key ผ่าน `MRPC_API_KEY` (หรือใช้ `TRIAL` เพื่อทดลองอย่างรวดเร็วโดยไม่มี key) ดู [เริ่มต้นใช้งาน → API Key](GETTING_STARTED.md)

---

## ขั้นที่ 3: ดูข้อมูลตลาด

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  Bid {price.bid:.5f}  Ask {price.ask:.5f}  Spread {price.spread:.5f}")
```

`get_price_info()` คืนค่า `PriceInfo` ซึ่งมี `.bid`, `.ask`, `.spread` (Ask − Bid ในหน่วยราคา) และ `.time`

---

## ขั้นที่ 4: ส่งคำสั่งโดยคำนวณขนาดตามความเสี่ยง

ให้ SDK คำนวณขนาด position ให้ โดยเสี่ยง 1% ของ balance เมื่อใช้ stop ระยะ 20 pip และตั้งเป้าหมาย 40 pip:

```python
    # คำนวณขนาดคำสั่ง: เสี่ยง 1% ของ balance เมื่อใช้ stop ระยะ 20 pip
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # ตรวจสอบก่อนส่งคำสั่งไปยัง broker
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"ส่งคำสั่งไม่ได้: {reason}")

    # Market BUY โดยกำหนด SL/TP เป็นระยะ pip
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"เปิดรายการ #{ticket} ด้วยปริมาณ {lots} lots")
```

`can_open_position()` คืน tuple `(can_open, reason)` ส่วน `buy_market_with_pips()` คืน **position ticket**

---

## ขั้นที่ 5: จัดการและรายงานผล

```python
    print("จำนวน position ที่เปิดอยู่:", await sugar.count_open_positions())
    print("กำไร/ขาดทุนลอยตัว:", await sugar.get_total_profit())

    # ปิดรายการทั้งหมดที่เราเปิดไว้ในบัญชี demo
    await sugar.close_all_positions()

    # สรุปผลรายวันจากประวัติ position
    stats = await sugar.get_daily_stats()
    print(f"วันนี้: {stats.deals_count} deals, กำไรสุทธิ {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` คืนจำนวน position ที่ปิดแล้ว ส่วน `get_daily_stats()` คืน `DailyStats` ซึ่งมี `.deals_count`, `.profit`, `.volume`, `.commission` และ `.swap`

---

## ขั้นที่ 6: เรียกใช้งาน

```bash
python main.py
```

คุณควรเห็นสถานะการเชื่อมต่อ quote ล่าสุด ticket ที่เปิด และสรุปรายวัน ตัวอย่างเช่น:

```
เชื่อมต่อแล้วหรือไม่? True
EURUSD  Bid 1.08542  Ask 1.08559  Spread 0.00017
เปิดรายการ #123456789 ด้วยปริมาณ 0.5 lots
จำนวน position ที่เปิดอยู่: 1
กำไร/ขาดทุนลอยตัว: -0.17
วันนี้: 1 deals, กำไรสุทธิ -0.02
```

---

## 🚀 ไปต่อที่ไหนดี

ยินดีด้วย! คุณสร้าง flow ครบตั้งแต่เชื่อมต่อ → อ่าน quote → ส่งคำสั่ง → รายงานผลแล้ว ขั้นต่อไป:

- รับราคาสดผ่าน stream → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**
- สร้างลูปกลยุทธ์ → **[ภาพรวม Strategies](../Strategies/Strategies.Master.Overview.md)**
- ดู helper ทั้งหมด → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 methods + 7 properties)
- ดู API ของ terminal ทั้งหมด → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 methods)
