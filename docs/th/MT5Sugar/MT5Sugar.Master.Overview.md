# MT5Sugar - ภาพรวมหลัก

> เมธอดระดับสูงที่ช่วยให้เขียนระบบซื้อขายอัตโนมัติบน MetaTrader 5 ด้วย Python ได้สะดวกขึ้น

**MT5Sugar** ห่อหุ้ม instance ของ `MT5Service` (ใช้ composition ไม่ใช่ inheritance) และเพิ่มเมธอดที่ช่วยให้ทำงานสะดวกขึ้น ได้แก่:

- คำนวณขนาด position ตามความเสี่ยง (กำหนดความเสี่ยงเป็นเปอร์เซ็นต์ และระบุ SL/TP เป็น pips)
- ปรับ volume และราคาให้อยู่ในรูปแบบที่ถูกต้องโดยอัตโนมัติ
- ทำงานกับหลายรายการพร้อมกัน (ปิด position ทั้งหมด จัดการหลายการซื้อขาย)
- วิเคราะห์ประวัติการซื้อขายและสถิติ
- ตรวจสอบคำสั่งและ margin ก่อนซื้อขาย
- ติดตาม P/L และ position แบบเรียลไทม์
- จัดการการเชื่อมต่อได้ง่ายขึ้น

---

## เมนูแยกตามหมวดหมู่

### 🔌 [01] การเชื่อมต่อ

**เชื่อมต่อกับ MT5 terminal และตรวจสอบสถานะการเชื่อมต่อ**

| เมธอด | คำอธิบาย | เอกสาร |
|--------|-------------|---------------|
| `quick_connect()` | เชื่อมต่อโดยใช้ชื่อ cluster (แนะนำ) | [เอกสาร](1.%20Connection/quick_connect.md) |
| `is_connected()` | ตรวจสอบว่าเชื่อมต่อกับ MT5 อยู่หรือไม่ | [เอกสาร](1.%20Connection/is_connected.md) |
| `ping()` | ตรวจสอบว่าการเชื่อมต่อยังทำงานอยู่ | [เอกสาร](1.%20Connection/ping.md) |

---

### 💰 [02] คุณสมบัติบัญชี

**เข้าถึง balance ของบัญชีและข้อมูล margin ได้อย่างรวดเร็ว**

