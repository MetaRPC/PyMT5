# คู่มือ User Code Sandbox

## นี่คืออะไร?

นี่คือ **sandbox ของคุณ** สำหรับเขียนโค้ดเทรด MT5 ด้วย Python เอง การตั้งค่าการเชื่อมต่อเสร็จไว้แล้ว — คุณเพียงเพิ่มตรรกะการเทรดของตัวเอง

## 🏁 เริ่มต้นอย่างรวดเร็ว

1. **มี case พร้อมใช้งานใน main.py แล้ว**
   - เปิด `examples/main.py`
   - case "17" สำหรับ User Code Sandbox พร้อมใช้งานแล้ว

2. **เปิด `examples/5_usercode/17_usercode.py`**
   - เขียนโค้ดของคุณหรือเอา comment ออกจากตัวอย่าง

3. **รัน:**
   ```bash
   cd examples
   python main.py usercode
   ```

เท่านี้โค้ดของคุณก็จะทำงานโดยเชื่อมต่อ MT5 ไว้เรียบร้อย

## วิธีใช้งาน

### ตัวเลือกที่ 1: เอา comment ออกจากตัวอย่าง

ในไฟล์มีตัวอย่างพร้อมใช้ 5 รายการ:

```python
# ตัวอย่างที่ 1: ดูยอดเงินในบัญชี (Sugar — ง่ายที่สุด)
# balance = await sugar.get_balance()
# print(f"ยอดเงิน: {balance:.2f}")
```

ลบ `#` ออกเพื่อเปิดใช้งาน

### ตัวเลือกที่ 2: เขียนโค้ดของคุณเอง

เพิ่มตรรกะของคุณระหว่าง marker:

```python
# =================================================================
# เขียนโค้ดของคุณตรงนี้
# =================================================================

# เขียนกลยุทธ์การเทรดของคุณตรงนี้...

# TODO: เขียนตรรกะการเทรดของคุณตรงนี้
```

## คำสั่งที่ใช้ได้

รันโค้ดของคุณด้วยคำสั่งเหล่านี้:

```bash
# รันจากโฟลเดอร์ examples
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## ตั้งค่าอะไรไว้ให้แล้วบ้าง

+ **Connection** — เชื่อมต่อ MT5 terminal ผ่าน gRPC แล้ว

+ **Configuration** — โหลดจาก `examples/0_common/settings.json`

+ **account** — low-level gRPC client (MT5Account)

+ **service** — wrapper ระดับกลาง (MT5Service)

+ **sugar** — Sugar API ระดับ high-level (MT5Sugar)

+ **async/await** — ทุกเมธอดทำงานแบบ asynchronous

## 🧩 ใช้ API หลายระดับร่วมกันได้ไหม?

**ได้!** คุณใช้ทั้งสามระดับในไฟล์เดียวกันได้:

```python
# ระดับ low-level (protobuf ของ gRPC โดยตรง)
summary = await account.account_summary()
balance_pb = summary.account_balance

# ระดับกลาง (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# ระดับ high-level (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

ตัวแปรทั้งสามพร้อมใช้งานได้พร้อมกัน:

- `account` — ใช้เมื่อต้องการควบคุมเต็มรูปแบบ (gRPC protobuf)
- `service` — ใช้เมธอดที่เรียกสะดวก (Service layer)
- `sugar` — ใช้งานง่ายที่สุด (Sugar API)

## ข้อมูลอ้างอิงฉบับย่อ

### ดูข้อมูลบัญชี

```python
# Sugar API (ง่ายที่สุด)
balance = await sugar.get_balance()
print(f"ยอดเงิน: {balance:.2f}")

# Service API (รายละเอียดเพิ่มเติม)
account_info = await service.get_account_summary()
print(f"ยอดเงิน: {account_info.balance:.2f} {account_info.currency}")
print(f"มูลค่า Equity:  {account_info.equity:.2f}")

# Account API (ควบคุมได้เต็มที่)
summary = await account.account_summary()
print(f"ยอดเงิน: {summary.account_balance:.2f}")
```

### ดูราคาปัจจุบัน

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### ส่ง market order

