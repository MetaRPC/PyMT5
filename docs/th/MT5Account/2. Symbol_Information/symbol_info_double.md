# ดึง Property ชนิด Double ของ Symbol

> **Request:** ดึงค่าของ Property ชนิด double ของ Symbol

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.symbol_info_double(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.MarketInfo`
* **ไฟล์ Proto:** `SymbolInfoDouble` (ประกาศไว้ใน `mt5-term-api-market-info.proto`)

### RPC

* **บริการ:** `mt5_term_api.MarketInfo`
* **เมธอด:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ดึงค่า Property ชนิด double เพียงรายการเดียวของ Symbol เช่น BID, ASK หรือ VOLUME
* **ใช้ทำไม** ใช้ดูค่าเชิงตัวเลขบางรายการโดยไม่ต้องดึงข้อมูล Symbol ทั้งหมด
* **ควรใช้เมื่อใด** หากต้องการหลาย Property ให้ใช้ `symbol_params_many()` แต่หากต้องการเพียงรายการเดียวให้ใช้เมธอดนี้

---

## 🎯 จุดประสงค์

ใช้เรียกดู Property ชนิด double ของ Symbol ที่ต้องการ:

* ดูราคา Bid/Ask ปัจจุบัน
* ตรวจสอบปริมาณการซื้อขาย
* ดูข้อกำหนด margin
* ดูอัตรา swap
* ดูมูลค่า tick และขนาดสัญญา
* ติดตามราคาและขีดจำกัดของ session

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [symbol_info_double - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## รูปแบบเมธอด

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**ข้อความ Request:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**ข้อความ Reply:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์   | ประเภท                            | คำอธิบาย                              |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (required)                | ชื่อ Symbol                           |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Property ที่ต้องการดึง (เช่น BID, ASK) |
| `deadline`    | `datetime` (optional)   | กำหนดเวลาสิ้นสุดของการเรียก gRPC (วันเวลา UTC)         |
| `cancellation_event` | `asyncio.Event` (optional) | Event สำหรับยกเลิกการทำงาน                              |

---

## ⬆️ ข้อมูลขาออก - `SymbolInfoDoubleData`

| ฟิลด์   | ประเภท     | ประเภท Python | คำอธิบาย                              |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | ค่าของ Property ที่ร้องขอ               |

**ค่าที่ส่งกลับ:** เมธอดจะส่งคืนออบเจ็กต์ `SymbolInfoDoubleData` โดยอ่านค่าเชิงตัวเลขได้จากแอตทริบิวต์ `.value`

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

> **หมายเหตุ:** ในโค้ด Python ให้ระบุเส้นทาง enum แบบเต็มจากโมดูล market_info

### `SymbolInfoDoubleProperty`

กำหนดไว้ใน `mt5-term-api-market-info.proto`

### Property ด้านราคา

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | ราคา Bid ปัจจุบัน |
| `SYMBOL_BIDHIGH` | 1 | ราคา Bid สูงสุดของวัน |
| `SYMBOL_BIDLOW` | 2 | ราคา Bid ต่ำสุดของวัน |
| `SYMBOL_ASK` | 3 | ราคา Ask ปัจจุบัน |
| `SYMBOL_ASKHIGH` | 4 | ราคา Ask สูงสุดของวัน |
| `SYMBOL_ASKLOW` | 5 | ราคา Ask ต่ำสุดของวัน |
| `SYMBOL_LAST` | 6 | ราคาดีลล่าสุด |
| `SYMBOL_LASTHIGH` | 7 | ราคาดีลล่าสุดสูงสุดของวัน |
| `SYMBOL_LASTLOW` | 8 | ราคาดีลล่าสุดต่ำสุดของวัน |

### Property ด้านปริมาณ

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | ปริมาณจริงของวัน |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | ปริมาณจริงสูงสุดของวัน |
| `SYMBOL_VOLUMELOW_REAL` | 11 | ปริมาณจริงต่ำสุดของวัน |
| `SYMBOL_VOLUME_MIN` | 22 | ปริมาณต่ำสุดต่อดีล |
| `SYMBOL_VOLUME_MAX` | 23 | ปริมาณสูงสุดต่อดีล |
| `SYMBOL_VOLUME_STEP` | 24 | ขั้นการเปลี่ยนแปลงปริมาณขั้นต่ำ |
| `SYMBOL_VOLUME_LIMIT` | 25 | ปริมาณรวมสูงสุดที่อนุญาต |

### Property ด้านการเทรด

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | มูลค่า point ของ Symbol |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | มูลค่า tick ที่คำนวณได้สำหรับ position |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | มูลค่า tick ที่คำนวณได้สำหรับกำไร |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | มูลค่า tick ที่คำนวณได้สำหรับขาดทุน |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | การเปลี่ยนแปลงราคาขั้นต่ำ |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | ขนาดสัญญาสำหรับเทรด |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | ดอกเบี้ยค้างรับ |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | มูลค่าที่ตราไว้ |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | อัตราสภาพคล่อง |

### อัตรา Swap

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | ค่า swap ฝั่ง Long |
| `SYMBOL_SWAP_SHORT` | 27 | ค่า swap ฝั่ง Short |
| `SYMBOL_SWAP_SUNDAY` | 28 | ค่า swap ของวันอาทิตย์ |
| `SYMBOL_SWAP_MONDAY` | 29 | ค่า swap ของวันจันทร์ |
| `SYMBOL_SWAP_TUESDAY` | 30 | ค่า swap ของวันอังคาร |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | ค่า swap ของวันพุธ |
| `SYMBOL_SWAP_THURSDAY` | 32 | ค่า swap ของวันพฤหัสบดี |
| `SYMBOL_SWAP_FRIDAY` | 33 | ค่า swap ของวันศุกร์ |
| `SYMBOL_SWAP_SATURDAY` | 34 | ค่า swap ของวันเสาร์ |

### ข้อกำหนด Margin

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | margin เริ่มต้น |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | maintenance margin |
| `SYMBOL_MARGIN_HEDGED` | 48 | margin สำหรับ position ที่ hedge |

### Property ของ Session

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | ปริมาณรวมของ session ปัจจุบัน |
| `SYMBOL_SESSION_TURNOVER` | 38 | มูลค่าการซื้อขายรวมของ session ปัจจุบัน |
| `SYMBOL_SESSION_INTEREST` | 39 | ยอดคงค้างรวม |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | ปริมาณคำสั่งซื้อปัจจุบัน |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | ปริมาณคำสั่งขายปัจจุบัน |
| `SYMBOL_SESSION_OPEN` | 42 | ราคาเปิดของ session ปัจจุบัน |
| `SYMBOL_SESSION_CLOSE` | 43 | ราคาปิดของ session ปัจจุบัน |
| `SYMBOL_SESSION_AW` | 44 | ราคาเฉลี่ยถ่วงน้ำหนัก |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | ราคาชำระบัญชีของ session ปัจจุบัน |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | ราคาต่ำสุดของ session ปัจจุบัน |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | ราคาสูงสุดของ session ปัจจุบัน |

### การวิเคราะห์ราคาและ Options

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | ราคาใช้สิทธิของ Option |
| `SYMBOL_PRICE_CHANGE` | 49 | การเปลี่ยนแปลงราคาเป็น % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | ความผันผวนของราคาเป็น % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | ราคา Option ตามทฤษฎี |
| `SYMBOL_PRICE_DELTA` | 52 | ค่า delta ของ Option/warrant |
| `SYMBOL_PRICE_THETA` | 53 | ค่า theta ของ Option/warrant |
| `SYMBOL_PRICE_GAMMA` | 54 | ค่า gamma ของ Option/warrant |
| `SYMBOL_PRICE_VEGA` | 55 | ค่า vega ของ Option/warrant |
| `SYMBOL_PRICE_RHO` | 56 | ค่า rho ของ Option/warrant |
| `SYMBOL_PRICE_OMEGA` | 57 | ค่า omega ของ Option/warrant |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | ความอ่อนไหวของ Option/warrant |
| `SYMBOL_COUNT` | 59 | จำนวน Property ทั้งหมด |

**ตัวอย่างการใช้ใน Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# เรียกใช้ constant ด้านราคา
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# เรียกใช้เมธอด
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 หมายเหตุและเคล็ดลับ

* **การเชื่อมต่อใหม่อัตโนมัติ:** มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว โดยเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` ให้อัตโนมัติ
* **Timeout เริ่มต้น:** หาก `deadline` เป็น `None` เมธอดจะรอไปเรื่อย ๆ หรือจนกว่า server จะหมดเวลา
* **Property ที่ใช้ได้:** บาง Symbol อาจไม่มี Property บางรายการ โปรดดูเอกสารของ broker สำหรับข้อมูลเฉพาะ Symbol
* **มูลค่า Tick:** ใช้ Property `SYMBOL_TRADE_TICK_VALUE` เพื่อคำนวณกำไร/ขาดทุนให้แม่นยำ
* **ขีดจำกัดปริมาณ:** ตรวจสอบ `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` และ `SYMBOL_VOLUME_STEP` ก่อนส่งคำสั่งเสมอ

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดูราคา BID และ ASK

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ดึงราคา BID (รูปแบบสั้น — แนะนำ)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# ดึงราคา ASK
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# คำนวณ Spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) ดูขีดจำกัดปริมาณสำหรับเทรด

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """ดึงข้อจำกัดด้านปริมาณของ Symbol"""

    # ดึงปริมาณขั้นต่ำ
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # ดึงปริมาณสูงสุด
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # ดึงขั้นปริมาณ
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"ขีดจำกัดปริมาณของ {symbol}:")
    print(f"  ต่ำสุด: {min_vol_data.value:.2f} lots")
    print(f"  สูงสุด: {max_vol_data.value:.2f} lots")
    print(f"  ขั้น: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# วิธีใช้:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) ดูอัตรา Swap

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """ดึงอัตรา swap ฝั่ง Long และ Short"""

    # ดึงค่า swap ฝั่ง Long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # ดึงค่า swap ฝั่ง Short
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"ค่า swap ของ {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# วิธีใช้:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) ดูขนาด Tick และขนาดสัญญา

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """ดึงขนาด tick และขนาดสัญญาเพื่อใช้คำนวณอย่างแม่นยำ"""

    # ดึงขนาด tick (การเปลี่ยนแปลงราคาขั้นต่ำ)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # ดึงขนาดสัญญา
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # ดึงค่า point
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"รายละเอียดการเทรดของ {symbol}:")
    print(f"  ขนาด tick: {tick_size_data.value}")
    print(f"  ขนาดสัญญา: {contract_size_data.value}")
    print(f"  ค่า point: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# วิธีใช้:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) ตรวจสอบว่าราคาอยู่ในขีดจำกัดของ Session หรือไม่

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """ตรวจสอบว่าราคาอยู่ในขีดจำกัดของ session ปัจจุบันหรือไม่"""

    # ดึงขีดจำกัดราคาของ session
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] ราคา {price} อยู่ในขีดจำกัด [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] ราคา {price} อยู่นอกขีดจำกัด [{min_price}, {max_price}]")
        return False

# วิธีใช้:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## รูปแบบการใช้งานทั่วไป

### ตรวจสอบปริมาณก่อนส่งคำสั่ง

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """ตรวจสอบว่าปริมาณเป็นไปตามข้อกำหนดของ Symbol"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # ตรวจสอบช่วงปริมาณ
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] ปริมาณ {volume} อยู่นอกช่วง [{min_vol}, {max_vol}]")
        return False

    # ตรวจสอบขั้นปริมาณ
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] ปริมาณ {volume} ไม่ตรงกับขั้น {step}")
        return False

    return True
```

### ดูราคาตลาดปัจจุบัน

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """ดึงราคาตลาดปัจจุบันสำหรับซื้อหรือขาย"""

    if side.upper() == "BUY":
        # ใช้ราคา ASK สำหรับคำสั่งซื้อ
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # ใช้ราคา BID สำหรับคำสั่งขาย
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 ดูเพิ่มเติม

* [symbol_info_integer](./symbol_info_integer.md) - ดู Property ชนิด integer
* [symbol_info_string](./symbol_info_string.md) - ดู Property ชนิด string
* [symbol_params_many](./symbol_params_many.md) - ดึงพารามิเตอร์ของ Symbol ทั้งหมดในครั้งเดียว
