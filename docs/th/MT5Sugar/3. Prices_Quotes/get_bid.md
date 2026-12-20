# ดึงราคา BID (`get_bid`)

> **เมธอด Sugar:** คืนราคา BID ปัจจุบันของ Symbol ที่ระบุ

**ข้อมูล API:**

* **เมธอด:** `sugar.get_bid(symbol)`
* **ค่าที่คืน:** ราคา BID ชนิด `float`
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ ข้อมูลขาเข้าและขาออก

| ข้อมูลขาเข้า | ชนิด | คำอธิบาย |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Symbol ที่ใช้เทรด (เช่น "EURUSD") หากไม่ระบุ (หรือเป็น `None`) จะใช้ `default_symbol` |

| ข้อมูลขาออก | ชนิด | คำอธิบาย |
|--------|------|-------------|
| `bid` | `float` | ราคา BID ปัจจุบัน |

---

## 🏛️ ข้อมูลสำคัญ

* **คืออะไร:** ราคา BID คือราคาที่ใช้ SELL (ปิด Long หรือเปิด Short)
* **ทำไมจึงต้องใช้:** ใช้ตรวจสอบราคาตลาดปัจจุบันและคำนวณจุดเข้า/ออก
* **จำไว้ว่า:** BID < ASK เสมอ (Spread = ASK - BID)

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_bid(symbol)
    ↓ เรียกใช้
MT5Service.get_symbol_tick(symbol)
    ↓ เรียกใช้
MT5Account.symbol_info_tick(symbol)
    ↓ ส่งผ่าน gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ ไปยัง MT5 Terminal
```

**ขั้นตอนการทำงาน:**

1. **ชั้น Sugar:** ตรวจสอบ Symbol แล้วดึงฟิลด์ bid จาก Tick
2. **ชั้น Service:** คืน dataclass SymbolTick
3. **ชั้น Account:** เรียก gRPC เพื่อดึง Tick ล่าสุด
4. **ผลลัพธ์:** ราคา BID ปัจจุบัน

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## ควรใช้เมื่อใด

**ปิด Position Long** — ขายที่ราคา BID

**เปิด Position Short** — ใช้ BID เป็นราคาเข้า

**ติดตามราคา** — ดูราคาตลาดปัจจุบัน

**คำนวณ Spread** — เปรียบเทียบ BID กับ ASK

**ตรวจสอบ Order** — เช็กราคาว่าเหมาะสมหรือไม่

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดึงราคา BID ปัจจุบัน

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Output: EURUSD BID: 1.08530
```

---

### 2) ตรวจสอบราคาก่อนปิด Position Long

```python
# มี Position Long ที่ราคา 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"ถึงราคาเป้าหมายแล้ว! กำไร: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"กำลังรอ... กำไรปัจจุบัน: {profit_pips:.1f} pips")
```

---

### 3) คำนวณ Spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # แปลงเป็น pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## เมธอดที่เกี่ยวข้อง

**เมธอดด้านราคา:**

* `get_ask()` - ราคา ASK (ราคาซื้อ)
* `get_spread()` - Spread ในหน่วย points
* `get_price_info()` - ข้อมูลราคาครบถ้วน (BID, ASK, Spread และเวลา)
* `wait_for_price()` — รอรับการอัปเดตราคา

**เปรียบเทียบ BID กับ ASK:**

```python
# BID คือราคาที่ใช้ SELL (close long, open short)
bid = await sugar.get_bid("EURUSD")

# ASK คือราคาที่ใช้ BUY (open long, close short)
ask = await sugar.get_ask("EURUSD")

# Spread เป็นต้นทุนที่โบรกเกอร์เรียกเก็บ
spread = ask - bid
```

---

## ปัญหาที่พบบ่อย

### 1) ใช้ BID ทั้งที่ต้องใช้ ASK

```python
# ผิด: ใช้ BID เพื่อเปิด Position Long
bid = await sugar.get_bid("EURUSD")
# เปิด Position Long ที่ ASK ไม่ใช่ BID

# ถูกต้อง: ใช้ ASK เพื่อเปิด Long
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) ไม่ได้ระบุ Symbol

```python
# ผิด: ยังไม่ได้ตั้ง Symbol เริ่มต้น
sugar = MT5Sugar(service)  # ไม่มี default_symbol
bid = await sugar.get_bid()  # ValueError!

# ถูกต้อง: ระบุ Symbol หรือตั้งค่าเริ่มต้น
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # ใช้ได้
# หรือ
bid = await sugar.get_bid("EURUSD")  # ใช้ได้เสมอ
```

---

## เคล็ดลับ

1. **ใช้ BID เพื่อปิด Long** — ขายที่ราคา BID

2. **ใช้ BID เพื่อเปิด Short** — เปิด Short ที่ราคา BID

3. **ต่ำกว่า ASK เสมอ** — BID + Spread = ASK

4. **ใช้ get_price_info()** — ดึง BID, ASK และ Spread พร้อมกัน

5. **อัปเดตตามเวลาจริง** — ราคาเปลี่ยนแปลงทุก Tick

---

## 📚 ดูเพิ่มเติม

- [get_ask](get_ask.md) — ดึงราคา ASK
- [get_spread](get_spread.md) — ดึง Spread ระหว่าง Bid กับ Ask
- [get_price_info](get_price_info.md) — ดึง BID, ASK และ Spread พร้อมกัน
