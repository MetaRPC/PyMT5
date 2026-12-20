# Orchestrator สำหรับ Trailing Stop

> จัดการ trailing stop-loss อัตโนมัติพร้อมปิด position อย่างเหมาะสม โดยเปิด position ทดสอบ ติดตามแบบ real-time และเลื่อน stop-loss เข้าใกล้ราคาเพื่อรักษากำไร พร้อมปิด position ที่ราคาไม่ไปต่อหรือเริ่มขาดทุน

!!! warning "ใช้สาธิตเท่านั้น — ยังไม่พร้อมใช้งานจริง"
    orchestrator นี้แสดงแนวคิดของกลยุทธ์และ การเรียก API ที่เกี่ยวข้อง การนำไปใช้งานจริงต้องกำหนดขนาด position อย่างเหมาะสม ควบคุม slippage บันทึก log และติดตามสถานะ รวมถึงทดสอบอย่างละเอียด ให้รันบน **บัญชี demo** เท่านั้น

→ ที่มา: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## ทำงานอย่างไร

เลื่อน stop-loss ป้องกันตามหลัง position ที่กำลังทำกำไร เพื่อรักษากำไรส่วนใหญ่ไว้เมื่อราคากลับทิศทาง แทนที่จะปล่อยให้กำไรหายไปทั้งหมด นอกจากนี้ยังมีเงื่อนไขออกจากตลาดเพื่อความปลอดภัยอีกสองข้อ ได้แก่ เพดานผลขาดทุนที่กำหนดไว้ตายตัว และ timeout สำหรับกรณีที่ราคาไม่เป็นไปตามคาดภายในเวลาที่กำหนด

ระบบจัดการ **เฉพาะ position ที่เปิดเอง** (ติดตามด้วย ticket) จึงไม่แตะต้อง position อื่นในบัญชี

## ลำดับการทำงาน

1. เปิด position ทดสอบอัตโนมัติ 2 รายการ (BUY + SELL รายการละ `0.01` lot)
2. รับ P&L แบบ real-time ของ position เหล่านั้นทุกวินาทีผ่าน `stream_position_profits()`
3. **ตรวจสอบการปิดอัตโนมัติ** (ทุก update):
   - ผลขาดทุนเกิน `max_loss_pips` → ปิดทันที
   - กำไรไม่ถึง `activation_profit_pips` ภายใน `max_wait_minutes` → ปิด position
4. **เริ่มใช้ trailing** (กำไร ≥ `activation_profit_pips`):
   - stop จะเลื่อนตามราคาโดยเว้นระยะ `trail_distance_pips` ไว้ด้านหลัง
   - stop จะเลื่อนไปในทิศทางที่เป็นประโยชน์เท่านั้น (จะไม่ขยายระยะออก)
5. แสดงสถานะโดยละเอียดพร้อมตัวนับเวลาถอยหลังทุก 30 วินาที
6. ทำงานตาม `duration_minutes` แล้วแสดงสรุป P&L รวม

## พารามิเตอร์

| พารามิเตอร์ | ชนิด | ค่าเริ่มต้น | ความหมาย |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | typed facade สำหรับ streaming, อ่านราคา และ `modify_order` |
| `sugar` | `MT5Sugar` | — | high-level helper (`buy_market`, `close_position`, `get_symbol_info`) |
| `trail_distance_pips` | `float` | `20.0` | ระยะห่างระหว่างราคากับ stop เมื่อเริ่มใช้ trailing แล้ว |
| `activation_profit_pips` | `float` | `30.0` | กำไรขั้นต่ำที่จะเริ่มใช้ trailing |
| `update_interval_ms` | `int` | `1000` | ความถี่ที่ position stream ส่งข้อมูล (ms) |
| `symbols` | `list \| None` | `None` | จำกัดการทำงานไว้เฉพาะ symbol เหล่านี้ (`None` = ทั้งหมด) |
| `dry_run` | `bool` | `False` | บันทึก action ที่ตั้งใจจะทำโดยไม่แก้ไข order |
| `max_wait_minutes` | `float` | `2.0` | ปิดอัตโนมัติหาก trailing ยังไม่เริ่มภายในเวลานี้ |
| `max_loss_pips` | `float` | `50.0` | ปิดอัตโนมัติเมื่อผลขาดทุนเกินค่านี้ |
| `managed_tickets` | `list \| None` | `None` | จัดการเฉพาะ ticket เหล่านี้ (`None` = ทุก position) |

`await start(duration_minutes=3.0, cancellation_event=None)` ใช้เริ่ม loop การทำงาน

## ตัวอย่างสถานการณ์

เปิด BUY EURUSD ที่ 1.2000 — trailing 20 pips, เริ่มทำงานเมื่อกำไร 30 pips, ขาดทุนสูงสุด 50 pips และรอไม่เกิน 2 นาที.

- **มีกำไร:** ราคา → 1.2040 (+40p) ทำให้เริ่มใช้ trailing และตั้ง SL ที่ 1.2020 ราคา → 1.2060 (+60p), SL → 1.2040 จากนั้นราคากลับลงมาที่ 1.2038 → SL ที่ 1.2040 ทำงาน = **ล็อกกำไรไว้ +40 pips**
- **ยังไม่เริ่ม trailing:** ราคาแกว่ง ±10p นาน 2 นาที (ไม่ถึง +30p) → ปิดอัตโนมัติใกล้จุดคุ้มทุน
- **ขาดทุนมาก:** ราคาลดลงไปที่ 1.1950 (−50p) → ปิดอัตโนมัติเมื่อถึงเพดานผลขาดทุน

## วิธีเรียกใช้

```bash
cd examples
python main.py trailing      # หรือ: trailingstop หรือเลือกเมนูลำดับ [11]
```

## ตัวอย่างการใช้งานแบบสั้น

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## เมธอด API ที่ใช้

- **MT5Service:** `stream_position_profits()` (core), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## หมายเหตุ

- เลื่อน stop **ไปในทิศทางที่เป็นประโยชน์เท่านั้น** เพื่อรักษากำไร และไม่เพิ่มความเสี่ยงด้วยการขยายระยะ stop
- คำนวณขนาด pip แยกตาม symbol: สำหรับ symbol แบบ 3/5 หลัก 1 pip = 10 points
- Streaming ทุก 1 วินาทีช่วยลด latency; เมื่อกด `Ctrl+C` จะปิดการทำงานอย่างเรียบร้อยผ่าน cancellation event
- `dry_run=True` จะบันทึกการ modify/close ที่ตั้งใจทำทั้งหมดโดยไม่แตะต้องบัญชี ใช้เพื่อติดตามตรรกะได้อย่างปลอดภัย

## ดูเพิ่มเติม

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
