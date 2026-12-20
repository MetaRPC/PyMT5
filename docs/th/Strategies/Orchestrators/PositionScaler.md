# Orchestrator สำหรับเพิ่มขนาด Position

> เพิ่ม volume ให้ position ที่มีอยู่เมื่อราคาถึงระดับที่กำหนดไว้ล่วงหน้า ทำได้ทั้งแบบ **pyramiding** เพื่อเพิ่ม position ที่กำลังทำกำไร หรือแบบ **averaging** เพื่อเพิ่ม position ที่กำลังขาดทุน โดยไม่ให้ volume รวมเกินเพดานที่กำหนด

!!! warning "ใช้สาธิตเท่านั้น — ยังไม่พร้อมใช้งานจริง"
    orchestrator นี้แสดงแนวคิดของกลยุทธ์และ การเรียก API ที่เกี่ยวข้อง การนำไปใช้งานจริงต้องกำหนดขนาด position อย่างเหมาะสม ควบคุม slippage บันทึก log และติดตามสถานะ รวมถึงทดสอบอย่างละเอียด ให้รันบน **บัญชี demo** เท่านั้น

→ ที่มา: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## ทำงานอย่างไร

เพิ่มขนาด position หลักทีละขั้น ทุกครั้งที่ราคาถึงระดับถัดไปที่ตั้งไว้ ระบบจะเพิ่ม volume อีกส่วนหนึ่งและบันทึกว่าระดับนั้นทำงานแล้ว (จึงไม่เพิ่มซ้ำที่ระดับเดิม) exposure รวมจะถูกจำกัดไว้ไม่ให้เกิน `max_total_volume` เสมอ

## ลำดับการทำงาน

1. เลือก position หลัก (หากไม่ได้ส่งมา ตัวอย่างจะเปิด position ทดสอบให้) แล้วรับ P&L stream ผ่าน `stream_position_profits()`
2. ในแต่ละ update วัดกำไร/ขาดทุนเป็น pip เทียบกับระดับที่กำหนดไว้ใน `scale_levels_pips`
3. เมื่อราคาถึงระดับ ระบบจะเพิ่ม volume เท่ากับ `scale_volume_percent` ของ volume ตั้งต้น โดย volume รวมใหม่ต้องไม่เกิน `max_total_volume` และ margin ต้องเพียงพอ
4. แต่ละระดับทำงาน **เพียงครั้งเดียว** แถบความคืบหน้าแบบ real-time และสถานะที่แสดงเป็นระยะจะบอก volume รวมและจำนวนครั้งที่ scale

### โหมดการทำงาน 2 แบบ

- **Pyramiding** (ตามแนวโน้ม): เพิ่ม position ที่ **กำลังทำกำไร** เมื่อถึง `+30/+60/+90` pips ความเสี่ยงต่ำกว่า แต่ต้องมีแนวโน้มที่ชัดเจน
- **Averaging** (กลับสู่ค่าเฉลี่ย): เพิ่ม position ที่ **กำลังขาดทุน** เมื่อถึง `−30/−60/−90` pips มีความเสี่ยงสูงกว่า จึงควรกำหนดขีดจำกัดอย่างเข้มงวด

## พารามิเตอร์

| พารามิเตอร์ | ชนิด | ค่าเริ่มต้น | ความหมาย |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | ใช้รับ stream อ่านราคา และอ่านสรุปบัญชี |
| `sugar` | `MT5Sugar` | — | helper สำหรับ `buy_market`/`sell_market`, margin และ symbol รวมถึง `close_position` |
| `scale_type` | `ScaleType` | `PYRAMIDING` | เลือก `PYRAMIDING` หรือ `AVERAGING` |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | ระดับ pip ที่จะเพิ่ม volume |
| `scale_volume_percent` | `float` | `50.0` | เปอร์เซ็นต์ของ volume ตั้งต้นที่จะเพิ่มในแต่ละระดับ |
| `max_total_volume` | `float` | `0.50` | เพดานสูงสุดของ volume รวม (lots) |
| `update_interval_ms` | `int` | `1000` | ช่วงเวลาของ position stream (ms) |
| `dry_run` | `bool` | `False` | จำลองการเพิ่ม volume โดยไม่ส่งคำสั่งจริง |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` ใช้เริ่ม loop หากไม่ระบุ `base_ticket` ตัวอย่างจะเปิด position ทดสอบของตัวเอง

## ตัวอย่างสถานการณ์ (pyramiding)

เปิด BUY EURUSD ที่ 1.2000 ด้วย volume เริ่มต้น `0.10` เพิ่ม position ที่ระดับ `+30/+60/+90` โดยเพิ่ม 50% (`0.05`) ต่อระดับ และจำกัด volume รวมที่ `0.30`:

- price → 1.2030 (+30p) → add 0.05 → total 0.15
- price → 1.2060 (+60p) → add 0.05 → total 0.20
- price → 1.2090 (+90p) → add 0.05 → total 0.25

## วิธีเรียกใช้

```bash
cd examples
python main.py scaler        # หรือ: positionscaler หรือเลือกเมนูลำดับ [12]
```

## ตัวอย่างการใช้งานแบบสั้น

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType อยู่ในโมดูล orchestrator (12_position_scaler.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = PositionScalerOrchestrator(
        service, sugar,
        scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0,
        max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## เมธอด API ที่ใช้

- **MT5Service:** `stream_position_profits()` (core), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## หมายเหตุ

- ระบบจะไม่ให้ volume รวมเกิน `max_total_volume` และตรวจสอบ free margin ก่อนเพิ่ม volume ทุกครั้ง
- **Averaging** เพิ่ม position ที่ขาดทุน ซึ่งเป็นโหมดที่เสี่ยงกว่า ควรกำหนด `max_total_volume` ให้ต่ำและรัดกุม
- ตัวอย่างเปิด position ทดสอบขนาดเล็ก 2 รายการ ใช้รายการแรกเป็น position หลักและรายการที่สองเป็นตัวสำรอง เมื่อจบจะปิด **เฉพาะ** position ทดสอบที่ตัวอย่างเปิดเอง

## ดูเพิ่มเติม

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