```python
# Sugar API (ง่ายที่สุด)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"เปิด order แล้ว: #{ticket}")
except Exception as e:
    print(f"ส่ง order ไม่สำเร็จ: {e}")

# กำหนด SL/TP เป็น pip
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# คำนวณขนาด position ตามความเสี่ยง (2% และ SL 50 pip)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### วาง pending order

```python
# Buy Limit พร้อมราคาที่ระบุและ SL/TP เป็น pip
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop พร้อมราคาที่ระบุ
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit พร้อมราคาที่ระบุและ SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### ดู positions ที่เปิดอยู่

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"จำนวน positions ที่เปิดอยู่: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"กำไร: {pos.profit:.2f}")

# Service API พร้อม filters
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### ปิด positions

```python
# ปิด position ที่ระบุ
await sugar.close_position(ticket)

# ปิด positions ทั้งหมดของ symbol
await sugar.close_all_positions("EURUSD")

# ปิด positions ทั้งหมด (ทุก symbol)
await sugar.close_all_positions()
```

### แก้ไข position

```python
# แก้ไข SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# แก้ไขเฉพาะ Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# แก้ไขเฉพาะ Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### คำนวณขนาด position

```python
# คำนวณขนาด position ตามความเสี่ยง
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"ปริมาณสำหรับความเสี่ยง 2% และ SL 20 pip: {volume:.2f} lot")

# จากนั้นใช้ volume ที่คำนวณได้
ticket = await sugar.buy_market("EURUSD", volume)
```

## Return Codes (RetCodes)

**ตรวจสอบ returned_code หลังทำรายการเทรดทุกครั้ง!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# สร้าง request
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # market order (broker จะกำหนดราคาให้)
    # ... ฟิลด์อื่น ๆ
)

result = await service.place_order(request)

# ตรวจสอบ RetCode
if result.returned_code == 10009:  # market order สำเร็จ
    print(f"[OK] เปิด order แล้ว: #{result.order}")
elif result.returned_code == 10008:  # pending order สำเร็จ
    print(f"[OK] วาง pending order แล้ว: #{result.order}")
else:
    print(f"[X] ส่ง order ไม่สำเร็จ: {result.comment} (code {result.returned_code})")
```

**RetCodes ที่พบบ่อย:**

- `10009` — market order ดำเนินการสำเร็จ
- `10008` — วาง pending order สำเร็จ
- `10019` — เงินไม่เพียงพอ (margin ไม่พอ)
- `10016` — stops ไม่ถูกต้อง (SL/TP ใกล้ราคามากเกินไป)
- `10018` — ตลาดปิด

ดูรายการทั้งหมดได้ที่ [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ การจัดการ errors

PyMT5 ใช้ Python exceptions สำหรับจัดการ errors:

### 1. Connection/Network errors

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"เกิด error ในการเชื่อมต่อหรือเครือข่าย: {e}")
    return
```

### 2. error จากการส่งคำสั่งซื้อขาย (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"คำสั่งเทรดถูกปฏิเสธ: {result.comment}")
```

**ตรวจสอบทั้งสองอย่างเสมอ!**

### รูปแบบที่แนะนำ:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] สำเร็จ: คำสั่ง #{result.order}")
    else:
        print(f"[X] ไม่สำเร็จ: {result.comment} (code: {result.returned_code})")

except Exception as e:
    print(f"[X] Error: {e}")
```

## 📝 เอกสารประกอบ

- [ภาพรวมหลัก MT5Account](../MT5Account/MT5Account.Master.Overview.md) — API reference ฉบับเต็ม (43 methods)
- [ภาพรวม MT5Service](../MT5Service/MT5Service.Overview.md) — wrapper ระดับกลาง (37 methods)
- [ภาพรวมหลัก MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md) — Sugar API ระดับ high-level (62 methods + 7 properties)
- [คู่มืออ้างอิง ENUMs](ENUMS_USAGE_REFERENCE.md) — รวม ENUMs ไว้ในที่เดียว

## 🔑 Configuration

อ่าน configuration จาก `examples/0_common/settings.json` ด้วย `load_settings()` — ตัวอย่างทั้งหมดใช้ config นี้เท่านั้น (ไม่มีชั้น `.env`)

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

ฟิลด์ที่ต้องมี: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol` ส่วน `api_key` เป็น optional — หากไม่ได้กำหนด จะใช้ environment variable `MRPC_API_KEY` แล้วจึงใช้ค่า `"TRIAL"`

