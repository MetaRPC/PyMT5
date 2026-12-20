# คำนวณ Margin ที่ต้องใช้

> **request:** คำนวณ Margin ที่ต้องใช้สำหรับรายการเทรดที่วางแผนไว้

**ข้อมูล API:**

* **Python API:** `MT5Account.order_calc_margin(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.TradeFunctions`
* **นิยาม Proto:** `OrderCalcMargin` (ประกาศไว้ใน `mt5-term-api-trade-functions.proto`)
* **Enum ที่ใช้ในเมธอดนี้:** 1 enum มี 9 constant (ข้อมูลขาเข้า 1 รายการ)

### RPC

* **บริการ:** `mt5_term_api.TradeFunctions`
* **เมธอด:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 สรุปสั้น ๆ

* **คืออะไร:** คำนวณ Margin ที่ต้องใช้สำหรับการเทรดโดยไม่ส่งคำสั่งจริง
* **ใช้ทำไม:** วางแผนขนาด Position และจัดการความเสี่ยง
* **สกุลเงินบัญชี:** ผลลัพธ์เป็น Margin ในสกุลเงินของบัญชี (เช่น USD หรือ EUR)

---

## 🎯 วัตถุประสงค์

ใช้เมธอดนี้เพื่อ:

* คำนวณ Margin ที่ต้องใช้ก่อนเทรด
* หาขนาด Position สูงสุดจาก Margin ที่มี
* วางแผนเปิดหลาย Position
* คำนวณเพื่อจัดการความเสี่ยง
* วิเคราะห์ Margin ของพอร์ต
* เปรียบเทียบ Margin ที่ต้องใช้ของแต่ละ Symbol

---

## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**[OrderCalcMargin - วิธีทำงาน](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        คำนวณ Margin ที่ต้องใช้สำหรับรายการเทรดที่วางแผนไว้

        ส่งคืน:
            OrderCalcMarginData: Margin ที่ต้องใช้ในสกุลเงินของบัญชี
        """
```

**ข้อความ request:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // ชื่อ Symbol
  ENUM_ORDER_TYPE_TF order_type = 2;  // คำสั่ง type
  double volume = 3;            // ปริมาณการเทรด หน่วยเป็น lot
  double open_price = 4;        // ราคาเปิดคำสั่ง
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์            | ประเภท                           | คำอธิบาย                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | request คำนวณ Margin                    |
| `deadline`           | `Optional[datetime]`           | กำหนดเวลาสิ้นสุดของการทำงาน (ไม่บังคับ)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event สำหรับยกเลิก request (ไม่บังคับ)        |

**ฟิลด์ของ `OrderCalcMarginRequest`:**

| ฟิลด์        | ประเภท                    | คำอธิบาย                          |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | ชื่อ Symbol (เช่น "EURUSD")         |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | ประเภทคำสั่ง (enum)                    |
| `volume`     | `double`                | ปริมาณการเทรด หน่วยเป็น lot                 |
| `open_price` | `double`                | ราคาเปิดคำสั่ง                     |

---

## ⬆️ ข้อมูลขาออก

ส่งคืนออบเจ็กต์ `OrderCalcMarginData` พร้อมผลคำนวณ Margin

**ฟิลด์ของ `OrderCalcMarginData`:**

| ฟิลด์    | ประเภท     | คำอธิบาย                          |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Margin ที่ต้องใช้ในสกุลเงินของบัญชี  |

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

### `ENUM_ORDER_TYPE_TF`

ใช้ใน `OrderCalcMarginRequest` เพื่อระบุประเภทคำสั่งสำหรับคำนวณ Margin

| ชื่อ Constant                 | ค่า | คำอธิบาย                          |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | คำสั่งซื้อแบบ Market                     |
| `ORDER_TYPE_TF_SELL`          | 1     | คำสั่งขายแบบ Market                    |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Pending Order แบบ Buy Limit              |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Pending Order แบบ Sell Limit             |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Pending Order แบบ Buy Stop               |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Pending Order แบบ Sell Stop              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Pending Order แบบ Buy Stop Limit         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Pending Order แบบ Sell Stop Limit        |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | ปิด Position ด้วย Position ฝั่งตรงข้าม           |

**ตัวอย่างการใช้งาน:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# เข้าถึงค่า enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 หมายเหตุและคำแนะนำ

* **เชื่อมต่อใหม่อัตโนมัติ:** เมธอดของ `MT5Account` มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว และเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` โดยอัตโนมัติ
* **ไม่มีการส่งคำสั่งจริง:** เมธอดนี้คำนวณ Margin เท่านั้น ไม่ได้ส่งคำสั่งเทรด
* **โครงสร้าง request เหมือนกัน:** ใช้โครงสร้าง request เดียวกับ `order_send`
* **ผลของ Leverage:** ผลลัพธ์ขึ้นอยู่กับ Leverage ของ Symbol และการตั้งค่าบัญชี
* **คำนวณตามสภาวะปัจจุบัน:** ใช้ราคาตลาด ณ เวลาที่เรียกคำนวณ
* **ต่างจาก `order_check`:** เมธอดนี้คืนค่า Margin เท่านั้น ส่วน `order_check` ตรวจสอบคำสั่งทั้งหมด

---

## 🔗 ตัวอย่างการใช้งาน

### 1) คำนวณ Margin สำหรับการเทรดหนึ่งรายการ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # คำนวณ Margin สำหรับ EURUSD ปริมาณ 0.10 lot
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] ผลการคำนวณ Margin:")
        print(f"  Symbol: EURUSD")
        print(f"  ปริมาณ: 0.10 lots")
        print(f"  Margin ที่ต้องใช้: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) เปรียบเทียบ Margin ระหว่าง Symbol

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"Margin ที่ต้องใช้สำหรับ {volume} lot:\n")
        print(f"{'Symbol':<10} {'Margin':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Margin ขึ้นอยู่กับราคาจริงและข้อกำหนดของ Symbol:
            # ใช้ราคาเสนอซื้อขายปัจจุบัน ไม่ใช่ราคาคงที่
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3) คำนวณขนาด Position สูงสุด

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """คำนวณขนาด Position สูงสุดโดยใช้ Free Margin ที่เหลือ ไม่เกิน X%"""
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # ดึงค่า Free Margin ที่เหลือ
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"กำลังคำนวณขนาด Position สูงสุดของ {symbol}:")
        print(f"  Free Margin ที่เหลือ: ${summary.account_margin_free:,.2f}")
        print(f"  ใช้ {margin_percent}% = ${available_margin:,.2f}\n")

        # Margin ขึ้นอยู่กับราคาจริงของ Symbol ให้ใช้ราคาเสนอซื้อขายปัจจุบัน
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # ใช้วิธีค้นหาแบบ Binary Search เพื่อหาปริมาณสูงสุด
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[RESULT] ขนาด Position สูงสุด: {best_volume:.2f} lots")

        # ตรวจสอบผลคำนวณสุดท้าย
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Margin ที่ต้องใช้: ${final_result.margin:,.2f}")
        print(f"  การใช้ Margin: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) คำนวณ Margin ของพอร์ต

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # พอร์ตที่วางแผนไว้
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # ดึงสถานะบัญชีปัจจุบัน
        summary = await account.account_summary()

        print(f"วิเคราะห์ Margin ของพอร์ต\n")
        print(f"สถานะปัจจุบัน:")
        print(f"  ยอดเงินคงเหลือ: ${summary.account_balance:,.2f}")
        print(f"  Free Margin ที่เหลือ: ${summary.account_margin_free:,.2f}\n")

        print(f"แผนการเทรด:")
        print(f"{'Symbol':<10} {'ปริมาณ':<10} {'Margin':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'รวม':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # ตรวจสอบว่าพอร์ตอยู่ในขีดจำกัดหรือไม่
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] พอร์ตอยู่ในขีดจำกัด!")
            print(f"  การใช้ Margin: {usage_percent:.1f}%")
            print(f"  Free Margin ที่เหลือ คงเหลือ: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] Margin ไม่เพียงพอ!")
            print(f"  ต้องใช้: ${total_margin:,.2f}")
            print(f"  มีอยู่: ${summary.account_margin_free:,.2f}")
            print(f"  ขาดอีก: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) กำหนดขนาด Position ตามการใช้ Margin

> **หมายเหตุ:** Margin ที่ต้องใช้ **ไม่ใช่** ขาดทุนสูงสุดของการเทรด ตัวอย่างนี้จำกัด **การใช้ Margin** เป็นเปอร์เซ็นต์ของ Balance หากต้องการกำหนดขนาดตามความเสี่ยงจริง (ขาดทุนที่อาจเกิดขึ้นเมื่อถึง Stop Loss) ให้ใช้ `order_calc_profit` กับราคา SL

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """กำหนดขนาด Position โดยจำกัดการใช้ Margin ไม่เกิน X% ของ ยอดเงินคงเหลือ"""
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # ดึงยอด ยอดเงินคงเหลือ ของบัญชี
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Margin ขึ้นอยู่กับราคาจริงของ Symbol ให้ใช้ราคาเสนอซื้อขายปัจจุบัน
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"การกำหนดขนาด Position ตามการใช้ Margin ของ {symbol}:")
        print(f"  ยอดเงินคงเหลือ ของบัญชี: ${summary.account_balance:,.2f}")
        print(f"  การใช้ Margin สูงสุด: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # ทดลองใช้ปริมาณต่าง ๆ
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'ปริมาณ':<10} {'Margin':<15} {'% of ยอดเงินคงเหลือ':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[OK]" if margin_percent <= max_margin_percent else "[OVER]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) คลาสช่วยคำนวณ Margin

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # เก็บผลคำนวณไว้ใน Cache

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """ดึงค่า Margin พร้อมเก็บผลไว้ใน Cache"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Margin ขึ้นอยู่กับราคาจริงของ Symbol ให้ใช้ราคาเสนอซื้อขายปัจจุบัน
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """คำนวณ อัตราทด ที่ใช้จริงของ Symbol

        contract_size คือขนาดสัญญาของ Symbol (100000 ใช้เฉพาะคู่เงิน
        Forex มาตรฐานเท่านั้น สำหรับสินทรัพย์อื่นให้ส่งขนาดสัญญาจริงของ Symbol
        """
        # ราคาปัจจุบัน (symbol_info_tick ส่งคืน tick โดยตรง)
        tick = await self.account.symbol_info_tick(symbol)

        # คำนวณ Margin สำหรับปริมาณที่กำหนด
        margin = await self.get_margin(symbol, volume)

        # มูลค่าสัญญา = ราคา * contract_size * volume
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    calc = MarginCalculator(account)

    try:
        # คำนวณ Margin
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Margin สำหรับ EURUSD ขนาด 0.10 lot: ${margin:,.2f}")

        # คำนวณ อัตราทด
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"อัตราทด ที่ใช้จริง: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 ดูเพิ่มเติม

* [OrderCheck](./order_check.md) - ตรวจสอบคำสั่งครบถ้วน (รวม Margin)
* [OrderCalcProfit](./order_calc_profit.md) - คำนวณกำไร/ขาดทุนที่อาจเกิดขึ้น
* [OrderSend](./order_send.md) - ส่งคำสั่งเทรด
* [AccountSummary](../1.%20Account_Information/account_summary.md) - ดูข้อมูล Margin ของบัญชี
