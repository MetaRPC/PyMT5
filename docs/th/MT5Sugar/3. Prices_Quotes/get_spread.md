# ดึงค่า Spread (`get_spread`)

> **เมธอด Sugar:** คืนค่า Spread ปัจจุบัน (ASK - BID) ในหน่วยราคา

**ข้อมูล API:**

* **เมธอด:** `sugar.get_spread(symbol)`
* **ค่าที่คืน:** Spread ชนิด `float` (หน่วยเป็นราคา ไม่ใช่ pip)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ ข้อมูลขาเข้าและขาออก

| ข้อมูลขาเข้า | ชนิด | คำอธิบาย |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Symbol ที่ใช้เทรด (เช่น "EURUSD") หากไม่ระบุ (หรือเป็น `None`) จะใช้ `default_symbol` |

| ข้อมูลขาออก | ชนิด | คำอธิบาย |
|--------|------|-------------|
| `spread` | `float` | ค่า spread ปัจจุบัน (ASK - BID) ในหน่วยราคา |

---

## 🏛️ ข้อมูลสำคัญ

* **คืออะไร:** Spread = ASK - BID ซึ่งเป็นต้นทุนที่เกิดขึ้นในการเทรดแต่ละครั้ง
* **ทำไมจึงต้องใช้:** ใช้ประเมินต้นทุนการเทรดและเลือกช่วงที่ Spread ต่ำ
* **สูตร:** Spread (pips) = (ASK - BID) × 10000 (สำหรับ EURUSD)

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_spread(symbol)
    ↓ เรียกใช้
MT5Service.get_symbol_tick(symbol)
    ↓ เรียกใช้
MT5Account.symbol_info_tick(symbol)
    ↓ ส่งผ่าน gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ ไปยัง MT5 Terminal
```

**การคำนวณ:** ชั้น Sugar คำนวณ `tick.ask - tick.bid`

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## ควรใช้เมื่อใด

**วิเคราะห์ต้นทุน** — ทำความเข้าใจค่าใช้จ่ายในการเทรด

**เลือกเวลาเทรด** — เลือกช่วงที่ Spread ต่ำ

**เปรียบเทียบโบรกเกอร์** — เปรียบเทียบต้นทุนการส่งคำสั่ง

**Scalping** — สำคัญต่อกลยุทธ์ระยะสั้น

**คำนวณความเสี่ยง** — นำ Spread มาคิดรวมใน P/L

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ตรวจสอบ Spread ปัจจุบัน

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # แปลงเป็น pips

print(f"Spread ของ EURUSD: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Output: Spread (pips): 1.2
```

---

### 2) รอให้ Spread ต่ำก่อนเทรด

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Spread อยู่ในเกณฑ์ดี: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread สูงเกินไป: {spread_pips:.1f} pips - กำลังรอ")
```

---

### 3) คำนวณราคาคุ้มทุน

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# หลังซื้อที่ ASK ราคาต้องเพิ่มขึ้นเท่ากับ Spread จึงจะคุ้มทุน
breakeven = ask + spread

print(f"ราคาเข้า (ASK):  {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"ราคาคุ้มทุน:   {breakeven:.5f}")
print(f"ราคาต้องขยับ:    {spread * 10000:.1f} pips เพื่อให้ราคาเริ่มมีกำไร")
```

---

## เมธอดที่เกี่ยวข้อง

**เมธอดด้านราคา:**

* `get_bid()` - ราคา BID
* `get_ask()` - ราคา ASK
* `get_price_info()` - ข้อมูลราคาครบถ้วน รวมค่า Spread
* `get_symbol_info()` - พารามิเตอร์ของ Symbol ซึ่งโดยทั่วไปมีค่า Spread ด้วย

**การคำนวณด้วยตนเอง:**

```python
# เมธอดคำนวณค่านี้ให้อัตโนมัติ:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# หรือเรียก get_spread() โดยตรง:
spread = await sugar.get_spread("EURUSD")
```

---

## ปัญหาที่พบบ่อย

### 1) สับสนระหว่างหน่วยราคากับ pips

```python
# ผิด: Spread อยู่ในหน่วยราคา ไม่ใช่ pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # ผิด! จะแสดง 0.00012 แทนที่จะเป็น 1.2

# ถูกต้อง: แปลงเป็น pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) ไม่รวม Spread ในการคำนวณกำไร

```python
# ผิด: ไม่คิด Spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # ไม่รวม Spread!

# ถูกต้อง: คิดรวม Spread ไว้แล้ว
# เมื่อซื้อที่ ASK และขายที่ BID จะมีต้นทุน Spread โดยอัตโนมัติ
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # รวมต้นทุน Spread
```

---

## เคล็ดลับ

1. **เปลี่ยนแปลงตามเวลา** — Spread มักกว้างขึ้นเมื่อสภาพคล่องต่ำ เช่น ช่วงข่าวหรือช่วงเปิด/ปิดตลาด

2. **ยิ่งต่ำยิ่งดี** — Spread ของ EURUSD โดยทั่วไปอยู่ที่ 0.5–2 pips

3. **ต้นทุนแฝง** — ต้องจ่าย Spread ในทุกการเทรด ทั้งตอนเข้าและออก

4. **อุปสรรคของ Scalping** — Spread สูงทำให้การเทรดระยะสั้นไม่คุ้มค่า

5. **ใช้ get_price_info()** — ดึง BID, ASK และ Spread ได้ด้วยการเรียกครั้งเดียว

---

## 📚 ดูเพิ่มเติม

- [get_bid](get_bid.md) — ดึงราคา BID
- [get_ask](get_ask.md) — ดึงราคา ASK
- [get_price_info](get_price_info.md) — ดึง BID, ASK และ Spread พร้อมกัน
