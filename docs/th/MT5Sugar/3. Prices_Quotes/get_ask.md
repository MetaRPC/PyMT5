# ดึงราคา ASK (`get_ask`)

> **เมธอด Sugar:** คืนราคา ASK ปัจจุบันของ Symbol ที่ระบุ

**ข้อมูล API:**

* **เมธอด:** `sugar.get_ask(symbol)`
* **ค่าที่คืน:** ราคา ASK ชนิด `float`
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ ข้อมูลขาเข้าและขาออก

| ข้อมูลขาเข้า | ชนิด | คำอธิบาย |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Symbol ที่ใช้เทรด (เช่น "EURUSD") หากไม่ระบุ (หรือเป็น `None`) จะใช้ `default_symbol` |

| ข้อมูลขาออก | ชนิด | คำอธิบาย |
|--------|------|-------------|
| `ask` | `float` | ราคา ASK ปัจจุบัน |

---

## 🏛️ ข้อมูลสำคัญ

* **คืออะไร:** ราคา ASK คือราคาที่ใช้ BUY (เปิด Long หรือปิด Short)
* **ทำไมจึงต้องใช้:** ใช้เปิด Position Long ปิด Position Short และตรวจสอบราคาที่ส่งคำสั่ง
* **จำไว้ว่า:** ASK > BID เสมอ (ผู้เทรดเป็นผู้จ่าย Spread)

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_ask(symbol)
    ↓ เรียกใช้
MT5Service.get_symbol_tick(symbol)
    ↓ เรียกใช้
MT5Account.symbol_info_tick(symbol)
    ↓ ส่งผ่าน gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ ไปยัง MT5 Terminal
```

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## ควรใช้เมื่อใด

**เปิด Position Long** — ซื้อที่ราคา ASK

**ปิด Position Short** — ใช้ ASK เป็นราคาออก

**คำนวณต้นทุนเข้า** — ASK + Spread

**ติดตาม Spread** — คำนวณ ASK - BID

**ตรวจสอบ Order** — ยืนยันว่าราคาเหมาะสม

---

## 🔗 ตัวอย่างการใช้งาน

### 1) เปิด Position Long ที่ราคา ASK ปัจจุบัน

```python
ask = await sugar.get_ask("EURUSD")
print(f"เปิด Position Long ที่ ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Position จะเปิดที่ราคา ASK
```

---

### 2) คำนวณต้นทุนเข้า Position รวม Spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"ต้นทุน: ASK + Spread = {ask:.5f}")
```

---

### 3) รอราคา ASK ที่เหมาะสม

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"ราคา ASK เหมาะสม: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## เมธอดที่เกี่ยวข้อง

**เมธอดด้านราคา:**

* `get_bid()` - ราคา BID (ราคาขาย)
* `get_spread()` - Spread ในหน่วย points
* `get_price_info()` - ข้อมูลราคาครบถ้วน
* `wait_for_price()` — รอรับการอัปเดตราคา

**ความสัมพันธ์ของราคา:**
```python
# ASK คือราคาที่ใช้ BUY
ask = await sugar.get_ask("EURUSD")

# BID คือราคาที่ใช้ SELL
bid = await sugar.get_bid("EURUSD")

# เป็นจริงเสมอ:
assert ask > bid
```

---

## ปัญหาที่พบบ่อย

### 1) ใช้ ASK ทั้งที่ต้องใช้ BID

```python
# ผิด: ใช้ ASK เพื่อปิด Position Long
ask = await sugar.get_ask("EURUSD")
# ปิด Position Long ที่ BID ไม่ใช่ ASK

# ถูกต้อง: ปิด Position Long ที่ BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) ลืมคิดต้นทุน Spread

```python
# ผิด: ไม่คิดต้นทุน Spread
ask = await sugar.get_ask("EURUSD")
# ราคาต้องขยับอย่างน้อยเท่ากับ Spread จึงจะคุ้มทุน

# ถูกต้อง: นำ Spread มาคิดด้วย
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"ต้องขยับอีก {spread_pips:.1f}  pips จึงจะคุ้มทุน")
```

---

## เคล็ดลับ

1. **ใช้ ASK เพื่อเปิด Long** — ซื้อที่ราคา ASK

2. **ใช้ ASK เพื่อปิด Short** — ปิด Short ที่ราคา ASK

3. **สูงกว่า BID เสมอ** — ASK = BID + Spread

4. **Spread เป็นต้นทุน** — ราคาต้องขยับพ้นต้นทุน Spread จึงจะมีกำไร

5. **ใช้ get_price_info()** — ดึง BID และ ASK พร้อมกัน

---

## 📚 ดูเพิ่มเติม

- [get_bid](get_bid.md) — ดึงราคา BID
- [get_spread](get_spread.md) — ดึง Spread ระหว่าง Bid กับ Ask
- [get_price_info](get_price_info.md) — ดึง BID, ASK และ Spread พร้อมกัน
