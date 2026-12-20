# ดู Tick Value และขนาดสัญญาของ Symbol

> **Request:** ดูข้อมูล Tick Value และขนาดสัญญาของหลาย Symbol

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.tick_value_with_size(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.AccountHelper`
* **นิยาม Proto:** `TickValueWithSize` (ประกาศไว้ใน `mt5-term-api-account-helper.proto`)
* **Enum ที่ใช้ในเมธอดนี้:** ไม่มี enum (โครงสร้างข้อมูลอย่างง่าย)

### RPC

* **บริการ:** `mt5_term_api.AccountHelper`
* **เมธอด:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ดู Tick Value และขนาดสัญญาของหลาย Symbol ด้วยการเรียกครั้งเดียว
* **ใช้ทำไม** ใช้คำนวณมูลค่า position, margin ที่ต้องใช้ และกำไร/ขาดทุนในสกุลเงินของบัญชี
* **ควรใช้เมื่อใด** เรียกก่อนเทรดเพื่อดู Tick Value และขนาดสัญญาสำหรับคำนวณความเสี่ยง

---

## 🎯 จุดประสงค์

ใช้ดูพารามิเตอร์สำคัญสำหรับการเทรด เช่น:

* ดู Tick Value (มูลค่าการเปลี่ยนแปลงหนึ่ง tick)
* ดู Tick Size (การเปลี่ยนแปลงราคาขั้นต่ำ)
* ดูขนาดสัญญา (ขนาด lot)
* คำนวณกำไร/ขาดทุนต่อ tick
* ทำความเข้าใจข้อกำหนด margin
* เรียกดูหลาย Symbol เป็นชุดได้อย่างมีประสิทธิภาพ

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [tick_value_with_size - วิธีทำงาน](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## รูปแบบเมธอด

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**ข้อความ request:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**ข้อความ Reply:**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์     | ประเภท                    | คำอธิบาย                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (required)  | รายการชื่อ Symbol ที่ต้องการดึงข้อมูล                           |
| `deadline`    | `datetime` (optional)   | กำหนดเวลาสิ้นสุดของการเรียก gRPC (เวลา UTC)              |
| `cancellation_event` | `asyncio.Event` (optional) | Event สำหรับยกเลิกการทำงาน                    |

**วิธีใช้:**

```python
from datetime import datetime, timedelta, timezone

# เรียกดูหลาย Symbol
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ ข้อมูลขาออก - `TickValueWithSizeData`

| ฟิลด์                    | ประเภท                      | Python Type            | คำอธิบาย                              |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | ข้อมูล Tick Value และ Tick Size ของแต่ละ Symbol |

**`TickSizeSymbol` แต่ละรายการมี:**

| ฟิลด์                  | ประเภท     | ประเภท Python | คำอธิบาย                                          |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | index ในชุดผลลัพธ์                              |
| `Name`                 | `string` | `str`       | ชื่อ Symbol                                          |
| `TradeTickValue`       | `double` | `float`     | Tick Value สำหรับทั้งกำไรและขาดทุน                |
| `TradeTickValueProfit` | `double` | `float`     | Tick Value สำหรับคำนวณกำไร                    |
| `TradeTickValueLoss`   | `double` | `float`     | Tick Value สำหรับคำนวณขาดทุน                      |
| `TradeTickSize`        | `double` | `float`     | การเปลี่ยนแปลงราคาขั้นต่ำ (Tick Size)                     |
| `TradeContractSize`    | `double` | `float`     | ขนาดสัญญา (ขนาด lot เช่น 100000 สำหรับ EURUSD)    |

---

## 🧩 หมายเหตุและเคล็ดลับ

* **เรียกเป็นชุด:** เรียกดูหลาย Symbol ในครั้งเดียวเพื่อเพิ่มประสิทธิภาพ
* **Tick Value:** มูลค่าในสกุลเงินของบัญชีต่อการเปลี่ยนแปลงหนึ่ง tick
* **ขนาดสัญญา:** ขนาดของ standard lot หนึ่ง lot (เช่น EURUSD เท่ากับ 100000 หน่วย)
* **คำนวณกำไร/ขาดทุน:** ใช้ Tick Value และ Tick Size คำนวณ P/L ต่อ pip/tick
* **การเชื่อมต่อใหม่อัตโนมัติ:** มีระบบป้องกัน error จาก gRPC ที่เกิดขึ้นชั่วคราวในตัว
* **ต้องเชื่อมต่อก่อน:** เรียก `connect_by_host_port()` หรือ `connect_by_server_name()` ก่อน
* **รองรับการเรียกพร้อมกัน:** เรียกพร้อมกันจาก asyncio task หลายรายการได้อย่างปลอดภัย

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดู Tick Value ของหลาย Symbol

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  มูลค่าต่อ tick: ${info.TradeTickValue:.2f}")
            print(f"  ขนาด tick: {info.TradeTickSize}")
            print(f"  ขนาดสัญญา: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) คำนวณกำไรต่อ pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """คำนวณกำไรต่อ pip ตาม Symbol และปริมาณที่กำหนด"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # คำนวณกำไรต่อ pip (คู่เงินส่วนใหญ่มี 10 tick ต่อ pip)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  ปริมาณ: {lots} lot")
    print(f"  กำไรต่อ pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# ตัวอย่างการใช้งาน:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) คำนวณ margin ที่ต้องใช้

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """คำนวณ margin ที่ต้องใช้สำหรับ position"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Margin = (ขนาดสัญญา × จำนวน lot × ราคา) / อัตราทด
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"การคำนวณ Margin ของ {symbol}:")
    print(f"  ปริมาณ: {lots} lot")
    print(f"  ราคา: {price}")
    print(f"  อัตราทด: 1:{leverage}")
    print(f"  ขนาดสัญญา: {info.TradeContractSize:.0f}")
    print(f"  Margin ที่ต้องใช้: ${margin:.2f}")

    return margin

# ตัวอย่างการใช้งาน:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) ดูข้อมูล tick ของคู่เงินหลักทั้งหมด

```python
async def get_major_pairs_info(account: MT5Account):
    """ดูข้อมูล มูลค่าต่อ tick ของคู่เงินหลัก"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nข้อมูล Tick ของคู่เงินหลัก:")
    print(f"{'Symbol':<10} {'มูลค่าต่อ tick':<12} {'ขนาด tick':<12} {'ขนาดสัญญา':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# ตัวอย่างการใช้งาน:
await get_major_pairs_info(account)
```

### 5) คำนวณมูลค่า position

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """คำนวณมูลค่ารวมของ position"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # มูลค่า position = ขนาดสัญญา × จำนวน lot × ราคา
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\nการคำนวณมูลค่า Position:")
    print(f"  Symbol: {symbol}")
    print(f"  ปริมาณ: {lots} lot")
    print(f"  ราคา: {price}")
    print(f"  ขนาดสัญญา: {info.TradeContractSize:.0f}")
    print(f"  มูลค่า Position: ${position_value:,.2f}")

    return result

# ตัวอย่างการใช้งาน:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) เปรียบเทียบ Tick Value ของหลาย Symbol

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """เปรียบเทียบ มูลค่าต่อ tick ของหลาย Symbol"""
    data = await account.tick_value_with_size(symbols=symbols)

    # เรียงตาม มูลค่าต่อ tick
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nเรียง Symbol ตาม มูลค่าต่อ tick:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} ต่อ tick")

    return sorted_infos

# ตัวอย่างการใช้งาน:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) คำนวณระยะ Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """คำนวณระยะ SL สูงสุดตามจำนวนขาดทุนสูงสุดที่กำหนด"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # คำนวณจำนวน pip ที่ยอมให้เคลื่อนไหวได้
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nการคำนวณ Stop Loss ของ {symbol}:")
    print(f"  ปริมาณ: {lots} lot")
    print(f"  ขาดทุนสูงสุด: ${max_loss:.2f}")
    print(f"  กำไรต่อ pip: ${profit_per_pip:.2f}")
    print(f"  ระยะ SL สูงสุด: {max_pips:.1f} pip")

    return max_pips

# ตัวอย่างการใช้งาน:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) ตรวจสอบว่ามี Symbol อยู่หรือไม่

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """ตรวจสอบว่า Symbol ใดถูกต้องและพร้อมใช้งาน"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\nผลการตรวจสอบ Symbol:")
    print(f"  Symbol ที่ถูกต้อง: {valid}")
    if invalid:
        print(f"  Symbol ที่ไม่ถูกต้อง: {invalid}")

    return result

# ตัวอย่างการใช้งาน:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## รูปแบบการใช้งานทั่วไป

### ดู Tick Value ของ Symbol เดียว

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """ดู มูลค่าต่อ tick ของ Symbol เดียว"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### คำนวณความเสี่ยงต่อ position

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """คำนวณความเสี่ยงของ position ตาม SL"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 ดูเพิ่มเติม

* [opened_orders](./opened_orders.md) - ดึง position ที่เปิดอยู่ในขณะนี้
* [positions_total](./positions_total.md) - ดึงจำนวน position ที่เปิดอยู่