| เมธอด | คำอธิบาย | เอกสาร |
|--------|-------------|---------------|
| `get_balance()` | balance ของบัญชี (รวมเฉพาะกำไรที่เกิดขึ้นแล้ว) | [เอกสาร](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | equity ปัจจุบัน (balance + floating P/L) | [เอกสาร](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | margin ที่ใช้อยู่ในขณะนี้ | [เอกสาร](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | margin ที่พร้อมใช้สำหรับเปิด position ใหม่ | [เอกสาร](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | ระดับ margin เป็นเปอร์เซ็นต์ (Equity / Margin x 100) | [เอกสาร](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | กำไร/ขาดทุนลอยตัวรวมจาก position ที่เปิดอยู่ทั้งหมด | [เอกสาร](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | ข้อมูลบัญชีครบชุดจากการเรียกเพียงครั้งเดียว | [เอกสาร](2.%20Account_Properties/get_account_info.md) |

**รูปแบบการใช้ property:**

- `balance` -- property แบบ async ให้ผลเหมือนเรียก `get_balance()` | [เอกสาร](2.%20Account_Properties/balance_property.md)

**โครงสร้างข้อมูล:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] ราคาและข้อมูลราคา

**จัดการราคาตลาดปัจจุบัน**

| เมธอด | คำอธิบาย | เอกสาร |
|--------|-------------|---------------|
| `get_bid()` | ราคา BID ปัจจุบันของ symbol | [เอกสาร](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | ราคา ASK ปัจจุบันของ symbol | [เอกสาร](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | spread ปัจจุบัน (ASK - BID) หน่วยเป็นราคา | [เอกสาร](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | ข้อมูลราคาครบชุด (bid, ask, spread, time) | [เอกสาร](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | รอราคาที่ถูกต้องภายในเวลาที่กำหนด | [เอกสาร](3.%20Prices_Quotes/wait_for_price.md) |

**โครงสร้างข้อมูล:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] การซื้อขายแบบง่าย

**ส่ง market order และ pending order โดยไม่กำหนด SL/TP**

#### Market Order

| เมธอด | คำอธิบาย | เอกสาร |
|--------|-------------|---------------|
| `buy_market()` | ส่ง BUY ที่ราคา ASK ปัจจุบัน | [เอกสาร](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | ส่ง SELL ที่ราคา BID ปัจจุบัน | [เอกสาร](4.%20Simple_Trading/sell_market.md) |

#### Pending Order

| เมธอด | คำอธิบาย | เอกสาร |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- ซื้อที่ราคาต่ำกว่าราคาปัจจุบัน | [เอกสาร](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- ขายที่ราคาสูงกว่าราคาปัจจุบัน | [เอกสาร](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- ซื้อที่ราคาสูงกว่าราคาปัจจุบัน (breakout) | [เอกสาร](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- ขายที่ราคาต่ำกว่าราคาปัจจุบัน (breakdown) | [เอกสาร](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] การซื้อขายพร้อม SL/TP

**ส่งคำสั่งพร้อมกำหนด Stop Loss และ Take Profit ได้ในครั้งเดียว**

รองรับทั้งการระบุราคาโดยตรง และการระบุระยะเป็น pips ผ่านพารามิเตอร์ `sl_pips` / `tp_pips`

#### Market Order พร้อม SL/TP

| เมธอด | คำอธิบาย | เอกสาร |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | ส่ง BUY พร้อม SL/TP (ระบุเป็นราคาหรือ pips) | [เอกสาร](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | ส่ง SELL พร้อม SL/TP (ระบุเป็นราคาหรือ pips) | [เอกสาร](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Pending Order พร้อม SL/TP

| เมธอด | คำอธิบาย | เอกสาร |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit พร้อม SL/TP | [เอกสาร](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit พร้อม SL/TP | [เอกสาร](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**ตัวอย่าง:**
```python
# คำสั่ง BUY EURUSD: SL 50 pips, TP 100 pips (R:R 1:2)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] การจัดการ Position

**แก้ไขและปิด position ที่เปิดอยู่**

| เมธอด | คำอธิบาย | เอกสาร |
|--------|-------------|---------------|
| `close_position()` | ปิด position ที่ระบุด้วย ticket ทั้งรายการ | [เอกสาร](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | ปิด position บางส่วนตาม volume ที่ระบุ | [เอกสาร](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | ปิด position ที่เปิดอยู่ทั้งหมด (เลือกกรองตาม symbol ได้) | [เอกสาร](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | แก้ไข SL และ/หรือ TP (ส่ง None เพื่อคงค่าเดิม) | [เอกสาร](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | แก้ไขเฉพาะ Stop Loss | [เอกสาร](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | แก้ไขเฉพาะ Take Profit | [เอกสาร](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] ข้อมูล Position

**เรียกดูและวิเคราะห์ position ที่เปิดอยู่**

| เมธอด | คำอธิบาย | เอกสาร |
|--------|-------------|---------------|
| `get_open_positions()` | ดู position ที่เปิดอยู่ทั้งหมด | [เอกสาร](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | ดู position ตาม ticket (ส่งคืน None หากไม่พบ) | [เอกสาร](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | ดู position ทั้งหมดของ symbol ที่ระบุ | [เอกสาร](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | ตรวจสอบว่ามี position เปิดอยู่หรือไม่ (เลือกกรองตาม symbol ได้) | [เอกสาร](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | จำนวน position ที่เปิดอยู่ทั้งหมด | [เอกสาร](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | floating P/L รวมของ position ทั้งหมด | [เอกสาร](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | floating P/L ของ symbol ที่ระบุ | [เอกสาร](7.%20Position_Information/get_profit_by_symbol.md) |

**โครงสร้างข้อมูล:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] ประวัติและสถิติ

**เรียกดูประวัติการซื้อขายและวิเคราะห์ผลการดำเนินงาน**

| เมธอด | คำอธิบาย | เอกสาร |
|--------|-------------|---------------|
| `get_deals()` | position ที่ปิดแล้วในช่วงเวลาที่กำหนด | [เอกสาร](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | P/L ที่เกิดขึ้นจริงรวมในช่วงเวลาที่กำหนด | [เอกสาร](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | สถิติรายวันโดยละเอียด [เอกสาร](8.%20History_Statistics/get_daily_stats.md) |

**เมธอด wrapper ที่เรียกใช้ `get_deals()` ได้สะดวก:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (ตั้งแต่วันจันทร์จนถึงขณะนี้)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**เมธอด wrapper ที่เรียกใช้ `get_profit()` ได้สะดวก:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**โครงสร้างข้อมูล:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] ข้อมูล Symbol

**คุณสมบัติของ Symbol และเงื่อนไขการซื้อขาย**

| เมธอด | คำอธิบาย | เอกสาร |
|--------|-------------|---------------|
| `get_symbol_info()` | ดูพารามิเตอร์ทั้งหมดของ symbol ในการเรียกครั้งเดียว | [เอกสาร](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | แสดงรายชื่อ symbol ทั้งหมดที่โบรกเกอร์มีให้ใช้ | [เอกสาร](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | ตรวจสอบว่ามี symbol และพร้อมใช้งานหรือไม่ | [เอกสาร](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | ระยะ SL/TP ขั้นต่ำ หน่วยเป็น points | [เอกสาร](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | จำนวนหลักทศนิยมของราคา symbol | [เอกสาร](9.%20Symbol_Information/get_symbol_digits.md) |

**โครงสร้างข้อมูล:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] การบริหารความเสี่ยง

**การคำนวณขนาด position และ margin รวมถึงการตรวจสอบก่อนซื้อขาย**

| เมธอด | คำอธิบาย | เอกสาร |
|--------|-------------|---------------|
| `calculate_position_size()` | คำนวณขนาด lot ตามเปอร์เซ็นต์ความเสี่ยงโดยอัตโนมัติ | [เอกสาร](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | margin ที่ต้องใช้สำหรับ position ที่ระบุ | [เอกสาร](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | ตรวจสอบก่อนซื้อขายอย่างครบถ้วนด้วย MT5 order_check | [เอกสาร](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | volume สูงสุดที่ซื้อขายได้ของ symbol | [เอกสาร](10.%20Risk_Management/get_max_lot_size.md) |

**ตัวอย่าง:**
```python
# คำนวณขนาด lot อัตโนมัติเพื่อเสี่ยง 2% โดยตั้ง SL 50 pips
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## กรณีใช้งานทั่วไป

### 1. ส่ง market order อย่างง่าย
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"เปิด position แล้ว: #{ticket}")
```

### 2. ส่ง market order พร้อมกำหนด SL/TP เป็น pips
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"เปิด BUY #{ticket} แล้ว (1:2 R:R)")
```

### 3. คำนวณขนาด position ตามความเสี่ยง
```python
symbol = "EURUSD"
risk_percent = 2.0      # เสี่ยง 2% ของ balance
sl_pips = 50            # SL ระยะ 50 pips

# คำนวณขนาด lot โดยอัตโนมัติ
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# ตรวจสอบก่อนซื้อขาย
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"ซื้อขายไม่ได้: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"เปิด position #{ticket} แล้ว (ความเสี่ยง {risk_percent}%)")
```

### 4. ขั้นตอนการซื้อขายแบบครบวงจร
```python
# ขั้นตอนที่ 1: เชื่อมต่อ
await sugar.quick_connect("FxPro-MT5 Demo")

# ขั้นตอนที่ 2: ตรวจสอบ symbol
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("ไม่มี symbol นี้ให้ใช้งาน")

# ขั้นตอนที่ 3: คำนวณขนาด position (ความเสี่ยง 2%)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# ขั้นตอนที่ 4: ตรวจสอบ
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"ซื้อขายไม่ได้: {reason}")

# ขั้นตอนที่ 5: ส่งคำสั่งซื้อขาย
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"เปิด position #{ticket} แล้ว")
```

### 5. ติดตาม position และปิดเมื่อขาดทุนถึงระดับที่กำหนด
```python
total_profit = await sugar.get_total_profit()
print(f"กำไร/ขาดทุนลอยตัว (P/L): ${total_profit:.2f}")

if total_profit < -500:
    print("ขาดทุนถึง $500 — กำลังปิด position ทั้งหมด")
    closed_count = await sugar.close_all_positions()
    print(f"ปิด position แล้ว {closed_count} รายการ")
```

### 6. รายงานผลการซื้อขายประจำวัน
```python
info = await sugar.get_account_info()
print(f"บัญชี: #{info.login}, ยอดเงินคงเหลือ: ${info.balance:.2f}, มูลค่า Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"วันนี้ -- Deals: {stats.deals_count}, กำไร: ${stats.profit:.2f}")
```

### 7. วิเคราะห์แยกตาม Symbol
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} มี position เปิดอยู่: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} มี floating P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"ปิด position {closed} รายการสำหรับ {symbol}")
```

### 8. ส่ง pending order พร้อมตรวจสอบเงื่อนไข
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# ดูราคาปัจจุบัน
price_info = await sugar.get_price_info(symbol)
print(f"ราคา bid ปัจจุบัน: {price_info.bid}, ask: {price_info.ask}")

# ตรวจสอบ margin
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Margin ไม่เพียงพอ")

# วาง Buy Limit ต่ำกว่าราคาปัจจุบัน
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"วาง Buy Limit แล้ว: #{ticket}")
```

### 9. ติดตามผลการซื้อขายรายสัปดาห์
```python
deals = await sugar.get_deals_this_week()
print(f"จำนวนการซื้อขายสัปดาห์นี้: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"อัตราชนะ: {win_rate:.1f}%")
    print(f"กำไรรวม: ${total_profit:.2f}")
```

### 10. พอร์ตที่มีหลาย Symbol
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("สถานะพอร์ต")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: จำนวน {count} position, P/L: ${profit:.2f}")

print(f"\nกำไร/ขาดทุนลอยตัวรวม (P/L): ${total_floating:.2f}")
```

---

## เอกสารที่เกี่ยวข้อง

- **MT5Account** -- เมธอด gRPC/Proto ระดับต่ำ | [ภาพรวม MT5Account](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- ชั้น Service ระดับกลาง | [ภาพรวม MT5Service](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (เอกสารนี้) -- เมธอดอำนวยความสะดวกระดับสูง

---

## สถาปัตยกรรม

```
MT5Sugar (ระดับสูง)  <-- คุณอยู่ที่นี่
    |  การซื้อขายแบบง่าย การบริหารความเสี่ยง และการวิเคราะห์
    v
MT5Service (ระดับกลาง)
    |  การแปลง type และการจัดการ timeout
    v
MT5Account (ระดับต่ำ)
    |  เรียกใช้ gRPC/Protobuf โดยตรง
    v
MetaTrader 5 Terminal
```

**เปรียบเทียบแต่ละ Layer:**

| คุณสมบัติ | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| ความซับซ้อน | Proto ระดับต่ำ | มี type ระดับกลาง | เมธอดอำนวยความสะดวกระดับสูง |
| ความยากในการเรียนรู้ | สูง | ปานกลาง | ต่ำ |
| ความยาวของโค้ด | มาก | ปานกลาง | น้อย |
| การบริหารความเสี่ยง | ทำเอง | ทำเอง | มีให้ในตัว |
| การกำหนดขนาด position | ทำเอง | ทำเอง | อัตโนมัติ |
| SL/TP | ระบุเป็นราคาเท่านั้น | ระบุเป็นราคาเท่านั้น | ระบุเป็น pips หรือราคา |
| ตัวอย่างการใช้งาน | wrapper ที่ปรับแต่งเอง | แอปทั่วไป | บอตเทรด |

---

## ข้อกำหนดการใช้งาน

- ทุกเมธอดเป็น async จึงต้องใช้ `await` เสมอ
- ราคาต้องเป็นราคาเต็มเสมอ (เช่น 1.08500) ไม่ใช่ค่าระยะห่าง
- Volume ระบุเป็น lot เสมอ (เช่น 0.1) ไม่ใช่หน่วยสกุลเงิน
- **Points** -- หน่วยการเปลี่ยนแปลงราคาขั้นต่ำ (ราคา 5 หลัก: 0.00001)
- **Pips** -- หน่วยมาตรฐานที่เทรดเดอร์ใช้ (ราคา 5 หลัก: 1 pip = 10 points = 0.0001)
- พารามิเตอร์ `sl_pips` / `tp_pips` รับค่าเป็น pips
- `get_min_stop_level()` ส่งคืนค่าเป็น points ไม่ใช่ pips
- มี timeout กำหนดไว้ในตัว (โดยทั่วไป 5 วินาที) ไม่จำเป็นต้องระบุเอง
- เวลาทั้งหมดเป็นเวลา server ของ MT5 ไม่ใช่เวลาท้องถิ่น
- ชื่อ Symbol แยกตัวพิมพ์เล็กและใหญ่ ควรใช้ตัวพิมพ์ใหญ่ (เช่น "EURUSD")
- `get_profit()` ส่งคืนกำไรขั้นต้น โดยยังไม่หัก commission/swap หากต้องการยอดสุทธิให้ใช้ `get_daily_stats()`
- `get_deals()` ส่งคืนได้สูงสุด 10,000 position ต่อ request หากช่วงวันที่กว้างให้แบ่ง request

---

## แนวทางปฏิบัติที่แนะนำ

### การบริหารความเสี่ยง

```python
# ควรใช้ calculate_position_size เสมอเมื่อกำหนดความเสี่ยงในการซื้อขาย
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # วิธีที่แนะนำ

# อย่ากำหนดขนาด lot คงที่ เพราะไม่ปรับตามขนาดบัญชี
# volume = 0.1  # ไม่แนะนำ
```

### การตรวจสอบก่อนซื้อขาย

```python
# ตรวจสอบก่อนซื้อขายเสมอ
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"ซื้อขายไม่ได้: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### การจัดการ Error

```python
# ตรวจสอบและจัดการ error เสมอ
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"สำเร็จ: #{ticket}")
except RuntimeError as e:
    print(f"ส่งคำสั่งซื้อขายไม่สำเร็จ: {e}")
```

### ใช้เมธอดที่ระบุระยะเป็น Pips

```python
# แนะนำให้ระบุระยะเป็น pips เพราะเข้าใจง่ายกว่า
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # วิธีที่แนะนำ

# ใช้แบบนี้แทนการคำนวณราคาเอง ซึ่งมีโอกาสผิดพลาด
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # ไม่แนะนำ — คำนวณเอง
```

### การจัดการการเชื่อมต่อ

```python
# ตรวจสอบการเชื่อมต่อก่อนซื้อขาย
if not sugar.is_connected():  # is_connected() ทำงานแบบ synchronous (ไม่ต้องใช้ await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# ตรวจสอบการเชื่อมต่อด้วย ping
if not await sugar.ping():
    raise RuntimeError("การเชื่อมต่อขาดหาย")
```

---

## เริ่มต้นใช้งานอย่างรวดเร็ว

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. สร้าง instance
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. เชื่อมต่อ
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. คำนวณขนาด position (ความเสี่ยง 2%)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. ตรวจสอบ
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"ซื้อขายไม่ได้: {reason}")

    # 5. ส่งคำสั่งซื้อขายโดยระบุระยะเป็น pips
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"เปิด position #{ticket} แล้ว")
    print(f"ความเสี่ยง: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

เริ่มจาก `buy_market_with_sltp()`, `calculate_position_size()` และ `can_open_position()` เมธอดทั้งสามนี้ครอบคลุมการใช้งานซื้อขายส่วนใหญ่
