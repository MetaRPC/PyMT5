# ดูอัตรา Margin ของ Symbol

> **Request:** ดึงอัตรา margin ของ Symbol และประเภทคำสั่ง

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.symbol_info_margin_rate(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.MarketInfo`
* **ไฟล์ Proto:** `SymbolInfoMarginRate` (ประกาศไว้ใน `mt5-term-api-market-info.proto`)

### RPC

* **บริการ:** `mt5_term_api.MarketInfo`
* **เมธอด:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ดูอัตรา initial margin และ maintenance margin ของ Symbol และประเภทคำสั่งที่ระบุ
* **ใช้ทำไม** ใช้คำนวณ margin ที่ต้องใช้ก่อนส่งคำสั่ง และทำความเข้าใจเงื่อนไข leverage
* **ควรใช้เมื่อใด** เรียกใช้ก่อนเทรดเพื่อประเมิน margin ที่ต้องใช้ โดยเฉพาะเมื่อเทียบคำสั่ง BUY กับ SELL

---

## 🎯 จุดประสงค์

ใช้เรียกดูข้อกำหนด margin เพื่อ:

* คำนวณ margin ที่ต้องใช้ก่อนเปิด position
* ทำความเข้าใจความแตกต่างของ margin ระหว่างคำสั่ง BUY และ SELL
* ประเมินผลของ leverage ต่อ margin
* ตรวจสอบ margin ที่มีอยู่ก่อนเทรด
* เปรียบเทียบข้อกำหนด margin ของแต่ละ Symbol
* วางแผนขนาด position ตาม margin ที่มี

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [symbol_info_margin_rate - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## รูปแบบเมธอด

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**ข้อความ Request:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**ข้อความ Reply:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์    | ประเภท                     | คำอธิบาย                           |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (required)         | ชื่อ Symbol                          |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | ประเภท Order (BUY, SELL ฯลฯ)          |
| `deadline`    | `datetime` (optional)   | กำหนดเวลาสิ้นสุดของการเรียก gRPC (วันเวลา UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event สำหรับยกเลิกการทำงาน |

---

## ⬆️ ข้อมูลขาออก

| ฟิลด์                     | ประเภท     | ประเภท Python | คำอธิบาย                     |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | อัตรา initial margin             |
| `maintenance_margin_rate` | `double` | `float`     | อัตรา maintenance margin         |

**ค่าที่ส่งกลับ:** เมธอดจะส่งคืน `SymbolInfoMarginRateData` ออบเจ็กต์ที่มีฟิลด์อัตรา margin

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

> **หมายเหตุ:** ในโค้ด Python ให้ระบุเส้นทาง enum แบบเต็มจากโมดูล market_info

### `ENUM_ORDER_TYPE`

กำหนดไว้ใน `mt5-term-api-market-info.proto`

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | คำสั่งซื้อแบบ market |
| `ORDER_TYPE_SELL` | 1 | คำสั่งขายแบบ market |
| `ORDER_TYPE_BUY_LIMIT` | 2 | pending order แบบ Buy Limit |
| `ORDER_TYPE_SELL_LIMIT` | 3 | pending order แบบ Sell Limit |
| `ORDER_TYPE_BUY_STOP` | 4 | pending order แบบ Buy Stop |
| `ORDER_TYPE_SELL_STOP` | 5 | pending order แบบ Sell Stop |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | pending order แบบ Buy Stop Limit |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | pending order แบบ Sell Stop Limit |
| `ORDER_TYPE_CLOSE_BY` | 8 | ปิด position ด้วยคำสั่งฝั่งตรงข้าม |

**ตัวอย่างการใช้ใน Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ดึงอัตรา margin สำหรับคำสั่ง BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"อัตรา Margin เริ่มต้น: {rates.initial_margin_rate}")
print(f"อัตรา Margin รักษาสถานะ: {rates.maintenance_margin_rate}")
```

---

## 🧩 หมายเหตุและเคล็ดลับ

* **การเชื่อมต่อใหม่อัตโนมัติ:** มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว โดยเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` ให้อัตโนมัติ
* **Timeout เริ่มต้น:** หาก `deadline` เป็น `None` เมธอดจะรอไปเรื่อย ๆ หรือจนกว่า server จะหมดเวลา
* **ความหมายของอัตรา margin:**
  - **Initial margin rate:** อัตราที่ใช้เมื่อเปิด position (คูณกับมูลค่าสัญญา)
  - **Maintenance margin rate:** อัตราที่ใช้รักษา position ที่เปิดอยู่
* **อัตราที่แตกต่างกัน:** คำสั่ง BUY และ SELL ของ Symbol เดียวกันอาจใช้อัตรา margin ต่างกัน
* **บัญชี Hedge:** โดยทั่วไปอัตรา margin ของคำสั่ง BUY และ SELL จะเท่ากัน
* **บัญชี Netting:** การคำนวณ margin อาจต่างกันตามทิศทางของ position
* **สูตรคำนวณ:** margin ที่ต้องใช้ = (ขนาดสัญญา × ปริมาณ × ราคา) × อัตรา Margin
* **การจัดการ UUID:** หากไม่ได้ระบุ UUID ของ terminal instance ไว้ server จะสร้าง UUID ให้โดยอัตโนมัติ
  หากต้องการกำหนดเอง เช่น ในกรณี streaming ให้ส่ง `id_=uuid4()` ไปยัง constructor
  
---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดูอัตรา margin สำหรับคำสั่ง BUY

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ดึงอัตรา margin สำหรับคำสั่ง BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"อัตรา margin ของคำสั่ง BUY:")
print(f"  เริ่มต้น: {rates.initial_margin_rate}")
print(f"  คงสภาพ: {rates.maintenance_margin_rate}")
```

### 2) เปรียบเทียบอัตรา margin ของ BUY กับ SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ดึงอัตรา margin ของ BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# ดึงอัตรา margin ของ SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"อัตรา margin ของ XAUUSD:")
print(f"  BUY - เริ่มต้น: {buy_rates.initial_margin_rate}, คงสภาพ: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - เริ่มต้น: {sell_rates.initial_margin_rate}, คงสภาพ: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  อัตรา margin ทั้งสองฝั่งเท่ากัน (บัญชี hedge)")
else:
    print("  อัตรา margin ต่างกัน (ตรวจสอบประเภทบัญชี)")
```

### 3) คำนวณ margin ที่ต้องใช้ก่อนเทรด

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """คำนวณ margin ที่ต้องใช้เพื่อเปิด position"""

    # ดึงอัตรา margin
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # ดึงขนาดสัญญา
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # ดึงราคาปัจจุบัน (ASK สำหรับ BUY, BID สำหรับ SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # คำนวณ margin
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# วิธีใช้
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"margin ที่ต้องใช้สำหรับ EURUSD BUY 1.0 lot: ${margin:.2f}")
```

### 4) ตรวจสอบว่า margin ที่มีเพียงพอหรือไม่

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """ตรวจสอบว่า account มี margin เพียงพอสำหรับเปิด position หรือไม่"""

    # คำนวณ margin ที่ต้องใช้จากตัวอย่างก่อนหน้า
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # ดู margin ที่ใช้ได้
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # ตรวจสอบว่าเพียงพอหรือไม่
    if free_margin >= required_margin:
        print(f"[OK] margin เพียงพอ:")
        print(f"  ต้องใช้: ${required_margin:.2f}")
        print(f"  มีอยู่: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] margin ไม่เพียงพอ:")
        print(f"  ต้องใช้: ${required_margin:.2f}")
        print(f"  มีอยู่: ${free_margin:.2f}")
        print(f"  ขาดอีก: ${required_margin - free_margin:.2f}")
        return False

# วิธีใช้
if await can_open_position(account, "EURUSD", 2.0):
    print("จากการประเมินนี้ บัญชีมี free margin เพียงพอสำหรับเปิด position 2.0 lot")
```

### 5) ดูอัตรา margin พร้อมกำหนด timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# กำหนด deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"ดึงอัตรา margin แล้ว: {rates.initial_margin_rate}")
except Exception as e:
    print(f"หมดเวลา หรือเกิด error: {e}")
```

### 6) เปรียบเทียบข้อกำหนด margin ของหลาย Symbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """เปรียบเทียบข้อกำหนด margin ของหลาย Symbol"""

    print(f"{'Symbol':<10} {'อัตราเริ่มต้น':<15} {'อัตรารักษาสถานะ':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} [ERROR]: {e}")

# วิธีใช้
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 ดูเพิ่มเติม

* [symbol_info_double](./symbol_info_double.md) - ดู Property ชนิด double ของ Symbol (contract size, prices)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - คำนวณ margin สำหรับพารามิเตอร์คำสั่งที่ระบุ
* [account_info_double](../1. Account_Information/account_info_double.md) - ดูข้อมูล margin ของบัญชี
