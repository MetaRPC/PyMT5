# MT5Account - ภาพรวมหลัก

> หน้านี้ช่วยให้ **เห็นภาพรวมได้อย่างรวดเร็ว** ว่าแต่ละส่วนอยู่ตรงไหน ควรเลือก API อย่างไร และมีลิงก์ไปยัง **ภาพรวม** และ **รายละเอียดเมธอด** ทั้งหมดในชุดเอกสารนี้

---

## 🚦 เริ่มต้นที่นี่ - ภาพรวมแต่ละหมวด

* **[1. ภาพรวมข้อมูลบัญชี](./1.%20Account_Information/Account_Information.Overview.md)**
  ข้อมูล balance/equity/margin/leverage ของบัญชี ทั้งแบบ snapshot ครบชุดหรือเลือกดู property รายตัว

* **[2. ภาพรวมข้อมูล Symbol](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  ราคาเสนอซื้อขาย property ของ symbol กฎการซื้อขาย และการจัดการ Market Watch

* **[3. Positions & Orders - Overview](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Position ที่เปิดอยู่, Pending order, Deal และประวัติ Order

* **[4. ภาพรวม Market Depth (DOM)](./4.%20Market_Depth/Market_Depth.Overview.md)**
  ราคาเสนอซื้อขายระดับ Level II, ข้อมูล Order Book และการสมัครรับ Market Depth

* **[5. ภาพรวมการดำเนินการเทรด](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  การส่งคำสั่งซื้อขาย การจัดการ position การคำนวณ margin และการตรวจสอบคำสั่ง

* **[6. ภาพรวมเมธอด Streaming](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  stream แบบเรียลไทม์: ticks, การซื้อขาย, การอัปเดตกำไร และบันทึก transaction

---

## 🧭 วิธีเลือก API

| หากต้องการ...                    | ไปที่...                       | เมธอดที่ใช้บ่อย                                                             |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| snapshot ของบัญชี                | ข้อมูลบัญชี                    | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| ราคาเสนอซื้อขายและ property ของ symbol | ข้อมูล symbol          | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| positions และ orders ปัจจุบัน  | Positions & Orders             | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| ประวัติการซื้อขาย                | Positions & Orders             | `order_history()`, `positions_history()`                                     |
| ค่า tick สำหรับคำนวณ P/L        | Positions & Orders             | `tick_value_with_size()`                                                     |
| Level II / order book            | Market Depth (DOM)             | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| การดำเนินการซื้อขาย              | Trading Operations             | `order_send()`, `order_modify()`, `order_close()`                            |
| การคำนวณก่อนส่งคำสั่งซื้อขาย      | Trading Operations             | `order_calc_margin()`, `order_check()`                                       |
| การอัปเดตแบบเรียลไทม์             | Streaming Methods              | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌 รูปแบบการใช้งาน (async/await ใน Python)

เมธอดทั้งหมดใช้รูปแบบ async โดยทำงานผ่าน gRPC เบื้องหลัง:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # สร้าง instance ของ MT5Account ด้วย create() - แนะนำ
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # เชื่อมต่อกับ MT5 terminal
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # เรียก async method โดยใช้ account_summary() (แนะนำ)
        summary = await account.account_summary()
        print(f"ยอดเงินคงเหลือ: ${summary.account_balance:.2f}")
        print(f"มูลค่า Equity:  ${summary.account_equity:.2f}")

    finally:
        # ปิดการเชื่อมต่อทุกครั้ง
        await account.channel.close()

asyncio.run(main())
```

---

เมธอดทั้งหมดมีรูปแบบการทำงานคล้ายกัน:

* **Async/Await:** เมธอดแบบ request-response เป็น `async` จึงเรียกด้วย `await` ส่วน streaming methods จะส่ง async generator กลับมา และอ่านข้อมูลด้วย `async for` (ไม่ใช่ `await`)
* **การเชื่อมต่อใหม่อัตโนมัติ:** RPC call ทั่วไปใช้ wrapper `execute_with_reconnect` ส่วน streaming methods ใช้ `execute_stream_with_reconnect`
* **Protobuf messages:** Request/Response ใช้โครงสร้าง protobuf ในการทำงานเบื้องหลัง
* **Return codes:** การดำเนินการซื้อขายส่งคืน status code (10009 = สำเร็จ)
* **Streaming methods:** ใช้ `async for` เพื่อรับข้อมูลจาก stream แบบเรียลไทม์

**Timestamps:** ใช้ Unix timestamp (จำนวนวินาทีนับจาก epoch) หรืออ็อบเจ็กต์ `datetime`

**Streaming methods:** ส่ง async generator กลับมา ให้ใช้ loop `async for` เพื่อรับการอัปเดต

---

# 📚 ดัชนีทั้งหมด - รายละเอียดทุกเมธอด

---

## 📄 1. ข้อมูลบัญชี

* **Overview:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Snapshot ข้อมูลบัญชีครบชุด

* [account_summary.md](./1.%20Account_Information/account_summary.md) - ดึงข้อมูลบัญชีทั้งหมดในครั้งเดียว (balance, equity, margin เป็นต้น)

### Property รายตัว

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - อ่านค่า double หนึ่งค่า (balance, equity, margin, profit เป็นต้น)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - อ่านค่า integer หนึ่งค่า (login, leverage, limit orders เป็นต้น)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - อ่านค่า string หนึ่งค่า (ชื่อ, server, currency, company)

---

## 📊 2. ข้อมูล Symbol

* **Overview:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### การจัดการ Symbol

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - นับจำนวน symbol ที่ใช้งานได้
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - ตรวจสอบว่ามี symbol นี้บนแพลตฟอร์มหรือไม่
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - อ่านชื่อ symbol ตามตำแหน่ง index
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - เพิ่มหรือนำ symbol ออกจาก Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - ตรวจสอบว่าข้อมูล symbol ซิงโครไนซ์แล้วหรือไม่

### Property ของ Symbol

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - อ่าน property แบบ double หนึ่งค่า (BID, ASK, POINT เป็นต้น)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - อ่าน property แบบ integer หนึ่งค่า (DIGITS, SPREAD เป็นต้น)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - อ่าน property แบบ string หนึ่งค่า (DESCRIPTION, CURRENCY_BASE เป็นต้น)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - ข้อมูล tick ปัจจุบัน (BID, ASK, volume, time)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - อ่านพารามิเตอร์ของ symbol ทั้งหมดในครั้งเดียว (แนะนำ)

### เงื่อนไขการซื้อขาย

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - อัตรา margin สำหรับ symbol และประเภท order
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - เวลาของช่วง quote ในแต่ละวันของสัปดาห์
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - เวลาของช่วงซื้อขายในแต่ละวันของสัปดาห์

---

## 📦 3. Positions และ Orders

* **Overview:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Positions และ Orders ปัจจุบัน

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - นับจำนวน position ที่เปิดอยู่ (ใช้ resource น้อย)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - อ่านรายละเอียดทั้งหมดของ orders/positions ที่เปิดอยู่
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - อ่านเฉพาะ Ticket ID (ข้อมูลที่ส่งกลับมีขนาดเล็กกว่า)

### ข้อมูลย้อนหลัง

* [order_history.md](./3.%20Positions_Orders/order_history.md) - อ่าน orders/deals ย้อนหลังในช่วงเวลาที่กำหนด
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - อ่านประวัติ positions ที่ปิดแล้ว

### การคำนวณ

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - อ่านค่า tick และขนาด contract สำหรับคำนวณ P/L

---

## 📈 4. ความลึกตลาด (DOM)

* **Overview:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### ราคาเสนอซื้อขาย Level II

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - สมัครรับ Market Depth ของ symbol
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - อ่านข้อมูล order book ปัจจุบัน
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - ยกเลิกการสมัครรับ Market Depth

---

## 🛠 5. การดำเนินการซื้อขาย

* **Overview:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### การส่งและจัดการ Order

* [order_send.md](./5.%20Trading_Operations/order_send.md) - ส่ง market order หรือ pending order
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - แก้ไข SL/TP หรือพารามิเตอร์ของ order
* [order_close.md](./5.%20Trading_Operations/order_close.md) - ปิด position ทั้งหมดหรือบางส่วน

### การคำนวณก่อนส่งคำสั่งซื้อขาย

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - คำนวณ margin ที่ต้องใช้สำหรับการซื้อขาย
* [order_check.md](./5.%20Trading_Operations/order_check.md) - ตรวจสอบtrading request ก่อนส่งคำสั่ง

---

## 📡 6. เมธอด Streaming

* **Overview:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### การอัปเดตราคาแบบเรียลไทม์

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - stream tick ของ symbol แบบเรียลไทม์

### เหตุการณ์การซื้อขาย

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - การเปลี่ยนแปลงของ position/order (เปิด ปิด หรือแก้ไข)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - บันทึก transaction อย่างละเอียด (ประวัติ audit ครบถ้วน)

### การติดตาม Position

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - อัปเดต profit/loss เป็นระยะ
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - รายการ ticket ที่อัปเดตเป็นระยะ (ใช้ resource น้อย)

---

## 🎯 ทางลัดตามกรณีใช้งาน

| ต้องการ...                            | ใช้เมธอดนี้                                                                  |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **ข้อมูลบัญชี**               |                                                                              |
| อ่าน snapshot ข้อมูลบัญชีครบชุด        | [account_summary](./1.%20Account_Information/account_summary.md)             |
| อ่าน balance ของบัญชี                  | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| อ่าน equity ของบัญชี                   | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| อ่าน leverage ของบัญชี                 | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| อ่าน currency ของบัญชี                 | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITIONS และ ORDERS**                |                                                                              |
| นับจำนวน position ที่เปิดอยู่          | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| อ่าน orders/positions ที่เปิดอยู่ทั้งหมด | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| อ่านเฉพาะ Ticket ID                    | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| อ่านประวัติ order                      | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| อ่านประวัติ position ที่ปิดแล้ว        | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| อ่านค่า tick สำหรับคำนวณ P/L           | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **ข้อมูลตลาดเชิงลึก (MARKET DEPTH)**                      |                                                                              |
| สมัครรับราคาเสนอซื้อขาย Level II       | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| อ่านข้อมูล order book                  | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| ยกเลิกการสมัครรับ Level II             | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **การดำเนินการซื้อขาย**                |                                                                              |
| เปิด position แบบ market BUY           | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| เปิด position แบบ market SELL          | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| วาง BUY LIMIT order                    | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| วาง SELL LIMIT order                   | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| วาง BUY STOP order                     | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| วาง SELL STOP order                    | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| แก้ไข SL/TP ของ position               | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| ปิด position                           | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| คำนวณ margin ก่อนซื้อขาย               | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| ตรวจสอบคำสั่งซื้อขายก่อนส่ง             | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **การสมัครรับข้อมูลแบบเรียลไทม์**           |                                                                              |
| รับ stream ราคาสด                      | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| ติดตามเหตุการณ์การซื้อขาย              | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| ติดตามการเปลี่ยนแปลงของ profit         | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| ติดตามการเปลี่ยนแปลงของ ticket         | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| ดูบันทึก transaction โดยละเอียด        | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 แนวคิดสำคัญ

### Return Codes (รหัสผลลัพธ์การเทรด)

* **10009** = สำเร็จ / DONE
* **10004** = ได้รับราคาใหม่ (Requote)
* **10006** = request ถูกปฏิเสธ
* **10013** = request ไม่ถูกต้อง
* **10014** = volume ไม่ถูกต้อง
* **10015** = ราคาไม่ถูกต้อง
* **10016** = ค่า stops ไม่ถูกต้อง
* **10018** = ตลาดปิด
* **10019** = เงินไม่เพียงพอ
* **10031** = ไม่มีการเชื่อมต่อกับ server สำหรับเทรด

ตรวจสอบ field `returned_code` ในผลลัพธ์ของการดำเนินการซื้อขายทุกครั้ง

---

## ข้อควรทราบ

* **ตรวจสอบ return codes:** ทุกการดำเนินการซื้อขายจะส่งรหัสสถานะกลับมา (10009 = สำเร็จ)
* **ตรวจสอบพารามิเตอร์:** ใช้ `order_check()` ก่อนเรียก `order_send()`
* **จัดการ exceptions:** อาจเกิด error ของ network หรือ protocol ได้
* **บริบท async:** ต้องเรียกเมธอดทั้งหมดภายใน async context
* **การปิด stream:** ยกเลิก stream ให้ถูกต้องด้วย `cancellation_event`
* **Timestamps:** เวลาไม่ได้เป็น UTC ทั้งหมด field `*_utc` (เช่น `time_utc`, `time_msc_utc`) ใช้เวลา UTC ส่วน `time`/`time_msc` ใช้เขตเวลาของ server ของ broker และเวลาของ trading session เป็นไปตามแต่ละ session ให้ตรวจสอบชนิดของแต่ละ field
* **ข้อจำกัดของ broker:** broker บางรายอาจไม่รองรับทุกฟีเจอร์ (เช่น DOM, hedging)
* **การเชื่อมต่อใหม่อัตโนมัติ:** ทุกเมธอดมีกลไกเชื่อมต่อใหม่ในตัว

---

"ซื้อขายอย่างรอบคอบ เขียนโค้ดให้เรียบร้อย และขอให้ async stream ของคุณไหลลื่นเสมอ"
