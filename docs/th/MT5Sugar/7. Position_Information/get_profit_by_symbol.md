# ดึงกำไรตาม Symbol (`get_profit_by_symbol`)

> **เมธอด Sugar:** คืนกำไร/ขาดทุนลอยตัวรวมของ Symbol ที่ระบุ

**ข้อมูล API:**

* **เมธอด:** `sugar.get_profit_by_symbol(symbol)`
* **ค่าที่คืน:** ค่า P&L ลอยตัวรวมของ symbol ในรูปแบบ float
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ใช่ | - | Symbol ที่ใช้เทรด (เช่น "EURUSD") |

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `float` | P&L ลอยตัวรวมของ Symbol ในสกุลเงินบัญชี (ค่าบวก = กำไร, ค่าลบ = ขาดทุน) |

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- รวมกำไร/ขาดทุนของ Position ทั้งหมดใน Symbol ที่ระบุ
- คืน P&L ลอยตัวรวมของ Symbol นั้น
- คืนค่า 0.0 หากไม่มี Position ของ Symbol นี้
- คำนวณเป็นสกุลเงินของบัญชี

**พฤติกรรมหลัก:**

- การจับคู่ชื่อ Symbol แยกตัวพิมพ์เล็กและใหญ่
- รวมทั้ง Position BUY และ SELL
- คืนค่า 0.0 หากไม่มี Position ที่ตรงกัน
- นับเฉพาะ P&L ลอยตัวที่ยังไม่เกิดขึ้นจริง

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_profit_by_symbol()
    ↓ เรียกใช้
MT5Service.get_opened_orders(sort_mode=0)
    ↓ กรองตาม symbol
    ↓ รวมค่า pos.profit ของรายการที่ pos.symbol ตรงกับ symbol
    ↓ ส่งคืนผลรวม
```

**ลำดับการเรียก:**

1. Sugar เรียก Service.get_opened_orders()
2. Sugar กรอง position_infos ตาม Symbol
3. รวมค่า pos.profit ของ Position ที่ตรงกัน
4. คืนผลรวม (เป็น 0.0 หากไม่มีรายการที่ตรงกัน)

**ไฟล์ที่เกี่ยวข้อง:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## ควรใช้เมื่อใด

**ใช้ `get_profit_by_symbol()` เมื่อ:**

- ต้องการติดตามผลการเทรดแยกตาม Symbol
- ต้องการจัดการความเสี่ยงตาม Symbol
- ต้องการเปรียบเทียบกำไรระหว่าง Symbol
- กำลังใช้กลยุทธ์ที่เน้น Symbol ใด Symbol หนึ่ง

**ไม่ควรใช้เมื่อ:**

- ต้องการกำไรรวมของทุก Symbol (ใช้ `get_total_profit()`)
- ต้องการกำไรของ Position ที่ระบุ (ใช้ position.profit)
- ต้องการกำไรที่เกิดขึ้นจริงแล้ว (ใช้เมธอด history)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ตรวจ P&L ของ Symbol เบื้องต้น

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ดึงกำไรของ EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"กำไร EURUSD: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"ขาดทุน EURUSD: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD คุ้มทุนหรือไม่มี Position")
```

### ตัวอย่างที่ 2: เปรียบเทียบผลการเทรดของ Symbol

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("ผลการเทรดแยกตาม Symbol:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "profit" if profit > 0 else "loss"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: ไม่มี Position")
```

### ตัวอย่างที่ 3: Stop Loss แยกตาม Symbol

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # ปิด EURUSD หากขาดทุนเกิน $50

    # เปิด Position EURUSD
    await sugar.buy_market(symbol, volume=0.1)

    print(f"กำลังติดตาม {symbol} โดยจำกัดขาดทุนสูงสุดที่ ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"P&L ของ {symbol}: ${profit:.2f}")

        if profit <= max_loss:
            print(f"ถึงขีดจำกัดขาดทุนแล้ว กำลังปิด Position {symbol} ทั้งหมด")

            # ปิด Position ของ Symbol ทั้งหมด
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"ปิด Position {closed} แล้ว {symbol} รายการ")
            break

        await asyncio.sleep(5)
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ชื่อ Symbol แยกตัวพิมพ์เล็กและใหญ่**
```python
# ข้อผิดพลาด: ตัวพิมพ์เล็กและใหญ่ของ Symbol มีผล
profit = await sugar.get_profit_by_symbol("eurusd")
# คืนค่า 0.0 หาก Symbol ของ Position เป็น "EURUSD"
```

**วิธีแก้:** ใช้ชื่อ Symbol ตัวพิมพ์ใหญ่
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**ปัญหาที่ 2: คาดว่าจะได้ None แทน 0**
```python
# คืนค่า 0.0 หากไม่มี Position ไม่ใช่ None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 จะถือเป็น False ในเงื่อนไข
    print("มีกำไร/ขาดทุน")
```

**วิธีแก้:** เปรียบเทียบค่าโดยตรง
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"P&L ของ EURUSD: ${profit:.2f}")
else:
    print("EURUSD ไม่มี P&L หรือไม่มี Position")
```

**ปัญหาที่ 3: ไม่ตรวจสอบว่ามี Position หรือไม่**
```python
# ดึงกำไรของ Symbol ที่ไม่มี Position
profit = await sugar.get_profit_by_symbol("XAUUSD")
# คืนค่า 0.0 จึงแยกไม่ออกระหว่างกรณีต่อไปนี้:
# 1. ไม่มี Position
# 2. Position อยู่ที่จุดคุ้มทุน
```

**วิธีแก้:** ตรวจสอบจำนวน Position ก่อน
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} Position: ${profit:.2f}")
else:
    print("ไม่มี Position XAUUSD")
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: หา Symbol ที่ทำผลงานดีที่สุด/แย่ที่สุด**
```python
# ดึง Symbol ที่มีการเทรดทั้งหมด
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# ค้นหา Symbol ที่ทำผลงานดีที่สุด
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"ดีที่สุด: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"แย่ที่สุด: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**เคล็ดลับที่ 2: ดูความเสี่ยงของ Symbol ร่วมกับ P&L**
```python
async def symbol_exposure(sugar, symbol):
    """ดึงข้อมูล exposure ของ Symbol อย่างครบถ้วน"""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# วิธีใช้งาน
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} Position, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**เคล็ดลับที่ 3: ปิด Position ของ Symbol หากขาดทุน**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """ปิด position ของ Symbol ที่ขาดทุนเกิน threshold"""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"ปิด Position {closed} แล้ว {symbol} รายการ (loss: ${profit:.2f})")
```

---

## 📚 ดูเพิ่มเติม

- [get_total_profit](get_total_profit.md) — กำไรรวมของทุก Symbol
- [get_positions_by_symbol](get_positions_by_symbol.md) — ดึง Position ตาม Symbol
- [count_open_positions](count_open_positions.md) — นับจำนวนแยกตาม Symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — ปิด position ทั้งหมดของ symbol
