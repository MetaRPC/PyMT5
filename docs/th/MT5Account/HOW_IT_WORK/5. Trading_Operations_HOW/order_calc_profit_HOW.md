## order_calc_profit — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด low-level `order_calc_profit()` เพื่อ **คำนวณกำไรหรือขาดทุนที่อาจเกิดขึ้นก่อนดำเนินการเทรด**

ข้อควรทราบ: ตัวอย่างนี้ **ไม่ได้ดำเนินการเทรดจริง** เมธอดใช้เพื่อคำนวณเท่านั้น ทำหน้าที่เหมือนเครื่องคิดเลข ไม่ได้ส่งคำสั่งเทรด

เป้าหมายหลักของตัวอย่างนี้:

> คำนวณอัตราส่วน risk/reward เพื่อประเมินความเหมาะสมของรายการเทรดก่อนเปิด Position

---

## ลายเซ็นเมธอด

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous
* ไม่เปิดออร์เดอร์
* ไม่กันเงินไว้
* ไม่เปลี่ยนสถานะบัญชี
* ส่งกลับเฉพาะค่ากำไรหรือขาดทุนที่คำนวณได้

---

## 🧩 ตัวอย่างโค้ด — คำนวณ Risk/Reward

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # SL 50 pip
        take_profit = 1.10100  # TP 100 pip

        # คำนวณขาดทุนที่อาจเกิดขึ้น (เมื่อราคาแตะ SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # คำนวณกำไรที่อาจเกิดขึ้น (เมื่อราคาแตะ TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  ราคา Entry: {entry}")
        print(f"  SL: {stop_loss} (ความเสี่ยง: ${risk:.2f})")
        print(f"  TP: {take_profit} (ผลตอบแทน: ${reward:.2f})")
        print(f"  อัตราส่วน R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ เชื่อมต่อและตั้งค่า

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

ในขั้นตอนนี้:

* สร้าง instance ของ MT5Account พร้อมข้อมูลรับรองการเชื่อมต่อ
* เชื่อมต่อกับ terminal MetaTrader 5 ผ่าน gRPC
* ระบุ Symbol ของกราฟหลักสำหรับเริ่มต้นการทำงาน

นี่เป็นขั้นตอนเชื่อมต่อมาตรฐานที่ต้องทำก่อนดำเนินการใด ๆ

---

### 2️⃣ กำหนดพารามิเตอร์การเทรด

```python
entry = 1.10000
stop_loss = 1.09950  # SL 50 pip
take_profit = 1.10100  # TP 100 pip
```

ในส่วนนี้:

* กำหนดราคา entry (ราคาเปิดที่วางแผนไว้)
* ตั้ง Stop Loss ต่ำกว่าราคาเข้า 50 pip
* ตั้ง Take Profit สูงกว่าราคาเข้า 100 pip

ค่าเหล่านี้เป็น **ค่าจำลอง** สำหรับการวางแผน ยังไม่มีการเปิดออร์เดอร์

---

### 3️⃣ คำนวณขาดทุนที่อาจเกิดขึ้น (Risk)

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

สิ่งสำคัญที่ควรเข้าใจ:

* **ไม่ได้เปิดออร์เดอร์จริง**
* คำนวณว่าผลจะเป็นอย่างไรหากราคาแตะ Stop Loss
* `open_price=entry` และ `close_price=stop_loss` ใช้จำลองสถานการณ์ที่เลวร้ายที่สุด
* ใช้ `abs()` เพราะค่าขาดทุนที่ส่งกลับมาเป็นค่าลบ

request นี้อธิบายรายการเทรดที่ *วางแผนไว้* ไม่ใช่การดำเนินการจริง

---

### 4️⃣ คำนวณกำไรที่อาจเกิดขึ้น (Reward)

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

ในขั้นตอนนี้:

* server คำนวณกำไรในกรณีที่ราคาแตะ Take Profit
* ใช้พารามิเตอร์การเทรดเดิม (symbol, volume, order type)
* เปลี่ยนเฉพาะ `close_price` ให้เป็นระดับ Take Profit
* ผลลัพธ์เป็นค่าบวกซึ่งแทนกำไรที่อาจได้รับ

ระหว่างกระบวนการนี้ไม่มีการเปลี่ยนสถานะบัญชี

---

### 5️⃣ คำนวณอัตราส่วน Risk/Reward

```python
rr_ratio = reward / risk
```

ในส่วนนี้ โค้ดของผู้ใช้จะ:

* นำ Reward ที่อาจได้รับหารด้วย Risk ที่อาจเกิดขึ้น
* คำนวณอัตราส่วน Risk/Reward
* ตัวอย่าง: หาก reward=$100 และ risk=$50 จะได้ R:R = 2.0 (หรือ 1:2)

API ไม่มีส่วนในขั้นตอนนี้ เพราะเป็น ตรรกะทางธุรกิจล้วน ๆ

---

### 6️⃣ แสดงผลลัพธ์

```python
print(f"[RISK/REWARD ANALYSIS]")
print(f"  ราคา Entry: {entry}")
print(f"  SL: {stop_loss} (ความเสี่ยง: ${risk:.2f})")
print(f"  TP: {take_profit} (ผลตอบแทน: ${reward:.2f})")
print(f"  อัตราส่วน R:R: 1:{rr_ratio:.2f}")
```

ตัวอย่างผลลัพธ์:

```
[RISK/REWARD ANALYSIS]
  Entry: 1.1
  SL: 1.0995 (Risk: $50.00)
  TP: 1.101 (Reward: $100.00)
  R:R Ratio: 1:2.00
```

ผลลัพธ์นี้แสดงให้เห็นว่า ทุกความเสี่ยง $1 อาจได้กำไร $2 หรือมีอัตราส่วน risk/reward 1:2 ซึ่งถือว่าเป็นอัตราส่วนที่ดี

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`order_calc_profit()`**:

* คำนวณกำไรที่ฝั่ง server
* คำนึงถึงคุณสมบัติ Symbol ขนาด lot และการเคลื่อนไหวของราคา
* ไม่เปิดออร์เดอร์
* ไม่กระทบบัญชี

**โค้ดของผู้ใช้**:

* กำหนดระดับ entry, Stop Loss และ Take Profit
* คำนวณสองค่า (risk และ reward)
* ตีความผลลัพธ์
* ตัดสินใจเทรดโดยอิงจากอัตราส่วน R:R

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบการเทรดอย่างมืออาชีพ:

> **วางแผนเทรด → คำนวณความเสี่ยง → คำนวณผลตอบแทน → ประเมินอัตราส่วน → ตัดสินใจ**

เมธอด `order_calc_profit()` มีไว้สำหรับขั้นตอนวางแผนโดยเฉพาะ จึงควรใช้ **ก่อนเปิดออร์เดอร์** ไม่ใช่หลังจากนั้น

เมธอดนี้ช่วยให้ตัดสินใจได้โดยไม่เสี่ยงเปลี่ยนสถานะบัญชี

**ตัวอย่างการใช้งานทั่วไป:**

* คำนวณอัตราส่วน risk/reward ก่อนเข้าเทรด
* ตรวจสอบ setup การเทรดว่าเป็นไปตามกฎที่กำหนดหรือไม่ (เช่น R:R ขั้นต่ำ 1:2)
* คำนวณมูลค่า pip สำหรับขนาด lot ต่าง ๆ
* เปรียบเทียบความสามารถในการทำกำไรของ Symbol ต่าง ๆ
* วางแผนกลยุทธ์ออกจากตลาดโดยอิงกำไรหรือขาดทุนที่คาดไว้
