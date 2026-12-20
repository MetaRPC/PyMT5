# Orchestrator สำหรับจัดการความเสี่ยง

> ระบบดูแลบัญชีแบบ real-time ที่ติดตามสถานะของบัญชีและ **ปิดทุก position** ทันทีเมื่อมีการละเมิดขีดจำกัดความเสี่ยง ไม่ว่าจะเป็น drawdown, ผลขาดทุนรายวัน, margin level หรือจำนวน position

!!! warning "ใช้สาธิตเท่านั้น — ยังไม่พร้อมใช้งานจริง"
    orchestrator นี้แสดงแนวคิดของกลยุทธ์และ การเรียก API ที่เกี่ยวข้อง การนำไปใช้งานจริงต้องมีระบบจัดการความเสี่ยงที่ครอบคลุม การจัดการ error, logging, monitoring และการทดสอบอย่างละเอียด ให้รันบน **บัญชี demo** เท่านั้น

→ ที่มา: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## ทำงานอย่างไร

บันทึก balance เริ่มต้น แล้วติดตาม position ที่เปิดอยู่ **ทั้งหมด** แบบ real-time หากเกิน threshold ที่ตั้งไว้ ระบบจะปิดทุก position พร้อมกัน เพื่อป้องกัน drawdown ที่เพิ่มขึ้นอย่างรวดเร็ว margin call และการใช้ leverage มากเกินไป ต่างจาก orchestrator ตัวอื่น ระบบนี้ดูแลความเสี่ยงทั้งบัญชี ไม่ได้จัดการเฉพาะกลยุทธ์ใดกลยุทธ์หนึ่ง

## ลำดับการทำงาน

1. เปิด position ทดสอบ 2 รายการ (BUY + SELL, `0.01` lot) สำหรับบัญชี demo
2. บันทึก balance เริ่มต้นของบัญชี
3. รับ P&L stream ของทุก position ผ่าน `stream_position_profits()`
4. ทุกประมาณ 10 วินาที แสดง drawdown ปัจจุบัน, P&L รายวันเป็น %, margin level, จำนวน position ที่เปิดอยู่ และ P&L รวม
5. **ระบบป้องกันอัตโนมัติ** — ปิดทุก position หากละเมิดขีดจำกัดข้อใดข้อหนึ่ง:
   - drawdown > `max_drawdown_percent`;
   - daily loss > `max_daily_loss_percent`;
   - margin level < `min_margin_level`;
   - open positions > `max_positions`.
6. บันทึกการละเมิดและการปิด position ทุกรายการ จากนั้นแสดงรายงานความเสี่ยงฉบับสุดท้าย และปิด position ทดสอบเมื่อจบการทำงาน

## พารามิเตอร์

constructor รับ `service` และ `RiskLimits` ซึ่งเป็น optional:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

`RiskLimits` fields:

| ฟิลด์ | ชนิด | ค่าเริ่มต้น | ความหมาย |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | ปิดทั้งหมดเมื่อ equity ลดลงจาก balance เริ่มต้นถึงเปอร์เซ็นต์นี้ |
| `max_daily_loss_percent` | `float` | `5.0` | ปิดทั้งหมดเมื่อผลขาดทุนของวันนี้เกินค่านี้ |
| `min_margin_level` | `float` | `150.0` | ปิดทั้งหมดเมื่อ margin level ต่ำกว่าค่านี้ (%) |
| `max_positions` | `int` | `10` | ปิดทั้งหมดเมื่อจำนวน position ที่เปิดอยู่เกินค่านี้ |
| `max_risk_per_trade_percent` | `float` | `2.0` | สำรองไว้สำหรับการกำหนดขนาดต่อ trade ในอนาคต |

`await start(duration_minutes=3.0)` ใช้เริ่ม monitor (รายการในเมนูจะเรียก wrapper `run_risk_manager_example()` ของโมดูล)

## ตัวอย่างสถานการณ์

- **Drawdown:** เริ่มที่ $10,000 จำกัดไว้ 10% เมื่อ equity เหลือ $8,900 (−11%) ให้ปิดทั้ง 3 positions
- **ขาดทุนรายวัน:** จำกัด 5% ($500) วันนี้ขาดทุน −$550 (−5.5%) ให้ปิดทั้งหมด
- **ป้องกัน margin call:** เมื่อ margin level 140% ต่ำกว่า 150% ให้ปิด position จน free margin เพิ่มขึ้น
- **จำกัดจำนวน position:** เมื่อเปิดอยู่ 12 รายการ ซึ่งเกิน 10 รายการ ให้ปิดทั้งหมด

## วิธีเรียกใช้

```bash
cd examples
python main.py risk          # หรือ: riskmanager หรือเลือกเมนูลำดับ [14]
```

## ตัวอย่างการใช้งานแบบสั้น

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits อยู่ในโมดูล orchestrator (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # เผื่อ drawdown ได้มากขึ้น
        max_daily_loss_percent=3.0,  # จำกัดผลขาดทุนรายวันให้เข้มงวดขึ้น
        min_margin_level=200.0,      # เพิ่ม margin buffer
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## เมธอด API ที่ใช้

- **MT5Service:** `stream_position_profits()` (core), `get_opened_orders()`, `get_account_summary()`, `close_order()` (ปิดหลาย position เมื่อเกินเกณฑ์ โดยใช้ `OrderCloseRequest`)
- **MT5Sugar:** ใช้ `buy_market()` / `sell_market()` เฉพาะ helper ใน demo ที่เปิด position ทดสอบเท่านั้น (orchestrator เองรับเฉพาะ `service`)

## หมายเหตุ

- ระบบนี้ปกป้องทั้งบัญชี โดยมีผลกับ position ที่เปิดอยู่ **ทุกตัว** ไม่ได้จำกัดเฉพาะ position ที่ระบบเปิดเอง (ยกเว้นการ cleanup trade ทดสอบของตัวอย่าง)
- ตรวจสอบ threshold ทุกครั้งที่ได้รับ stream update ดังนั้นเมื่อเกินขีดจำกัด ระบบจะเริ่มปิด position แทบจะทันที
- สามารถเรียกใช้ร่วมกับ orchestrator ตัวอื่นใน runner ของคุณเพื่อเพิ่มชั้นความปลอดภัยได้

## ดูเพิ่มเติม

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