ดู loader ได้ที่ [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py)

## เคล็ดลับ

1. **เริ่มจากเรื่องง่าย** — เอา comment ออกจากตัวอย่างทีละรายการ

2. **ใช้ Sugar API** — เมธอดอย่าง `buy_market_with_pips()` และ
`calculate_position_size()` ใช้ง่ายกว่า API ระดับ low-level

3. **ตรวจสอบ returned_code** — ตรวจผลการเทรดทุกครั้ง (10009 = สำเร็จ)

4. **ทดลองบน demo** — ตรวจให้แน่ใจว่าเริ่มจากบัญชี demo!

5. **อ่านเอกสาร** — [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) อธิบาย error codes ทั้งหมด

6. **ใช้ async/await** — ทุกเมธอดทำงานแบบ asynchronous

7. **ใช้ type hints** — ใช้ autocomplete ของ IDE เพื่อให้พัฒนาได้สะดวกขึ้น

8. **ดูตัวอย่าง** — มีตัวอย่างที่ทำงานได้มากกว่า 15 รายการในโฟลเดอร์ `examples/`

## error ที่พบบ่อย

[X] **ลืมใช้ await**
```python
balance = sugar.get_balance()  # อย่าลืม await!
```

[+] **ใช้ await ทุกครั้ง**
```python
balance = await sugar.get_balance()
```

[X] **ไม่ตรวจสอบ exceptions**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # ไม่มี try/except!
```

[+] **จัดการ exceptions เสมอ**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"เปิด order แล้ว: #{ticket}")
except Exception as e:
    print(f"เกิด error: {e}")
```

[X] **ไม่ตรวจสอบ returned_code**
```python
result = await service.place_order(request)
# คิดว่าเรียบร้อยแล้ว!
```

[+] **ตรวจ returned_code ทุกครั้งหลังส่งคำสั่งเทรด**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"ส่งคำสั่งเทรดไม่สำเร็จ: {result.comment}")
    return
```

## ขอความช่วยเหลือ

- **Protobuf types**: ดู definitions ของ protobuf ทั้งหมดในโฟลเดอร์ `package/MetaRpcMT5/`
- **Error codes**: ดู [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **ตัวอย่าง**: ดูโค้ดที่ใช้งานได้ในโฟลเดอร์ `examples/`
- **เอกสาร API**: ดู reference ฉบับเต็มในโฟลเดอร์ docs

## ตัวอย่าง: กลยุทธ์เทรดฉบับสมบูรณ์

ตัวอย่างต่อไปนี้แสดงวิธีจัดการ errors อย่างเหมาะสม:

```python
async def run_user_code():
    """ฟังก์ชัน sandbox ของคุณ — เขียนโค้ดตรงนี้!"""

    try:
        # โหลด configuration
        config = load_settings()
    except Exception as e:
        print(f"เกิด error ใน config: {e}")
        return

    try:
        # เชื่อมต่อ MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"เกิด error ในการเชื่อมต่อ: {e}")
        return

    # สร้าง service และ sugar wrappers
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # อ่านข้อมูลบัญชี
    try:
        balance = await sugar.get_balance()
        print(f"ยอดเงิน: {balance:.2f}")
    except Exception as e:
        print(f"เกิด error ในการอ่านยอดเงิน: {e}")
        return

    # คำนวณขนาด position ตามความเสี่ยง (1% และ SL 50 pip)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"เกิด error ในการคำนวณขนาด position: {e}")
        return

    # เปิด position ด้วย volume ที่คำนวณไว้
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] เปิด position แล้ว: #{ticket} ปริมาณ {volume:.2f} lot")
    except Exception as e:
        print(f"เกิด error ในการส่ง order: {e}")
        return

    print("ดำเนินกลยุทธ์เสร็จแล้ว!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**ขอให้เทรดอย่างมีความสุข!**
